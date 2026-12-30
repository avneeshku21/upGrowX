// utils/cloudinaryHelper.js — upload buffer to Cloudinary, delete old image

const cloudinary = require("../config/cloudinary");
const streamifier = require("streamifier");

// Upload a file buffer to Cloudinary.
// Returns { url, publicId }
function uploadBuffer(buffer, folder) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: "image" },
      (err, result) => {
        if (err) return reject(err);
        resolve({ url: result.secure_url, publicId: result.public_id });
      }
    );
    streamifier.createReadStream(buffer).pipe(stream);
  });
}

// Delete an image from Cloudinary by its public_id.
async function deleteImage(publicId) {
  if (!publicId) return;
  await cloudinary.uploader.destroy(publicId);
}

module.exports = { uploadBuffer, deleteImage };
