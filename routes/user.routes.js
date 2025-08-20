const express = require('express');
const { body, validationResult } = require('express-validator');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const upload = require('../config/multer.config');
const cloudinary = require('../config/cloudinary.config');
const userModel = require('../models/user.model');

router.get('/test', (req, res) => {
    res.send("User Routing test");
});

router.get('/register', (req, res) => {
    res.render("register");
});

router.post("/register",
  upload.single("profileImage"), // 👈 Handle image file
  [
    body("email").trim().isEmail().isLength({ min: 8 }),
    body("password").trim().isLength({ min: 5 }),
    body("userName").trim().isLength({ min: 3 }),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          errors: errors.array(),
          message: "Invalid data",
        });
      }

      const { userName, email, password } = req.body;

      const existingUser = await userModel.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }

      let imageUrl = "https://i.pravatar.cc/150?u=default"; // 👈 default avatar

      // Upload image to Cloudinary if user uploaded one
      if (req.file) {
        const result = await cloudinary.uploader.upload(req.file.path, {
          folder: "profile_pics",
          resource_type: "image",
        });
        imageUrl = result.secure_url;
      }

      const hashPassword = await bcrypt.hash(password, 10);

      await userModel.create({
        userName,
        email,
        password: hashPassword,
        profileImage: imageUrl, // 👈 save uploaded/default profile image
      });

      res.redirect("/user/login");
    } catch (error) {
      console.error("Registration Error:", error);
      res.status(500).json({ message: "Server error" });
    }
  }
);

router.get('/login', (req, res) => {
    res.render("login");
});

router.post('/login',
    body('password').trim().isLength({ min: 5 }),
    body('userName').trim().isLength({ min: 3 }),
    async (req, res) => {
        try {
            const errors = validationResult(req);
            if (!errors.isEmpty()) {
                return res.status(400).json({
                    errors: errors.array(),
                    message: 'Invalid data'
                });
            }

            const { userName, password } = req.body;

            // Find user in database
            const user = await userModel.findOne({ userName });

            if (!user) {
                return res.status(400).json({
                    message: 'Username or Password is incorrect'
                });
            }

            // Check if password matches
            const isMatch = await bcrypt.compare(password, user.password);
            if (!isMatch) {
                return res.status(400).json({
                    message: 'Username or Password is incorrect'
                });
            }

            // Generate JWT Token with expiration time
            const token = jwt.sign(
                {
                    userId: user._id,
                    email: user.email,
                    userName: user.userName,
                     profileImage: user.profileImage,
                },
                process.env.JWT_SECRET,
                { expiresIn: "7d" } // Token expires in 7 days
            );

            // Set JWT token in cookie with httpOnly flag
            res.cookie('token', token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production", // Secure in production
                maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
            });

            res.redirect('/home'); // Redirect to home after login
        } catch (error) {
            console.error("Login Error:", error);
            res.status(500).json({ message: "Server error" });
        }
    }
);

router.get("/logout", (req, res) => {
  res.clearCookie("token");
  res.redirect("/user/login");
});


module.exports = router;
