import jwt from "jsonwebtoken";
import User from "../models/user.model.js";
const isLoggedIn = async (req, res, next) => {
    try {
        const accessToken = req.cookies.accessToken;
        const refreshToken = req.cookies.refreshToken;
        
        if(accessToken){
            
            try {
                // check if access token is valid
                const accessdecoded = jwt.verify(accessToken,process.env.ACCESS_SECRET);
                    
                req.user = {id:accessdecoded.id,email:accessdecoded.email};
                return next();
            } catch (error) {
                if(error.name !== "TokenExpiredError"){
                    return res.status(401).json({error:"Invalid access token"});
                }
            }
        }
        if(!refreshToken){
            return res.status(401).json({error:"User not logged in"});
        }
        const refreshdecoded = jwt.verify(refreshToken,process.env.REFRESH_SECRET);
        const user = await User.findById(refreshdecoded.id);
        if(!user){
            return res.status(401).json({error:"User not found"});
        }
        if(user.refreshToken !== refreshToken){
            return res.status(401).json({error:"Invalid refresh token"});
        }
        const newAccessToken = jwt.sign({id:user._id,email:user.email},process.env.ACCESS_SECRET,{expiresIn:"30m"});
        res.cookie("accessToken",newAccessToken,{httpOnly:true,maxAge:30*60*1000});
        req.user = {id:user._id,email:user.email};
        return next();
    } catch (error) {
        return res.status(401).json({error:error.message});
    }
};

export default isLoggedIn;