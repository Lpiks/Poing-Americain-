const mongoose = require('mongoose');
require('dotenv').config();
const Product = require('./models/Product');
const User = require('./models/User');
const bcrypt = require('bcryptjs');

const products = [
    {
        id: "1",
        name: 'TitanCharge 240W Pro – The Ultimate 2-in-1 Fast Charging Cable & Integrated Folding Phone Stand',
        price: 2800,
        category: 'Accessories',
        categoryAr: 'اكسسوارات',
        stock: 10,
        description: "Elevate your charging experience with the TitanCharge 240W Pro. This isn't just a cable; it’s a revolutionary mobile accessory designed for power users, gamers, and movie lovers. Engineered with a massive 240W power delivery and a unique built-in folding stand, it allows you to charge at lightning speeds while keeping your device at the perfect viewing angle",
        nameAr: "TitanCharge 240W Pro – كابل الشحن السريع 2 في 1 وحامل الهاتف المدمج",
        descriptionAr: "ارتق بتجربة الشحن الخاصة بك مع TitanCharge 240W Pro. هذا ليس مجرد كابل؛ إنه ملحق ثوري للهواتف المحمولة مصمم للمستخدمين المحترفين واللاعبين وعشاق الأفلام.",
        images: [
            "/assets/images/main.webp",
            "/assets/images/main1.webp",
            "/assets/images/main2.webp",
            "/assets/images/main3.webp",
            "/assets/images/main4.webp",
            "/assets/images/main5.webp"
        ],
        features: [],
        featuresAr: []
    }
];

const dbUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/poing-store';
console.log(`Seed: Connecting to ${dbUri.includes('mongodb+srv') ? 'Atlas' : 'Local'}...`);

mongoose.connect(dbUri)
    .then(async () => {
        console.log('MongoDB Connected');

        // Clear existing products
        await Product.deleteMany({});
        console.log('Cleared existing products');

        // Insert new products
        await Product.insertMany(products);
        console.log('Products Seeded Successfully');

        // Seed Admin User
        await User.deleteMany({});
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(process.env.EMAIL_ADMIN_PASS, salt);

        const adminUser = new User({
            email: process.env.EMAIL_ADMIN_USER,
            password: hashedPassword,
            role: 'admin'
        });

        await adminUser.save();
        console.log('Admin User Seeded: ' + process.env.EMAIL_ADMIN_USER + ' / ' + process.env.EMAIL_ADMIN_PASS);

        process.exit();
    })
    .catch(err => {
        console.error(err);
        process.exit(1);
    });
