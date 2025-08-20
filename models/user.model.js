const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    trim: true,
    unique: true,
     minLength : [5 , 'username must be  minimum  of length  5 char'] 
  },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
    unique: true,
    minLength : [13, 'email must be of length 13']
  },
  password: {
    type: String,
    required: true,
    trim: true,
    minLength : [5, 'password  must be of length 5']  
  }, profileImage: {
    type: String,
    default: "/images/user.jpg"  // fallback image
  }
})

const user = mongoose.model('user', userSchema);
module.exports = user;