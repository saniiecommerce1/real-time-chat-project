import User from "../models/User.model.js";
import bcrypt from "bcryptjs";
import { generateToken } from "../lib/utils.js";
import cloudinary from "../lib/cloudinary.js";
import { sendWelcomeEmail } from "../emails/emailHandlers.js";
import dotenv from "dotenv";
dotenv.config();


export const signup = async (req, res) => {
    const { fullName, email, password } = req.body;
    try {
        if (!fullName || !email || !password) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        if (password.length < 6) {
            return res.status(400).json({ message: 'Password must be at least 6 characters long' });
        }

        // check if emailis valid: regex
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ message: "Invalid email format" });
        }

        const user = await User.findOne({ email });
        if (user) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = new User({ fullName, email, password: hashedPassword });
        if (newUser) {
            const savedUser = await newUser.save();

            generateToken(savedUser._id, res);

            res.status(201).json({
                _id: newUser._id,
                fullName: newUser.fullName,
                email: newUser.email,
                profilePic: newUser.profilePic,
            });

            
      try {
        await sendWelcomeEmail(savedUser.email, savedUser.fullName, process.env.CLIENT_URL);
      } catch (error) {
        console.error("Failed to send welcome email:", error);
      }       


        }
        else {
            res.status(400).json({ message: "Invalid user data" });
        }

    } catch (error) {
        console.error({ message: `Error in Signup Controller: ${error.message}` });
        res.status(500).json({ message: 'Internal Server error' });
    }
}

export const login = async (req, res) => {
    const { email, password } = req.body; 
    try {
        if (!email || !password) {
            return  res.status(400).json({ message: 'All fields are required' });
        }  

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: 'Provide valid email and password' });
        }   

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Provide valid email and password' });
        }

        generateToken(user._id, res);

        res.status(201).json({
            _id: user._id,
            fullName: user.fullName,
            email: user.email,
            profilePic: user.profilePic,
        });

    } catch (error) {
        console.error({ message: `Error in Login Controller: ${error.message}` });
        res.status(500).json({ message: 'Internal Server error' });
    }
}


export const logout = (_, res) => {
    res.clearCookie("jwt", {
        httpOnly: true,     
        sameSite: "strict",
        secure: process.env.NODE_ENV === "production",
    });
    res.status(201).json({ message: "Logged out successfully" });
};


export const updateProfilePic = async (req, res) => {
    const { profilePic } = req.body;
    try {
        if (!profilePic) {
            return res.status(400).json({ message: 'Profile picture is required' });
        }      


        const uploadResponse = await cloudinary.uploader.upload(profilePic).catch((error) => {
            console.error("Cloudinary upload error:", error);
            throw new Error("Failed to upload image");
        });
        
        const userProfilePicUpdated = await User.findByIdAndUpdate(
            req.user._id,
            { profilePic: uploadResponse.secure_url },
            { new: true }
        ).select('-password');

        if (!userProfilePicUpdated) {
            return  res.status(404).json({ message: 'User not found' });
        }

        res.status(200).json(userProfilePicUpdated);

    } catch (error) {
        console.error({ message: `Error in Update Profile Controller: ${error.message}` });
        res.status(500).json({ message: 'Internal Server error' });
    }
}