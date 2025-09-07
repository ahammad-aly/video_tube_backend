import { v2 as cloudinary } from "cloudinary";
import fs from "fs";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_SECRET_KEY, // Click 'View API Keys' above to copy your API secret
});
async function filesOnUpload(localFile, type) {
  try {
    if (!localFile) return null;

    const respons = await cloudinary.uploader.upload(localFile, type);
    // console.log("cloudyinaty respons", respons);
    fs.unlinkSync(localFile);
    return respons;
  } catch (error) {
    fs.unlinkSync(localFile);
    return null;
  }
}

async function deleteFile(public_id, type) {
  try {
    if (!public_id) return null;
    const deleteFile = await cloudinary.uploader.destroy(public_id, type);
    return deleteFile;
  } catch (error) {
    console.log("error occoured from deleted function: ", error);
  }
}

export { filesOnUpload, deleteFile };
