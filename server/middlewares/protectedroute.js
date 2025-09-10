const express=require('express');
const jwt=require('jsonwebtoken');
const { userModal } = require('../config/db');
const dotenv=require('dotenv').config();
const bodyParser=require('body-parser');
const app=express();
app.use(bodyParser.json())

const authenticatedUser=async (req,res,next)=>{
    try{

      const authHeader = req.header('Authorization');
      if (!authHeader) {
          return res.status(401).json({ error: "Authorization header is missing" });
      }


       
      const token = authHeader.replace('Bearer ', '').trim();
      console.log("Extracted Token:", token);

      const kmn = jwt.verify(token, process.env.secretKey);
      if (!kmn) {
          return res.status(401).send({ success: false, message: "User unauthorized - Invalid token" });
      }
        const user=userModal.findById(kmn.userId).select("-password");
        if(!user){res.status(404).send({success:false,message:"User not found"})}
        req.user=kmn.userId;
        req.email=kmn.email;
        next();

    } catch (err) {

      return res.status(401).json({ error: "Invalid or expired token" });

    }
    
  };


  module.exports=authenticatedUser;