const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const Product = require('../models/Product');
const Order = require('../models/Order');
const { sendOrderConfirmationPDF, generateDailyOrdersPDF, generateRevenueReportPDF } = require('../utils/emailService');
const { protect } = require('../middleware/authMiddleware');

// Base Route: /api/admin

// Utility to find product by either Mongo _id (priority) or custom ID
const findProduct = async (id) => {
    if (mongoose.Types.ObjectId.isValid(id)) {
        const product = await Product.findById(id);
        if (product) return product;
    }
    return await Product.findOne({ id: id });
};

// GET /api/admin/orders/export-pdf - Bulk Export PDF for a specific day
router.get('/orders/export-pdf', protect, async (req, res) => {
    try {
        const { date } = req.query; // Expects YYYY-MM-DD
        if (!date) return res.status(400).json({ message: 'Date is required' });

        const startOfDay = new Date(date);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(date);
        endOfDay.setHours(23, 59, 59, 999);

        const orders = await Order.find({
            createdAt: { $gte: startOfDay, $lte: endOfDay }
        }).sort({ createdAt: 1 });

        if (orders.length === 0) {
            return res.status(404).json({ message: 'No orders found for this date' });
        }

        const pdfBuffer = await generateDailyOrdersPDF(orders, date);

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=Orders_${date}.pdf`);
        res.send(pdfBuffer);
    } catch (error) {
        console.error('PDF Export Error:', error);
        res.status(500).json({ message: 'Error generating PDF' });
    }
});

// GET /api/admin/revenue/export-pdf - Revenue Report PDF
router.get('/revenue/export-pdf', protect, async (req, res) => {
    try {
        const { type, value } = req.query; // type: 'day'|'month'|'year', value: string
        if (!type || !value) return res.status(400).json({ message: 'Type and Value are required' });

        let startDate, endDate;
        const date = new Date(value);

        if (type === 'day') {
            // value: YYYY-MM-DD
            startDate = new Date(value);
            startDate.setHours(0, 0, 0, 0);
            endDate = new Date(value);
            endDate.setHours(23, 59, 59, 999);
        } else if (type === 'month') {
            // value: YYYY-MM
            const [year, month] = value.split('-').map(Number);
            startDate = new Date(year, month - 1, 1);
            startDate.setHours(0, 0, 0, 0);
            endDate = new Date(year, month, 0); // Last day of month
            endDate.setHours(23, 59, 59, 999);
        } else if (type === 'year') {
            // value: YYYY
            const year = parseInt(value);
            startDate = new Date(year, 0, 1);
            startDate.setHours(0, 0, 0, 0);
            endDate = new Date(year, 11, 31);
            endDate.setHours(23, 59, 59, 999);
        } else {
            return res.status(400).json({ message: 'Invalid type' });
        }

        const orders = await Order.find({
            createdAt: { $gte: startDate, $lte: endDate },
            status: { $in: ['confirmed', 'delivered'] }
        });

        if (orders.length === 0) {
            return res.status(404).json({ message: 'No sales found for this period' });
        }

        // Aggregate Product Data
        const breakdown = {};
        let totalRevenue = 0;

        orders.forEach(order => {
            totalRevenue += order.totalAmount;
            order.cartItems.forEach(item => {
                // Group by Name for consistency with frontend
                const key = item.name;
                if (!breakdown[key]) {
                    breakdown[key] = {
                        name: item.name,
                        quantity: 0,
                        revenue: 0
                    };
                }
                breakdown[key].quantity += item.quantity;
                breakdown[key].revenue += (item.price * item.quantity);
            });
        });

        const sortedBreakdown = Object.values(breakdown).sort((a, b) => b.revenue - a.revenue);

        const pdfBuffer = await generateRevenueReportPDF(sortedBreakdown, value, type, totalRevenue);

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=Revenue_${type}_${value}.pdf`);
        res.send(pdfBuffer);

    } catch (error) {
        console.error('Revenue PDF Export Error:', error);
        res.status(500).json({ message: 'Error generating PDF' });
    }
});

