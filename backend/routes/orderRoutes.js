const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { sendNewOrderEmail } = require('../utils/emailService');

// POST create new order
router.post('/', async (req, res) => {
    try {
        const { customerName, phoneNumber, address, wilaya, commune, cartItems, totalAmount } = req.body;

        // Basic validation
        if (!customerName || !phoneNumber || !cartItems || cartItems.length === 0) {
            return res.status(400).json({ message: 'Missing required fields' });
        }

        console.log(`Backend Order: Received order from ${customerName}`);

        // 1. Check and Update Stock for each item
        for (const item of cartItems) {
            const pId = item.productId || item.product;
            let product = null;

            // Safe search: check if it's a valid Mongo ID first
            if (mongoose.Types.ObjectId.isValid(pId)) {
                product = await Product.findById(pId);
            }

            // Fallback: search by custom string ID (slug)
            if (!product) {
                product = await Product.findOne({ id: pId });
            }

            if (product) {
                console.log(`Backend Order: Updating stock for ${product.name}. current: ${product.stock}`);
                if (product.stock >= item.quantity) {
                    product.stock -= item.quantity;
                    await product.save();
                } else {
                    console.warn(`Backend Order: Stock insufficient for ${product.name}`);
                }
            } else {
                console.error(`Backend Order: Product NOT FOUND for ID: ${pId}`);
            }
        }

        const order = new Order({
            customerName,
            phoneNumber,
            address,
            wilaya,
            commune,
            cartItems: cartItems.map(item => ({
                productId: item.productId || item.product,
                name: item.name,
                price: item.price,
                quantity: item.quantity
            })),
            totalAmount
        });

        const createdOrder = await order.save();

        // Send email alert (non-blocking)
        sendNewOrderEmail(createdOrder);

        res.status(201).json(createdOrder);
    } catch (error) {
        console.error("Order Creation Error:", error);
        res.status(500).json({ message: 'Error creating order', error: error.message });
    }
});

// GET all orders (Admin use)
router.get('/', async (req, res) => {
    try {
        const orders = await Order.find({}).sort({ createdAt: -1 });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching orders' });
    }
});

module.exports = router;
