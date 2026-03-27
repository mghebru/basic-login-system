// Import dependencies
import express from 'express';
import bcrypt from 'bcrypt';          // For hashing passwords
import jwt from 'jsonwebtoken';       // For generating tokens
import User from '../models/User.js'; // User model
import auth from '../middleware/auth.js'; // Middleware to protect routes

const router = express.Router(); // Create a router


// Protected Route: /profile Only accessible with a valid JWT

router.get('/profile', auth, async (req, res) => {
  try {
    // req.user is set by auth middleware
    const user = await User.findById(req.user.id).select('-password'); // Exclude password
    res.json({ message: 'Protected route', user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// Register a new user POST /api/users/register

router.post('/register', async (req, res) => {
  try {
    const { username, email, password } = req.body; // Get data from client

    // Check if the user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Create a new user
    // Password will be automatically hashed by the pre-save hook in User model
    const user = new User({ username, email, password });
    await user.save(); // Save user to MongoDB

    // Remove password from response
    const { password: _, ...userWithoutPassword } = user._doc;

    // Send back user info without password
    res.status(201).json(userWithoutPassword);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// Login a user POST /api/users/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user by email
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });

    // Compare password with hashed password in DB
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

    // Create a JWT token
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });

    // Send token and user info (without password) to client
    const { password: _, ...userWithoutPassword } = user._doc;
    res.json({ token, user: userWithoutPassword });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;