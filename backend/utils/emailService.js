const nodemailer = require('nodemailer');
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const Order = require('../models/Order');

// Configure Email Transporter
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS ? process.env.EMAIL_PASS.replace(/\s/g, '') : ''
    }
});

/**
 * Generates an Invoice PDF for a given order
 * @param {Object} order 
 * @returns {Promise<Buffer>}
 */
const generateInvoicePDF = (order) => {
    return new Promise((resolve, reject) => {
        const doc = new PDFDocument({ margin: 50 });
        let buffers = [];
        doc.on('data', buffers.push.bind(buffers));
        doc.on('end', () => resolve(Buffer.concat(buffers)));

        // Header
        doc.fontSize(25).font('Helvetica-Bold').text('POING AMERIQUE', { align: 'center' }); // BRAND CHANGE
        doc.fontSize(15).text('INVOICE', { align: 'center' });
        doc.moveDown();
        doc.fontSize(10).text(`Order ID: #${order._id.toString().toUpperCase()}`, { align: 'right' });
        doc.text(`Date: ${new Date(order.createdAt).toLocaleDateString()}`, { align: 'right' });
        doc.moveDown();

        // Customer Info
        doc.fontSize(12).font('Helvetica-Bold').text('Customer Details:');
        doc.font('Helvetica').fontSize(10).text(`Name: ${order.customerName}`);
        doc.text(`Phone: ${order.phoneNumber}`);
        doc.text(`Address: ${order.address}`);
        doc.text(`Location: ${order.commune}, ${order.wilaya}`);
        doc.moveDown();

        // Table Header
        const tableTop = 250;
        doc.font('Helvetica-Bold');
        doc.text('Product', 50, tableTop);
        doc.text('Qty', 350, tableTop, { width: 50, align: 'right' });
        doc.text('Price', 400, tableTop, { width: 70, align: 'right' });
        doc.text('Total', 480, tableTop, { width: 70, align: 'right' });

        doc.moveTo(50, tableTop + 15).lineTo(550, tableTop + 15).stroke();

        let y = tableTop + 25;
        doc.font('Helvetica');

        order.cartItems.forEach(item => {
            doc.text(item.name, 50, y);
            doc.text(item.quantity.toString(), 350, y, { width: 50, align: 'right' });
            doc.text(`${item.price} DZD`, 400, y, { width: 70, align: 'right' });
            doc.text(`${item.price * item.quantity} DZD`, 480, y, { width: 70, align: 'right' });
            y += 20;
        });

        doc.moveTo(50, y).lineTo(550, y).stroke();
        y += 10;

        // Total
        doc.font('Helvetica-Bold').fontSize(14).text(`GRAND TOTAL: ${order.totalAmount} DZD`, 350, y, { align: 'right' });

        doc.end();
    });
};

/**
 * Sends an email notification to admin when a new order is received
 */
const sendNewOrderEmail = async (order) => {
    const mailOptions = {
        from: `"Poing Store" <${process.env.EMAIL_USER}>`,
        to: process.env.EMAIL_USER,
        subject: '🚀 New Order Received - Poing Amerique',
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; border: 1px solid #333; padding: 20px; background-color: #000; color: #fff;">
                <h2 style="color: #FFD700;">New Order #${order._id.toString().slice(-6).toUpperCase()}</h2>
                <p><strong>Customer:</strong> ${order.customerName}</p>
                <p><strong>Phone:</strong> ${order.phoneNumber}</p>
                <p><strong>Total:</strong> <span style="font-size: 1.2em; font-weight: bold; color: #FFD700;">${order.totalAmount} DZD</span></p>
                <hr style="border: none; border-top: 1px solid #333; margin: 20px 0;">
                <p>Login to the admin dashboard to process this order.</p>
                <a href="http://localhost:5173/admin/orders" style="display: inline-block; background: #FFD700; color: #000; padding: 10px 20px; text-decoration: none; border-radius: 2px; font-weight: bold;">View Order</a>
            </div>
        `
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log('New order email sent.');
    } catch (error) {
        console.error('Error sending new order email:', error);
    }
};

/**
 * Sends order confirmation to admin with a PDF invoice attachment
 */
const sendOrderConfirmationPDF = async (order) => {
    try {
        const pdfBuffer = await generateSingleOrderPDF(order);

        const mailOptions = {
            from: `"Poing Store" <${process.env.EMAIL_USER}>`,
            to: process.env.EMAIL_USER,
            subject: `✅ Order Accepted & Invoice - #${order._id.toString().slice(-6).toUpperCase()}`,
            text: `Bonjour,\n\nLa commande de ${order.customerName} a été acceptée. Vous trouverez ci-joint la facture PDF.\n\nTotal: ${order.totalAmount} DZD`,
            attachments: [
                {
                    filename: `Invoice_${order._id.toString().slice(-6).toUpperCase()}.pdf`,
                    content: pdfBuffer
                }
            ]
        };

        await transporter.sendMail(mailOptions);
        console.log('Order confirmation PDF email sent.');
    } catch (error) {
        console.error('Error sending order confirmation email:', error);
    }
};

