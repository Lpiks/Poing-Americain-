const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const Product = require('../models/Product');

// GET all products
router.get('/', async (req, res) => {
    try {
        const products = await Product.find({});
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching products', error: error.message });
    }
});

// GET single product by ID (Mongo _id priority or custom string ID)
router.get('/:id', async (req, res) => {
    try {
        let product = null;

        // Try findById if it looks like a Mongo ObjectId
        if (mongoose.Types.ObjectId.isValid(req.params.id)) {
            product = await Product.findById(req.params.id);
        }

        // Fallback: search by custom string ID
        if (!product) {
            product = await Product.findOne({ id: req.params.id });
        }

        if (product) {
            res.json(product);
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Error fetching product', error: error.message });
    }
});

module.exports = router;