// GET /api/admin/products/:id - Get Single Product (Admin)
router.get('/products/:id', protect, async (req, res) => {
    try {
        const product = await findProduct(req.params.id);
        if (product) {
            res.json(product);
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Error fetching product', error: error.message });
    }
});

// POST /api/admin/products - Create Product
router.post('/products', protect, async (req, res) => {
    try {
        const product = new Product(req.body);
        const createdProduct = await product.save();
        res.status(201).json(createdProduct);
    } catch (error) {
        res.status(400).json({ message: 'Error creating product', error: error.message });
    }
});

// PUT /api/admin/products/:id - Update Product
router.put('/products/:id', protect, async (req, res) => {
    try {
        const product = await findProduct(req.params.id);
        if (product) {
            const fieldsToUpdate = [
                'id', 'name', 'nameAr', 'price', 'oldPrice',
                'description', 'descriptionAr', 'category', 'categoryAr',
                'images', 'stock', 'features', 'featuresAr'
            ];
            fieldsToUpdate.forEach(field => {
                if (req.body[field] !== undefined) {
                    product[field] = req.body[field];
                }
            });
            const updatedProduct = await product.save();
            res.json(updatedProduct);
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Error updating product', error: error.message });
    }
});

// GET /api/admin/stats - Fast Dashboard Stats
router.get('/stats', protect, async (req, res) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const stats = await Order.aggregate([
            {
                $facet: {
                    "totalOrders": [{ $count: "count" }],
                    "todayRevenue": [
                        { $match: { createdAt: { $gte: today }, status: { $in: ['confirmed', 'delivered'] } } },
                        { $group: { _id: null, total: { $sum: "$totalAmount" } } }
                    ],
                    "totalProducts": [{ $limit: 1 }] // Placeholder since Products are in different collection
                }
            }
        ]);

        // Fetch product count separately as it's a different collection
        const productCount = await Product.countDocuments();

        // Estimate customers count (approximate via distinct phone numbers if possible, or just total orders for speed)
        // For true speed on large datasets, distinct is heavy. We'll use total orders as a proxy or just aggregate distinct phone numbers if indexed.
        // For now, let's keep it simple and scalable.
        const customerCount = (await Order.distinct('phoneNumber')).length;

        res.json({
            orders: stats[0].totalOrders[0]?.count || 0,
            revenue: stats[0].todayRevenue[0]?.total || 0,
            products: productCount,
            customers: customerCount
        });
    } catch (error) {
        console.error("Stats Error:", error);
        res.status(500).json({ message: 'Error fetching stats' });
    }
});

// GET /api/admin/orders - Get all orders (Paginated & Searchable)
router.get('/orders', protect, async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const search = req.query.search || '';
        const skip = (page - 1) * limit;

        // Build Query
        let query = {};

        // Search Filter
        if (search) {
            const searchRegex = { $regex: search, $options: 'i' };
            query.$or = [
                { customerName: searchRegex },
                { phoneNumber: searchRegex }
            ];
        }

        // Date Filter
        if (req.query.date) {
            const date = new Date(req.query.date);
            // Create start and end of that specific day
            const startOfDay = new Date(date);
            startOfDay.setHours(0, 0, 0, 0);
            const endOfDay = new Date(date);
            endOfDay.setHours(23, 59, 59, 999);

            query.createdAt = { $gte: startOfDay, $lte: endOfDay };
        }

        const orders = await Order.find(query)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const total = await Order.countDocuments(query);

        res.json({
            orders,
            total,
            page,
            pages: Math.ceil(total / limit)
        });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching orders' });
    }
});

// PUT /api/admin/orders/:id - Update Order Status
router.put('/orders/:id', protect, async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);
        if (order) {
            const oldStatus = order.status;
            order.status = req.body.status || order.status;
            const updatedOrder = await order.save();
            if (oldStatus !== 'confirmed' && updatedOrder.status === 'confirmed') {
                sendOrderConfirmationPDF(updatedOrder);
            }
            res.json(updatedOrder);
        } else {
            res.status(404).json({ message: 'Order not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Error updating order' });
    }
});

// DELETE /api/admin/products/:id - Delete Product
router.delete('/products/:id', protect, async (req, res) => {
    try {
        const product = await findProduct(req.params.id);
        if (product) {
            await Product.deleteOne({ _id: product._id });
            res.json({ message: 'Product removed' });
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Error deleting product', error: error.message });
    }
});

module.exports = router;