/**
 * Sends a daily summary of all orders to the admin
 */
const sendDailySummary = async () => {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    try {
        const orders = await Order.find({
            createdAt: { $gte: startOfDay, $lte: endOfDay }
        });

        if (orders.length === 0) {
            console.log('No orders to report for today.');
            return;
        }

        const totalRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);
        const orderRows = orders.map(o => `
            <tr>
                <td style="border: 1px solid #333; padding: 8px;">#${o._id.toString().slice(-6).toUpperCase()}</td>
                <td style="border: 1px solid #333; padding: 8px;">${o.customerName}</td>
                <td style="border: 1px solid #333; padding: 8px;">${o.status}</td>
                <td style="border: 1px solid #333; padding: 8px; font-weight: bold;">${o.totalAmount} DZD</td>
            </tr>
        `).join('');

        const mailOptions = {
            from: `"Poing Store" <${process.env.EMAIL_USER}>`,
            to: process.env.EMAIL_USER,
            subject: `📊 Daily Sales Report - ${new Date().toLocaleDateString()}`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; background: #000; color: #fff; padding: 20px;">
                    <h2 style="color: #FFD700;">Daily Sales Summary</h2>
                    <p>Total Orders Today: <strong>${orders.length}</strong></p>
                    <p>Total Revenue: <strong style="color: #FFD700;">${totalRevenue} DZD</strong></p>
                    <table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
                        <thead style="background: #111;">
                            <tr>
                                <th style="border: 1px solid #333; padding: 8px; text-align: left; color: #FFD700;">ID</th>
                                <th style="border: 1px solid #333; padding: 8px; text-align: left; color: #FFD700;">Customer</th>
                                <th style="border: 1px solid #333; padding: 8px; text-align: left; color: #FFD700;">Status</th>
                                <th style="border: 1px solid #333; padding: 8px; text-align: left; color: #FFD700;">Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${orderRows}
                        </tbody>
                    </table>
                </div>
            `
        };

        await transporter.sendMail(mailOptions);
        console.log('Daily summary email sent.');
    } catch (error) {
        console.error('Error sending daily summary email:', error);
    }
};

/**
 * Generates a PREMIUM PDF summary for all orders of a specific day
 */
const generateDailyOrdersPDF = (orders, date) => {
    return new Promise((resolve, reject) => {
        const doc = new PDFDocument({ margin: 40, size: 'A4' });
        let buffers = [];
        doc.on('data', buffers.push.bind(buffers));
        doc.on('end', () => resolve(Buffer.concat(buffers)));

        // Branded Header Background
        doc.rect(0, 0, 600, 100).fill('#000000'); // BLACK Header

        // Brand Title
        doc.fillColor('#FFD700').fontSize(24).font('Helvetica-Bold').text('POING AMERIQUE', 40, 35);
        doc.fontSize(12).font('Helvetica').fillColor('#FFFFFF').text('Daily Orders Manifest', 40, 65);

        // Date Info
        doc.fillColor('#ffffff').fontSize(14).text(`Date: ${date}`, 450, 45, { align: 'right' });

        doc.moveDown(4);
        doc.fillColor('#1f2937'); // Reset color to dark gray

        // Summary Stats Card
        const statsY = 120;
        doc.rect(40, statsY, 515, 60).lineWidth(1).stroke('#FFD700');
        doc.fontSize(10).font('Helvetica-Bold').text('SUMMARY', 60, statsY + 15);
        doc.font('Helvetica').text(`Total Orders: ${orders.length}`, 60, statsY + 35);

        const totalRev = orders.reduce((sum, o) => sum + o.totalAmount, 0);
        doc.fontSize(14).font('Helvetica-Bold').fillColor('#000000').text(`Total Revenue: ${totalRev} DZD`, 350, statsY + 25, { width: 203, align: 'right' });
        doc.fillColor('#1f2937');

        doc.moveDown(4);

        // Orders List
        let currentY = 200;
        orders.forEach((order, index) => {
            // Check for page break
            if (currentY > 700) {
                doc.addPage();
                currentY = 50;
            }

            // Order Header Row
            doc.rect(40, currentY, 515, 25).fill('#f8fafc');
            doc.fillColor('#000000').font('Helvetica-Bold').fontSize(11).text(`${index + 1}. ORDER #${order._id.toString().slice(-6).toUpperCase()}`, 50, currentY + 7);
            doc.fillColor('#64748b').fontSize(9).text(`Time: ${new Date(order.createdAt).toLocaleTimeString()}`, 450, currentY + 8, { align: 'right' });

            currentY += 35;

            // Client Info Section
            doc.fillColor('#1f2937').font('Helvetica-Bold').fontSize(10).text('CLIENT:', 50, currentY);
            doc.font('Helvetica').text(order.customerName, 100, currentY);
            doc.text(`Phone: ${order.phoneNumber}`, 350, currentY, { align: 'right' });

            currentY += 15;
            doc.font('Helvetica').fontSize(9).text(`Location: ${order.commune}, ${order.wilaya}`, 100, currentY);
            doc.text(`Address: ${order.address}`, 100, currentY + 12);

            currentY += 35;

            // Items Table-ish
            doc.font('Helvetica-Bold').fontSize(10).text('ITEMS:', 50, currentY);
            order.cartItems.forEach(item => {
                doc.font('Helvetica').fontSize(9).text(`\u2022 ${item.name}`, 100, currentY, { width: 250 });
                doc.font('Helvetica-Bold').text(`x${item.quantity}`, 360, currentY, { width: 50, align: 'right' });
                doc.text(`${item.price} DZD`, 420, currentY, { width: 135, align: 'right' });
                currentY += 15;
            });

            // Subtotal line
            doc.moveTo(400, currentY).lineTo(555, currentY).stroke('#e5e7eb');
            currentY += 5;
            doc.font('Helvetica-Bold').fontSize(11).fillColor('#000000').text(`Total: ${order.totalAmount} DZD`, 350, currentY, { align: 'right' });

            currentY += 30;
            doc.strokeColor('#f1f5f9').moveTo(40, currentY).lineTo(555, currentY).stroke();
            currentY += 20;
        });

        // Page Numbering Footer
        const range = doc.bufferedPageRange();
        for (let i = range.start; i < range.start + range.count; i++) {
            doc.switchToPage(i);
            doc.fillColor('#94a3b8').fontSize(8).text(`Page ${i + 1} of ${range.count}`, 40, 800, { align: 'center' });
        }

        doc.end();
    });
};

