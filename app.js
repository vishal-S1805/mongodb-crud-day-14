const express = require('express');
const mongoose = require('mongoose');
const app = express();
const port = 3000;

// Middleware to parse incoming JSON request payloads
app.use(express.json());

// --- 1. Database Connection Link ---
// Replace 'day14_db' with your local MongoDB URI string configuration
mongoose.connect('mongodb://127.0.0.1:2017/day14_db')
    .then(() => console.log('🔌 Connected securely to MongoDB database system.'))
    .catch(err => console.error('❌ Database connection error layout:', err));

// --- 2. Schemas & Models Definition ---

// Product Schema & Model
const productSchema = new mongoose.Schema({
    name: { type: String, required: true },
    price: { type: Number, required: true },
    category: { type: String, required: true }
});
const Product = mongoose.model('Product', productSchema);

// User Schema (Extended with isActive flag)
const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true },
    age: { type: Number, required: true },
    isActive: { type: Boolean, default: true } // Task Requirement: Boolean flag default
});
const User = mongoose.model('User', userSchema);


// --- 3. Product CRUD Routing Operations ---

// CREATE: Add a new product
app.post('/products', async (req, res) => {
    try {
        const { name, price, category } = req.body;
        const newProduct = new Product({ name, price, category });
        await newProduct.save();
        res.status(201).json({ status: "success", data: newProduct });
    } catch (err) {
        res.status(400).json({ status: "error", message: err.message });
    }
});

// READ: Fetch all cataloged products
app.get('/products', async (req, res) => {
    try {
        const products = await Product.find();
        res.json(products);
    } catch (err) {
        res.status(500).json({ status: "error", message: err.message });
    }
});

// UPDATE: Modify a product item by database unique ID
app.put('/products/:id', async (req, res) => {
    try {
        const updatedProduct = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!updatedProduct) return res.status(404).json({ status: "error", message: "Product record not located." });
        res.json({ status: "success", data: updatedProduct });
    } catch (err) {
        res.status(400).json({ status: "error", message: err.message });
    }
});

// DELETE: Wipe a product entry item out of records via ID
app.delete('/products/:id', async (req, res) => {
    try {
        const deletedProduct = await Product.findByIdAndDelete(req.params.id);
        if (!deletedProduct) return res.status(404).json({ status: "error", message: "Product entry missing." });
        res.json({ status: "success", message: "Product record scrubbed from system registry successfully." });
    } catch (err) {
        res.status(400).json({ status: "error", message: err.message });
    }
});


// --- 4. User Filtering Extensions ---

// REQUIREMENT: Query ONLY active users (`isActive: true`)
app.get('/users/active', async (req, res) => {
    try {
        const activeUsers = await User.find({ isActive: true });
        res.json(activeUsers);
    } catch (err) {
        res.status(500).json({ status: "error", message: err.message });
    }
});

// REQUIREMENT: Route parameter query selector (`/users/age/:min`)
app.get('/users/age/:min', async (req, res) => {
    try {
        const minimumAgeLimit = parseInt(req.params.min);
        // Finds users where age parameter matches criteria
        const seniorUsers = await User.find({ age: { $gt: minimumAgeLimit } });
        res.json(seniorUsers);
    } catch (err) {
        res.status(500).json({ status: "error", message: err.message });
    }
});

// Helper POST endpoint to easily insert test users
app.post('/users', async (req, res) => {
    try {
        const newUser = new User(req.body);
        await newUser.save();
        res.status(201).json(newUser);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});


