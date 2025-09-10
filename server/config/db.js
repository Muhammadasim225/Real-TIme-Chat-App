const mongoose = require('mongoose');
const redis=require('redis');
const redisClient=redis.createClient({
    url: "redis://localhost:6379",
  });
  
  redisClient.on("error", (err) => console.error("Redis error:", err));
  (async()=>{
    await redisClient.connect();
    console.log("Redis connected!");
  })()


// Establish connection to MongoDB
require('dotenv').config();

const conn = mongoose.connect(process.env.MONGODB_URI)
    .then((dbConnection) => {
        console.log("Database connected successfully:", dbConnection.connection.host);
    })
    .catch((error) => {
        console.error("Database connection failed:", error.message || error);
    });


const userSchema = new mongoose.Schema({
    name:{
        type:String,
        required:true,
    },
    email: {
        type: String,
        required: true,
    },
    password: {
        type: String,
        required: function () { 
            // Password is required only if the user is neither a Google user nor a Facebook user
            return !this.isGoogleUser && !this.isFacebookUser && !this.isGithubUser; 
        },
    },
    pic:{
        type:String,
        required:true,
        default:
            "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png"   
    },
    isGoogleUser: {
        type: Boolean,
        default: false, // Flag to differentiate Google users
    },
    isFacebookUser: {
        type: Boolean,
        default: false, // Flag to differentiate Facebook users
    },
    isGithubUser:{
        type:Boolean,
        default:false,
    },
    resetPasswordToken: {
        type: String,  // This will store the hashed token for password reset
        default: undefined
    },
    resetPasswordExpire: {
        type: Date,  // This will store the expiration date of the reset token
        default: undefined
    }
},
{
    timestamps:true
})
const chatSchema = new mongoose.Schema({

    chatName: {
        type: String,
        trim: true,
    },
    isGroupChat: {
        type: Boolean,
        default: false
    },
    users:[
        {
            type:mongoose.Schema.Types.ObjectId,
            ref:"userModal",
        }
    ],
    latestMessage:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"messageModel"
    },
    groupAdmin:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"userModal"
    }


},
{
    timestamps:true,
}


)


const messageSchema=new mongoose.Schema({
    sender:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"userModal",
        required:true
    },
    reciever:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"userModal",
        required:true    
    },
    chat:{
        type:mongoose.Schema.Types.ObjectId,ref:"chatModel"
    },
    message:{
        type:String,
        // required:true,
    },
    conversationId:{
        type:mongoose.Schema.Types.ObjectId,ref:"conversationModal",default:[]

    },
    file: { // Add file details here
        filename: { type: String },
        url: { type: String },
        originalname: { type: String }
    },
    isRead: { // Add this field to track read status
        type: Boolean,
        default: false // Default to false (unread)
    }
},
{
    timestamps:true,
}
)
const conversationSchema=new mongoose.Schema({
    partcipants:[
        {type:mongoose.Schema.ObjectId,ref:"userModal"}
    ],
    messages:[
        {
            type:mongoose.Schema.ObjectId,ref:"messageModel",default:[]
        }
    ],
    lastMessage:{
         type:mongoose.Schema.ObjectId,ref:"messageModel",
    },
},
{
    timestamps:true,

})
const userModal = new mongoose.model("userModal", userSchema);
const chatModel=new mongoose.model("chatModel",chatSchema);
const messageModel=new mongoose.model("messageModel",messageSchema);
const conversationModal=new mongoose.model("conversationModal",conversationSchema);

module.exports = { redisClient,conn, userModal,chatModel,messageModel ,conversationModal};

