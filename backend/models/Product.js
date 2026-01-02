const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true }, // Keeping string ID to match frontend constants if needed
    name: { type: String, required: true },
    nameAr: { type: String, required: true },
    price: { type: Number, required: true },
    oldPrice: { type: Number },
    description: { type: String },
    descriptionAr: { type: String },
    category: { type: String },
    categoryAr: { type: String },
    images: [{ type: String }], // Array of image URLs/paths
    stock: { type: Number, default: 10 },
    features: [String],
    featuresAr: [String]
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
