import User from "../models/User.js";
import { clerkMiddleware, getAuth } from '@clerk/express'
// import express from 'express'

// const app = express()
// const PORT = 3000

// Apply `clerkMiddleware()` to all routes
// app.use(clerkMiddleware())

// Middle ware to check if user is authenticated
export const protect = async (req, res, next) => {
    // console.log(req);
    const { userId } = getAuth(req);
    // console.log("User ID: ", userId);
    if(!userId) {
        return res.json({ success: false, message: "Not authenticated" });
    }else{
        const user = await User.findById(userId);
        // console.log("User found: ", user);
        req.user = user;
        next();
    }
}
