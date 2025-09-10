const express=require('express');
const { google } = require('googleapis');
const { oauth2 } = require('googleapis/build/src/apis/oauth2');
const axios=require('axios');
const { userModal } = require('../config/db');
const jwt=require('jsonwebtoken')
// const {oauth2client}=require("../utils/googleConfig")
const {oauth2client}=require("../utils/googleConfig")
const googleLogin = async (req, res) => {
  try {
    const { code } = req.query;
    console.log("Received Google Auth Code:", code);

    if (!code) {
      return res.status(400).json({ message: "Authorization code is missing" });
    }

    // Exchange the authorization code for an access token
    const { tokens } = await oauth2client.getToken(code);

    if (!tokens || !tokens.access_token) {
      return res.status(500).json({ message: "Failed to retrieve access token from Google" });
    }

    // Fetch user details from Google API
    const userRes = await axios.get(
      `https://www.googleapis.com/oauth2/v1/userinfo?alt=json&access_token=${tokens.access_token}`
    );

    const { email, name, picture } = userRes.data; // Remove password, get name & picture

    let user = await userModal.findOne({ email });

    if (!user) {
      // Create a new user with isGoogleUser set to true
      user = await userModal.create({
        email,
        name,
        pic: picture,
        isGoogleUser: true, // Set isGoogleUser to true
        isFacebookUser: false // Explicitly set isFacebookUser to false
      });
    } else {
      // If the user already exists, update isGoogleUser to true (if not already set)
      if (!user.isGoogleUser) {
        user.isGoogleUser = true;
        await user.save();
      }
    }

    // Generate JWT Token
    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.secretKey,
      { expiresIn: "1h" }
    );

    return res.status(200).json({
      message: "Google login successful",
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        pic: user.pic,
        isGoogleUser: user.isGoogleUser,
        isFacebookUser: user.isFacebookUser,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      }
    });

  } catch (err) {
    console.error("Error in Google Login:", err);
    res.status(500).json({ message: "Internal Server Error", error: err.toString() });
  }
};


module.exports = { googleLogin  };