/**
 * Generates a Single Order PDF with Premium Design
 */
const generateSingleOrderPDF = (order) => {
    return new Promise((resolve, reject) => {
        const doc = new PDFDocument({ margin: 40, size: 'A4' });
        let buffers = [];
        doc.on('data', buffers.push.bind(buffers));
        doc.on('end', () => resolve(Buffer.concat(buffers)));

        // --- 1. Header & Brand ---
        // Black header background
        doc.rect(0, 0, 600, 100).fill('#000000');

        // Brand Title
        doc.fillColor('#FFD700').fontSize(24).font('Helvetica-Bold').text('POING AMERIQUE', 40, 35);
        doc.fontSize(12).font('Helvetica').fillColor('#FFFFFF').text('Order Confirmation', 40, 65);

        // Order ID & Date in Header
        doc.fillColor('#ffffff').fontSize(14).text(`#${order._id.toString().slice(-6).toUpperCase()}`, 450, 45, { align: 'right' });
        doc.fontSize(10).text(new Date(order.createdAt).toLocaleDateString(), 450, 65, { align: 'right' });

        // Reset Styles
        doc.fillColor('#1f2937');
        doc.moveDown(5);

        // --- 2. Customer Details Card ---
        // We'll draw a light box for customer info
        const infoY = 130;
        doc.rect(40, infoY, 515, 80).fill('#f8fafc');
        doc.strokeColor('#e2e8f0').rect(40, infoY, 515, 80).stroke();

        doc.fillColor('#1f2937').font('Helvetica-Bold').fontSize(11).text('BILLED TO:', 55, infoY + 15);
        doc.font('Helvetica').fontSize(14).text(order.customerName, 55, infoY + 35);

        // Contact details on the right of the card
        doc.fontSize(10).text(`Phone: ${order.phoneNumber}`, 300, infoY + 15, { align: 'right', width: 240 });
        doc.text(`${order.commune}, ${order.wilaya}`, 300, infoY + 30, { align: 'right', width: 240 });
        doc.text(order.address, 300, infoY + 45, { align: 'right', width: 240 });

        doc.moveDown(4);

        // --- 3. Items Table ---
        let currentY = 250;

        // Table Header
        doc.font('Helvetica-Bold').fontSize(10).fillColor('#000000');
        doc.text('ITEM DESCRIPTION', 50, currentY);
        doc.text('QTY', 350, currentY, { width: 50, align: 'right' });
        doc.text('PRICE', 410, currentY, { width: 70, align: 'right' });
        doc.text('TOTAL', 490, currentY, { width: 60, align: 'right' });

        // Header Line
        currentY += 15;
        doc.moveTo(40, currentY).lineTo(555, currentY).stroke('#FFD700');
        currentY += 15;

        // Table Rows
        doc.font('Helvetica').fontSize(10).fillColor('#1f2937');

        order.cartItems.forEach(item => {
            const lineTotal = item.price * item.quantity;

            // Item Name
            doc.text(item.name, 50, currentY, { width: 280 });

            // Qty
            doc.text(item.quantity.toString(), 350, currentY, { width: 50, align: 'right' });

            // Price
            doc.text(`${item.price} DZD`, 410, currentY, { width: 70, align: 'right' });

            // Total
            doc.font('Helvetica-Bold').text(`${lineTotal} DZD`, 490, currentY, { width: 60, align: 'right' });
            doc.font('Helvetica'); // Reset font

            currentY += 25; // Spacing between rows
        });

        // Bottom Line
        doc.moveTo(40, currentY).lineTo(555, currentY).stroke('#cbd5e1');
        currentY += 20;

        // --- 4. Grand Total Section ---
        const totalBoxY = currentY;
        doc.rect(350, totalBoxY, 205, 40).fill('#000000');
        doc.fillColor('#FFFFFF').fontSize(12).font('Helvetica-Bold').text('GRAND TOTAL', 365, totalBoxY + 13);
        doc.fillColor('#FFD700').fontSize(14).text(`${order.totalAmount} DZD`, 365, totalBoxY + 12, { align: 'right', width: 175 });

        // --- 5. Footer ---
        doc.fontSize(10).fillColor('#94a3b8').text('Thank you for shopping with Poing Amerique!', 40, totalBoxY + 60, { align: 'center', width: 515 });

        doc.end();
    });
};


