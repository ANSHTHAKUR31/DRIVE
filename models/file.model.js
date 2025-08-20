const mongoose = require("mongoose");

const fileSchema = new mongoose.Schema({
  filename: {
    type: String,
    required: [true, "Filename is required"],
    trim: true
  },
  url: {
    type: String,
    required: [true, "File URL is required"]
  },
  cloudinaryId: {
    type: String,
    required: [true, "Cloudinary ID is required"]
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: [true, "User reference is required"]
  }
}, { timestamps: true }); // ✅ Adds createdAt & updatedAt fields

module.exports = mongoose.model("File", fileSchema);
