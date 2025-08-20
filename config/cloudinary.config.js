const cloudinary = require('cloudinary').v2
require("dotenv").config();

if (!process.env.CLOUD_NAME || !process.env.API_KEY || !process.env.API_SECRET) {
  console.error(" Cloudinary configuration missing! Check your .env file.");
  process.exit(1); // Exit process with failure
}

cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.API_KEY,
  api_secret: process.env.API_SECRET,
});

console.log(" Cloudinary configured successfully");

module.exports = cloudinary;
