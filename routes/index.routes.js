const express = require("express");
const authMiddleware = require("../middlewares/auth");
const router = express.Router();
const upload = require("../config/multer.config");
const File = require("../models/file.model");
const cloudinary = require("../config/cloudinary.config");
const axios = require("axios");
const path = require("path");
const fs = require("fs");

//home page
router.get("/home", authMiddleware, async (req, res) => {
  try {
    const userFiles = await File.find({ uploadedBy: req.user.userId });

    console.log("User Files:", userFiles); // Debugging log

    // ✅ Send userName to EJS
    res.render("home", {
      files: userFiles,
      userName: req.user.userName,
      profileImage: req.user.profileImage || "https://i.pravatar.cc/40"  // fallback avatar
    });
  } catch (error) {
    console.error("Error fetching files:", error);
    res.status(500).send("Error loading files");
  }
});


// for upload
router.post("/upload", authMiddleware, upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    console.log("File Received:", req.file); // Debugging log

    // Upload file to Cloudinary
    const result = await cloudinary.uploader.upload(req.file.path, {
      resource_type: "auto",
    });

    // Save file details in MongoDB
    const newFile = new File({
      filename: req.file.originalname,
      url: result.secure_url,
      cloudinaryId: result.public_id,
      uploadedBy: req.user.userId, // Corrected field name
    });

    await newFile.save();

    // Remove local file after upload
    fs.unlinkSync(req.file.path);

    res.redirect("/home"); // Redirect to home after upload
  } catch (error) {
    console.error(error);
    res.status(500).send("Error uploading file");
  }
});


// for download
const DOWNLOAD_DIR = path.join(__dirname, "../downloads");

// Ensure the downloads directory exists
if (!fs.existsSync(DOWNLOAD_DIR)) {
  fs.mkdirSync(DOWNLOAD_DIR, { recursive: true });
}

router.get("/download/:id", authMiddleware, async (req, res) => {
  try {
    const loggedInUserId = req.user.userId; // Get logged-in user ID
    const file = await File.findById(req.params.id);

    if (!file) {
      return res.status(404).json({ message: "File not found" });
    }

    // Check if the file belongs to the logged-in user
    if (file.uploadedBy.toString() !== loggedInUserId) {
      return res.status(403).json({ message: "Unauthorized access" });
    }

    const fileUrl = file.url; // Cloudinary file URL
    const localFilePath = path.join(DOWNLOAD_DIR, file.filename);

    // Download the file from Cloudinary
    const response = await axios({
      method: "GET",
      url: fileUrl,
      responseType: "stream",
    });

    // Create a write stream to store the file
    const writer = fs.createWriteStream(localFilePath);
    response.data.pipe(writer);

    writer.on("finish", () => {
      // Send the file for download
      res.download(localFilePath, file.filename, (err) => {
        if (err) {
          console.error("Error sending file:", err);
          return res.status(500).json({ message: "Error downloading file" });
        }

        // Delete the local file after download
        fs.unlinkSync(localFilePath);
      });
    });

    writer.on("error", (err) => {
      console.error("Error writing file:", err);
      res.status(500).json({ message: "Error processing file" });
    });
  } catch (error) {
    console.error("Download error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// for delete
router.post('/delete/:id', authMiddleware, async (req, res) => {
  try {
      const fileId = req.params.id;
      
      // Find the file in the database
      const file = await File.findById(fileId);
      if (!file) {
          return res.status(404).json({ message: "File not found" });
      }

      // Ensure the logged-in user owns the file
      if (file.uploadedBy.toString() !== req.user.userId) {
          return res.status(403).json({ message: "Unauthorized" });
      }

      // Delete file from Cloudinary
      await cloudinary.uploader.destroy(file.cloudinaryId);

      // Remove file from MongoDB
      await File.findByIdAndDelete(fileId);

      res.redirect("/home"); // Refresh home page
  } catch (error) {
      console.error("Error deleting file:", error);
      res.status(500).json({ message: "Internal Server Error" });
  }
});


module.exports = router;
