import { v2 as cloudinary } from 'cloudinary';
import dotenv from 'dotenv';
import fs from 'fs';

dotenv.config();

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

export const uploadCloudinary = async (filePath) => {
    try {
        if (!filePath) return null;

        const response = await cloudinary.uploader.upload(filePath, {
            resource_type: "auto"
        });

        fs.unlinkSync(filePath); 
        return response.secure_url;
    } catch (error) {
        console.error("Cloudinary Upload Error:", error);
        return null;
    }
};
export const getPublicIdFromUrl = (url) => {
  const parts = url.split("/");
  const fileName = parts.pop(); // avatar_abc123.jpg
  const folder = parts.slice(parts.indexOf("upload") + 1).join("/");

  return `${folder}/${fileName.split(".")[0]}`;
};
export const deleteFromCloudinary = async (publicId) => {
  if (!publicId) return;

  return await cloudinary.uploader.destroy(publicId);
};
