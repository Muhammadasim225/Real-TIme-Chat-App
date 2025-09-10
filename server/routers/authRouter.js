const express=require('express');
const router=express.Router();
const { googleLogin } = require('../controllers/authController');
const { userModal } = require('../config/db');
const crypto = require("crypto");
const sendEmail=require('../utils/sendEmail');
const jwt=require('jsonwebtoken');
const bcryptjs = require('bcrypt');


const CLIENT_ID = process.env.GITHUB_CLIENT_ID;
const CLIENT_SECRET = process.env.GITHUB_CLIENT_SECRET;

router.get('/test',(req,res)=>{
    res.send("Test pass");
    console.log("Test pass successfully");
})
router.get('/google',googleLogin);


router.post('/forgot-password',async(req,res)=>{
    try{
    const {email}=req.body;
    const kk=await userModal.findOne({email});

    console.log("This we find",kk)
    if(kk){
        const resetToken = crypto.randomBytes(32).toString("hex"); // Generate plain token
        console.log("This is reset token", resetToken);
        
        // Store the hashed token in DB
        kk.resetPasswordToken = crypto.createHash("sha256").update(resetToken).digest("hex"); // Store hashed token
        kk.resetPasswordExpire = Date.now() + 15 * 60 * 1000; // 15 min expiry
        await kk.save();
        
    
        // Send Email with Reset Link
        const resetUrl = `http://localhost:5173/reset-password?token=${resetToken}`;
        await sendEmail(kk.email, "Password Reset", `Click here to reset: ${resetUrl}`);
    
        res.status(200).json({ message: "Reset link sent to email" });
      }
      else{
       return res.status(404).json({ message: "User not found" });


      }
     } catch (error) {
        res.status(500).json({ message: "Server error" });
      }
    });


    router.post('/reset-password', async (req, res) => {
        const { token, password } = req.body;
    
        try {
            // Hash received token
            const hashedToken = crypto.createHash("sha256").update(token).digest("hex"); // Hash the received plain token
            console.log("Received token (plain):", token);
            console.log("Hashed token from request:", hashedToken);
    
            // Find user with the hashed token
            const user = await userModal.findOne({ resetPasswordToken: hashedToken });
            console.log("Stored token in DB:", user.resetPasswordToken); // this should be the hashed version of the token
            console.log("Stored expiry time:", user.resetPasswordExpire);
    
            if (!user) {
                console.log("No user found with this token");
                return res.status(400).json({ message: "Invalid or expired token" });
            }
    
            // Check expiration
            if (user.resetPasswordExpire < Date.now()) {
                console.log("Token expired");
                return res.status(400).json({ message: "Token expired" });
            }
    
            // Hash the new password before saving it
            const salt = await bcryptjs.genSalt(10); // Generate salt with 10 rounds
            const hashedPassword = await bcryptjs.hash(password, salt); // Hash the password
    
            // Update password
            user.password = hashedPassword;
            user.resetPasswordToken = undefined;
            user.resetPasswordExpire = undefined;
            await user.save();
    
            res.status(200).json({ message: "Password reset successful" });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: "Server error" });
        }
    });
    
    



module.exports=router;