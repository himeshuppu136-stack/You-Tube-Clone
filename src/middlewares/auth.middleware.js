import jwt from "jsonwebtoken";
import { asyncHandeler } from "../util/asyncHandeler.js";
import { apiError } from "../util/apiError.js";
import { User } from "../models/user.model.js";

export const verifyJWT = asyncHandeler(
        async(req,res,next)=>{
            try{
            const token = req.cookies?.accessToken
    
            if(!token) throw new apiError(401,"Unauthorized error")
            
            const decodedToken = jwt.verify(token,process.env.ACCESS_TOKEN_SECRET)
    
            const user = await User.findById(decodedToken?._id).select("-password -refreshToken")
    
            if (!user) {    
                throw new apiError(401, "Invalid Access Token")
            }
    
            req.user = user;
            next();
        }
        catch (error) {
            throw new apiError(401, error?.message || "Invalid access token")
        }
    }
)