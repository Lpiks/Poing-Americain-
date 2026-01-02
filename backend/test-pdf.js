const { generateSingleOrderPDF } = require('./utils/emailService');
const fs = require('fs');

// Mock order
const mockOrder = {
    _id: '6766f2c8d5d44a2c0a999999',
    customerName: 'Test Customer',
    phoneNumber: '0555555555',
    address: '123 Test St',
    commune: 'Algiers',
    wilaya: 'Algiers',
    createdAt: new Date(),
    cartItems: [
        { name: 'Product 1', quantity: 2, price: 1000 },
        { name: 'Product 2', quantity: 1, price: 500 }
    ],
    totalAmount: 2500
};

async function test() {
    try {
        console.log('Generating PDF...');
        const buffer = await generateSingleOrderPDF(mockOrder);
        fs.writeFileSync('test_order_invoice.pdf', buffer);
        console.log('PDF generated successfully: test_order_invoice.pdf');
    } catch (error) {
        console.error('Error:', error);
    }
}

test();