/**
 * Safe currency formatter to avoid font issues with special spaces
 * Formats 1234.56 as "1 234.56"
 */
const formatCurrency = (amount) => {
    return amount.toLocaleString('en-US', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
    }).replace(/,/g, ' ');
};

/**
 * Generates a Revenue Report PDF (Product Breakdown)
 */
const generateRevenueReportPDF = (breakdown, periodValue, periodType, totalRevenue) => {
    return new Promise((resolve, reject) => {
        const doc = new PDFDocument({ margin: 40, size: 'A4' });
        let buffers = [];
        doc.on('data', buffers.push.bind(buffers));
        doc.on('end', () => resolve(Buffer.concat(buffers)));

        // --- 1. Header & Brand ---
        doc.rect(0, 0, 600, 100).fill('#000000');

        doc.fillColor('#FFD700').fontSize(24).font('Helvetica-Bold').text('POING AMERIQUE', 40, 35);
        doc.fontSize(12).font('Helvetica').fillColor('#FFFFFF').text('Revenue Analytics Report', 40, 65);

        // Period Info - Use full width alignment to prevent overlapping
        doc.fillColor('#ffffff').fontSize(14);
        doc.text(`${periodValue} (${periodType.toUpperCase()})`, 0, 45, { align: 'right', width: 560 });

        doc.fontSize(10);
        doc.text(`Generated: ${new Date().toLocaleDateString('fr-FR')}`, 0, 65, { align: 'right', width: 560 });

        doc.moveDown(5);
        doc.fillColor('#1f2937');

        // --- 2. Summary Card ---
        const statsY = 130;
        doc.rect(40, statsY, 515, 60).lineWidth(1).stroke('#FFD700');
        doc.fontSize(10).font('Helvetica-Bold').text('PERFORMANCE SUMMARY', 60, statsY + 15);

        const totalItems = breakdown.reduce((acc, item) => acc + item.quantity, 0);
        doc.font('Helvetica').text(`Total Items Sold: ${totalItems}`, 60, statsY + 35);

        // Safe formatted currency
        doc.fontSize(14).font('Helvetica-Bold').fillColor('#000000').text(`Total Revenue: ${formatCurrency(totalRevenue)} DZD`, 350, statsY + 25, { width: 190, align: 'right' });
        doc.fillColor('#1f2937');

        doc.moveDown(4);

        // --- 3. Product Breakdown Table ---
        let currentY = 230;

        // Table Header
        doc.font('Helvetica-Bold').fontSize(10).fillColor('#000000');
        doc.text('#', 40, currentY, { width: 30 });
        // Shift Product Name to the right to avoid cutoff (80 -> 100)
        doc.text('PRODUCT NAME', 100, currentY);
        doc.text('QTY', 350, currentY, { width: 60, align: 'right' });
        doc.text('REVENUE', 430, currentY, { width: 120, align: 'right' });

        currentY += 15;
        doc.moveTo(40, currentY).lineTo(555, currentY).stroke('#FFD700');
        currentY += 15;

        // Table Rows
        doc.font('Helvetica').fontSize(10).fillColor('#1f2937');

        breakdown.forEach((item, index) => {
            // Page Break Check
            if (currentY > 750) {
                doc.addPage();
                currentY = 50;
            }

            // Alternating Row Color
            if (index % 2 === 0) {
                doc.rect(40, currentY - 5, 515, 20).fill('#f8fafc');
                doc.fillColor('#1f2937'); // Reset fill color for text
            }

            doc.text(`${index + 1}`, 45, currentY, { width: 30 });

            // Fix Cutoff: Increased X to 100, reduced width to maintain layout
            doc.text(item.name, 100, currentY, { width: 240, lineBreak: false, ellipsis: true });

            doc.text(item.quantity.toString(), 350, currentY, { width: 60, align: 'right' });
            // Safe formatted currency
            doc.text(`${formatCurrency(item.revenue)} DZD`, 430, currentY, { width: 120, align: 'right' });

            currentY += 20;
        });

        // Bottom Line
        doc.moveTo(40, currentY).lineTo(555, currentY).stroke('#cbd5e1');

        // Footer
        const range = doc.bufferedPageRange();
        for (let i = range.start; i < range.start + range.count; i++) {
            doc.switchToPage(i);
            doc.fillColor('#94a3b8').fontSize(8).text(`Page ${i + 1} of ${range.count}`, 40, 800, { align: 'center' });
        }

        doc.end();
    });
};

module.exports = {
    sendNewOrderEmail,
    sendOrderConfirmationPDF,
    sendDailySummary,
    generateDailyOrdersPDF,
    generateSingleOrderPDF,
    generateRevenueReportPDF
};
