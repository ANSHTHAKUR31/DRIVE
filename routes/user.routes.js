const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const userModel = require('../models/user.model');// schema 
const bcrypt = require('bcrypt');// hashing the password 
const jwt = require('jsonwebtoken');

// register 
router.get('/register', (req, res) => {
  res.render('register');
})
router.post('/register',
  body('username').trim().notEmpty().isLength({ min: 5 }),
  body('password').trim().notEmpty().isLength({ min: 5 }),
  body('email').trim().notEmpty().isEmail().isLength({ min: 13 }),
  async (req, res) => {
  
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        errors: errors.array(),
        message :'Invalid data'
        })
      }
     // if we dont get any error then we will create the user 
     const { username, email, password } = req.body;
    const hashPassword = await bcrypt.hash(password, 10);
    console.log("REGISTER:");
    console.log("Raw password:", password);
    console.log("Hashed password:", hashPassword);
     const newUser = await userModel.create({
       username,
       email,
       password:hashPassword
     })
    console.log("Saved user password:", newUser.password);
     res.json(newUser);
})

// login 
router.get('/login', (req, res) => {
  res.render('login');
})

router.post('/login', 
  body('username').trim().isLength({ min: 5 }),
    body('password').trim().isLength({ min: 5 }),
  async (req, res) => {
     const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        errors: errors.array(),
        message :'Invalid data'
        })
    }
    const { username, password } = req.body;
     console.log('Login body:', req.body);
       
    const user = await userModel.findOne({
           username : username
         })
         
    if (!user) {
         console.log('❌ User not found in DB');
      return res.status(400).json({
        
              message : " user or password is incorrect "
            })
    }
   
     console.log("Stored hash:", user.password);
    const isMatch = await bcrypt.compare(password, user.password);
    
     console.log('Password match:', isMatch);
    if (!isMatch) {
      return res.status(400).json({
              message : " user or password is incorrect "
            })
    }
    
    const token = jwt.sign({
      userId: user._id,
      email: user.email,
      username: user.username 

    },
      process.env.JWT_SECRET,
    )

    res.cookie('token', token); // first token is for naming and secone one is token itself 
    res.send('logged in')
    
  }
)



module.exports = router;
