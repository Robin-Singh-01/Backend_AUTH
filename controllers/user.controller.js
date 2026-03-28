// register controller
import User from "../models/user.model.js";
import crypto from "crypto";
import jwt from "jsonwebtoken";

import {sendVerificationEmail} from "../utils/sendMail.utils.js";
const register = async(req,res)=>{
    // get user data from req body
    const {email,password,name} = req.body;

    // validate
    if(!email || !password || !name){
        return res.status(400).json({error:"All fields are required"});
    }

    // check if user already exists
    try {
        const existingUser = await User.findOne({email});
        if(existingUser){
            return res.status(400).json({error:"User already exists"});
        }

        const token = crypto.randomBytes(32).toString("hex");
        const tokenExpiry = Date.now() + 10*60*60*1000; // 1 hour

        // create user
        const user = new User({
            email,
            password,
            name,
            verificationToken:token,
            verificationTokenExpiry:tokenExpiry
        });
        await user.save();

        // send verification email
        await sendVerificationEmail(user,token);

        return res.status(200).json({
            success:true,
            message:"User registered successfully, verify your email"});
    } catch (error) {
        return res.status(400).json({error:error.message});
    }
}
const verify = async(req,res)=>{
    try{
        const {token} = req.params;
        const user = await User.findOne({verificationToken:token});
        if(!user){
            return res.status(400).json({error:"Invalid token"});
        }
        
        if(user.verificationTokenExpiry < Date.now()){
            return res.status(400).json({error:"Token expired"});
        }
        if(user.isVerified){
            return res.status(400).json({error:"User already verified"});
        }
        user.isVerified = true;
        user.verificationToken = null;
        user.verificationTokenExpiry = null;
        await user.save();
        return res.status(200).json({success:true,message:"User verified successfully"});
    }catch(error){
        return res.status(500).json({error:error.message});
    }
}

const login = async(req,res)=>{
    const {email,password} = req.body;

    if(!email || !password){
        return res.status(400).json({error:"All fields are required"});
    }

    try {
        const user = await User.findOne({email});
        
        if(!user){
            return res.status(400).json({error:"User not found"});
        }
        if(!user.isVerified){
            return res.status(400).json({error:"User not verified"});
        }
        // check password
        const isPasswordValid = await user.comparePassword(password);
        if(!isPasswordValid){
            return res.status(400).json({error:"Invalid password"});
        }
        // create accessToken and refreshToken
        const accessToken = jwt.sign({id:user._id, email: user.email},process.env.ACCESS_SECRET,{expiresIn:"30m"});
        const refreshToken = jwt.sign({id:user._id},process.env.REFRESH_SECRET,{expiresIn:"1d"});

        user.refreshToken = refreshToken;
        await user.save();

        res.cookie("accessToken",accessToken,{httpOnly:true,maxAge:30*60*1000});
        res.cookie("refreshToken",refreshToken,{httpOnly:true,maxAge:24*60*60*1000});

        return res.status(200).json({success:true,message:"User logged in successfully"});
    } catch (error) {
        return res.status(500).json({
            success:false,
            message: "Something went wrong",
            error: error.message
        });
    }
}

const getProfile = async(req,res)=>{
    // get user id from request object
    const userId = req.user.id;
    try {
        const user = await User.findById(userId).select("-password");
        if(!user){
            return res.status(400).json({error:"User not found"});
        }
        return res.status(200).json({
            success:true,
            message:"User profile fetched successfully",
            data:user,
        });
    } catch (error) {
        return res.status(500).json({
            success:false,
            message: "Something went wrong",
            error: error.message
        });
    }
}

const logout = async(req,res)=>{
    try {
        const token = req.cookies.refreshToken;
        if(!token){
            return res.status(400).json({error:"User not logged in"});
        }

        const refreshDecoded = jwt.verify(token,process.env.REFRESH_SECRET);
        const user = await User.findOne({_id:refreshDecoded.id});
        // check if user is logged in
        if(!user){
            return res.status(400).json({error:"User not logged in"});
        }
        user.refreshToken = null;
        await user.save();
        res.clearCookie("accessToken");
        res.clearCookie("refreshToken");
        return res.status(200).json({success:true,message:"User logged out successfully"});
    } catch (error) {
        return res.status(500).json({
            success:false,
            message: "Something went wrong",
            error: error.message
        });
    }
}
export {register,verify,login,getProfile,logout};