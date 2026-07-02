const cloudinary = require('../config/cloudinary');
const streamifier = require('stream').Readable;

// Uploads a single file buffer (from multer memoryStorage) to Cloudinary
const uploadBufferToCloudinary = (fileBuffer, folder = 'civic-platform') => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'auto' },
      (error, result) => {
        if (error) return reject(error);
        resolve(result.secure_url);
      }
    );
    streamifier.from(fileBuffer).pipe(uploadStream);
  });
};

// Uploads multiple files in parallel, returns array of URLs
const uploadMultipleToCloudinary = async (files = [], folder = 'civic-platform') => {
  const uploads = files.map((file) => uploadBufferToCloudinary(file.buffer, folder));
  return Promise.all(uploads);
};

module.exports = { uploadBufferToCloudinary, uploadMultipleToCloudinary };
