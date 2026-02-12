import {v2 as cloudinary} from "cloudinary"
import fs from "fs"
import dotenv from "dotenv";
dotenv.config();

cloudinary.config({ 
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME, 
  api_key: process.env.CLOUDINARY_API_KEY, 
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const uploadCloudinary=async (localfile)=>{
    try {
        if(!localfile) return null;
        console.log("localfile",localfile)
        const res = await cloudinary.uploader.upload(localfile,{
            resource_type : "auto"
        })
        fs.unlinkSync(localfile);
        return res;
    } catch (error) {
        console.log("cloudinary error ",error);
        fs.unlinkSync(localfile);
        return null;
    }
}

export {uploadCloudinary}