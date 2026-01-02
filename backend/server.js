const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();
const helmet = require('helmet');
const cron = require('node-cron');
const { sendDailySummary } = require('./utils/emailService');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(helmet());

// Database Connection
const dbUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/poing-store';
console.log(`DB: Initializing connection... Target: ${dbUri.startsWith('mongodb+srv') ? 'Atlas Cluster' : 'Local MongoDB'}`);

mongoose.connect(dbUri)
    .then(() => console.log('MongoDB Connected ✅'))
    .catch(err => {
        console.error('MongoDB Connection Error ❌:', err.message);
        console.log('TIP: If using local DB, make sure mongod is running. If Atlas, check your IP whitelist.');
    });

const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');

// Routes
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);

app.get('/', (req, res) => {
    res.send('Poing Amerique API is running');
});

// Daily Summary Scheduler (Runs at 00:00 every day)
cron.schedule('0 0 * * *', () => {
    console.log('Running daily sales summary job...');
    sendDailySummary();
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
