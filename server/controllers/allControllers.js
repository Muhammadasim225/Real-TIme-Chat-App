const express=require('express');
const {userModal, conversationModal, messageModel}=require('../config/db')
const bcrypt=require('bcrypt');
const jwt=require('jsonwebtoken');
const multer=require('multer');
const app=express();
app.use(express.urlencoded({extended:true}))
const { getReceiverSocketId,io } = require('../Socket/socket');
const bodyParser = require('body-parser');
const { Socket } = require('socket.io');
const mongoose=require("mongoose");
const {redisClient}=require('../config/db')

app.use(bodyParser.json())


const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + '-' + file.originalname); // Use original name of the file
    }
});



const storing=multer.diskStorage({

    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}_${file.originalname}`);
    }


})

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB size limit
    fileFilter: (req, file, cb) => {
      const allowedTypes = /jpeg|jpg|png|gif|pdf/; // Allowed extensions
        const ext = allowedTypes.test(path.extname(file.originalname).toLowerCase());

        console.log("This is like external",ext);
        const mimeType = allowedTypes.test(file.mimetype);

        if (ext && mimeType) {
            return cb(null, true); // Accept the file
        }
      cb(new Error("Only images (jpeg, jpg, png, gif) or PDFs are allowed.")); // Reject invalid file types
    },
});


  const uploadDocImg = (req, res) => {
    try {
      if (!req.files || req.files.length === 0) {
        return res.status(400).json({ error: "No files uploaded." });
      }
  
      const fileUrls = req.files.map(
        (file) => `http://localhost:${process.env.PORT || 5000}/uploads/${file.filename}`
      );
      res.status(200).json({ message: "Files uploaded successfully!", fileUrls });
    } catch (error) {
      res.status(500).json({ error: "Failed to upload files." });
    }
  };

async function createSignup(req,res){
    const { name, email, password, confirmPassword } = req.body;
    console.log("The req.file is ",req.file);
    const pic = req.file ? `/uploads/${req.file.originalname}` : null;
    
    // Check if the user already exists
    const existingUser = await userModal.findOne({ email });

    if (existingUser) {
        return res.status(400).json({ error: "User already exists" });
    }

    // Check if password and confirmPassword match
    if (password !== confirmPassword) {
        return res.status(400).send('Passwords do not match');
    }

    try {
        // Hash the password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create a new user in the database
        const newUser = await userModal.create({
            name,
            email,
            password: hashedPassword,
            pic,
        });

        // If user creation is successful, send a success message
        if (newUser) {
            return res.status(200).send("Registered successfully");
        }

        // If user creation fails, send an error message
        res.status(400).send("Registration failed");
    } catch (error) {
        // Handle any other errors (e.g., hashing errors)
        res.status(500).send("Error registering user");
    }
    
}
async function getAllUsers(req,res){
    const {email,password}=req.body;

    const klae=await userModal.find();
    if(klae){
        res.status(200).send(klae);
        return;
    }
    else{
        res.status(400).json("Error try again");
    }
}


async function getSingleUser(req,res){
    
    const id=req.params.id;
    const kr=await userModal.find({_id:id});
    if(kr){
        res.status(200).send(kr);
        return;
    }
    else{
        res.status(400).json("Error on getting single data");
    }
    
    
    }
    async function createLogin(req,res){
        const { email, password } = req.body;
        const klae=await userModal.findOne({email});
        if(!klae){
            return res.status(401).json({ error: "Invalid credentials" });
        }
        else{
            const pass=await bcrypt.compare(password,klae.password);
            if(pass){
                const token=jwt.sign({userId:klae._id,email:klae.email},process.env.secretKey,{expiresIn:"1h"});
                console.log(token);
            
                return res.status(200).json({
                    message: "Successfully logged in",
                    token: token,
                    klae: {
                        _id: klae._id,
                        name: klae.name,
                        email: klae.email,
                        pic: klae.pic,
                        createdAt: klae.createdAt,
                        updatedAt: klae.updatedAt
                    } // Send token to the client
                  });
            }
            else{
                return res.status(401).json({ error: "Invalid credentials" });
            }
        }
    }
    async function createLogout(req,res){
        res.cookie('token', '', { maxAge: 1 }); 
        res.status(200).json({ message: "Logout Successfully" });
    }
    async function protectedRoute(req,res){
        return res.status(200).json({ message: "You have access to this protected route"})
    }
    
    
  async function searchFeatureChat(req, res) {
    try {
        const search = req.query.search || '';
        const currentUserId = req.user;
        console.log(currentUserId);

        // Search for users whose name or email matches the search query
        const users = await userModal.find({
            $and: [
                {
                    $or: [
                        { name: { $regex: '.*' + search + '.*', $options: 'i' } },
                        { email: { $regex: '.*' + search + '.*', $options: 'i' } },
                    ],
                },
                {
                    _id: { $ne: currentUserId }, // Exclude the current user
                },
            ],
        }).select('-password -email');

        // Fetch unread counts for each user's conversation
        const usersWithUnreadCounts = await Promise.all(users.map(async (user) => {
            // Find the conversation between the current user and the searched user
            let conversation = await conversationModal.findOne({
                partcipants: { $all: [currentUserId, user._id] }, // Corrected field name
            });

            let unreadCount = 0;
            if (conversation) {
                // Calculate the unread count for the conversation
                unreadCount = await messageModel.countDocuments({
                    conversationId: conversation._id,
                    receiver: currentUserId,
                    isRead: false,
                });
            }

            return {
                ...user.toObject(), // Include all user details
                conversationId: conversation?._id, // Include the conversationId
                unreadCount, // Include the unread count
            };
        }));

        res.status(200).send(usersWithUnreadCounts);
    } catch (err) {
        console.error("Error searching users:", err);
        res.status(500).send("User not exist");
    }
}   
async function sendMessages(req, res) {
    try {
        console.log(req.body);
        console.log("This is all", req.file);

        const { message } = req.body;
        console.log(message);
        const { id: reciever } = req.params;
        console.log(reciever);
        const sender = req.user;
        console.log("This is main", sender);

        // Find or create a conversation
        let chats = await conversationModal.findOne({
            partcipants: { $all: [sender, reciever] }, // Corrected field name
        });

        if (!chats) {
            chats = await conversationModal.create({
                partcipants: [sender, reciever]
            });
        }

        // Create a new message object
        let newMessages = {
            sender,
            reciever,
            message,
            conversationId: chats._id,
            lastMessage: chats._id,
            isRead: false,
        };

        // Add file details if a file is uploaded
        if (req.file) {
            const fileUrl = `/uploads/${req.file.originalname}`;
            console.log("File URL:", fileUrl);
            console.log("File name:", req.file.originalname);

            newMessages.file = {
                filename: req.file.filename,
                url: fileUrl,
                originalname: req.file.originalname
            };
        }

        // Create a Mongoose model instance from the newMessages object
        const createdMessage = new messageModel(newMessages);

        // Push the _id of the created message to the conversation's messages array
        chats.messages.push(createdMessage._id);
        chats.lastMessage = createdMessage._id; // Update the lastMessage field

        // Save the conversation and message
        await Promise.all([chats.save(), createdMessage.save()]);

        // Calculate the unread count based on the messages in the conversation
        const unreadCount = await messageModel.countDocuments({
            conversationId: chats._id,
            reciever: reciever,
            isRead: false,
        });
        console.log('Unread count for conversation:', chats._id, 'is:', unreadCount); // Log the unread count for debugging

        // Send real-time update to the receiver
        const receiverSocketId = getReceiverSocketId(reciever);
        if (receiverSocketId) {
            io.to(receiverSocketId).emit("newMessage", createdMessage);
            io.to(receiverSocketId).emit("lastMessageUpdate", {
                conversationId: chats._id,
                lastMessage: message,
                lastMessageTime: chats.lastMessageTime, // Send the updated timestamp
            });

            io.to(receiverSocketId).emit('showUnreadMessageCount', {
                conversationId: chats._id,
                unreadCount
            });
        }

        // Send response
        res.status(201).send(createdMessage);
    } catch (err) {
        res.status(500).send({ success: false, message: err });
        console.log(err);
    }
}
    
    async function getMessages(req,res){
        try{
            const { id: reciever}=req.params;
            const sender=req.user;
            console.log("Sender ID:", sender);
            console.log("Receiver ID:", reciever);


            const chats=await conversationModal.find({
                partcipants: {
                    $all: [sender, reciever]
                }

            }).populate("messages");
            console.log("Chats Found:", chats); // Log what is returned from the query

            if (!chats || chats.length === 0) return res.status(200).send([]);
            
            const message= chats.flatMap(chat => chat.messages);
            res.status(200).send(message);

        }
        catch(err){
            res.status(500).send({success:false,message:err});
            console.log(err);
        }


    }

    async function getCurrentChatters(req, res) {
        try {
            const currentUserId = req.user; // Assuming req.user contains the logged-in user's ID
            console.log("Current User ID:", currentUserId);
    
            // Fetch conversations where the user is a participant
            const currentChatters = await conversationModal.find({
                partcipants: currentUserId,
            }).sort({ updatedAt: -1 });
    
            console.log("Current Chatters:", currentChatters);
    
            if (!currentChatters || currentChatters.length === 0) {
                return res.status(200).send([]);
            }
    
            // Extract other participant IDs and include conversationId
            const usersWithConversationId = currentChatters.map((conv) => {
                const otherParticipantId = conv.partcipants.find(
                    (id) => id.toString() !== currentUserId.toString()
                );
    
                return {
                    conversationId: conv._id, // Include the conversationId
                    participantId: otherParticipantId, // Include the other participant's ID
                };
            });
    
            console.log("Users with Conversation ID:", usersWithConversationId);
    
            // Fetch user details for participants
            const participantIds = usersWithConversationId.map((user) => user.participantId);
            const users = await userModal
                .find({ _id: { $in: participantIds } })
                .select("-email -password");
    
            console.log("Fetched Users:", users);


            const unreadCounts = await messageModel.aggregate([
                {
                    $match: {
                        receiver: currentUserId,
                        isRead: false,
                    },
                },
                {
                    $group: {
                        _id: "$conversationId",
                        unreadCount: { $sum: 1 },
                    },
                },
            ]);
            
            // Convert unreadCounts to a map for easy lookup
            const unreadCountsMap = unreadCounts.reduce((acc, curr) => {
                acc[curr._id.toString()] = curr.unreadCount;
                return acc;
            }, {});
            
            // Include unreadCount in the response
            const result = usersWithConversationId.map((user) => {
                const userDetails = users.find(
                    (u) => u._id.toString() === user.participantId.toString()
                );
            
                return {
                    ...userDetails.toObject(),
                    conversationId: user.conversationId,
                    unreadCount: unreadCountsMap[user.conversationId.toString()] || 0,
                };
            });
    
            console.log("Final Result with Conversation IDs:", result);
    
            res.status(200).send(result);
        } catch (err) {
            console.error("Error in getCurrentChatters:", err);
            res.status(500).send({ success: false, message: err.message });
        }
    }
      const showLatestMessage = async (req, res) => {
        try {
            const { userId: reciever}=req.params;
            const sender=req.user;
            console.log("Sender ID:", sender);
            console.log("Receiver ID:", reciever);
    
            // Fetch conversations and populate messages
            const conversations = await conversationModal.find({
                partcipants: { $in: [sender._id, reciever] }
              })

              console.log("This is my coversation part",conversations)

              const latestMessages = await Promise.all(conversations.map(async (conversation) => {
                console.log("Conversation:", conversation);
                console.log("Conversation participants:", conversation.partcipants);
                // Fetch the last message from the conversation

                if (!conversation.partcipants || conversation.partcipants.length !== 2) {
                    return {
                        conversationId: conversation._id,
                        message: 'Error: Invalid conversation participants',
                    };
                }
                const lastMessageId = conversation.messages[conversation.messages.length - 1];
                console.log("The last message id is",lastMessageId)

                if (!lastMessageId) {
                    return {
                        conversationId: conversation._id,
                        message: 'Error: No messages in this conversation',
                    };
                }
                const lastMessage = await messageModel.findById(lastMessageId);
                console.log("The last message is",lastMessage);

                if (!lastMessage) {
                    return {
                        conversationId: conversation._id,
                        message: 'Error: Last message not found',
                    };
                }

                console.log("This is the part of participantion",conversation.partcipants)
                console.log("This is the part of sender Id",conversation.partcipants)
    
                // Return the necessary data for the latest message
                const receiverId = conversation.partcipants.find(participant => 
                    !participant.equals(sender._id)  // Use .equals() for reliable ObjectId comparison
                );


                console.log("Recirver Id is",receiverId)

                if (!receiverId) {
                    return {
                        conversationId: conversation._id,
                        message: 'Error: Receiver not found',
                    };
                }

                console.log("Receiver ID:", receiverId);
                return {
                    conversationId: conversation._id,
                    sender: lastMessage.sender,
                    message: lastMessage.message,
                    createdAt: lastMessage.createdAt,
                    reciever: receiverId,  // The other participant (receiver)
                };
            }));

            res.json(latestMessages);

        } catch (err) {
            console.error("Error fetching latest messages:", err);
            res.status(500).send({ success: false, message: "Internal server error" });
        }
    };
    

      const uploadFiles=async(req,res)=>{

        console.log("This is rela one ",req.body);
        console.log("This is rela one ",req.file)

        try {
            const fileUrls = req.files.map(
              (file) => `http://localhost:${PORT}/uploads/${file.filename}`
            );
            res.status(200).json({ message: "Files uploaded successfully!", fileUrls });
          } catch (error) {
            res.status(500).json({ error: "Failed to upload files." });
          }

     }

     const getAllChat=async(req,res)=>{
        try {
            console.log("User ID from request:", req.user); // This should log the user ID from the token
        
            // Fetch chats where the user is a participant
            const allChats = await conversationModal
              .find({ partcipants: { $in: [req.user] } }) // Only fetch chats involving the user
              .populate("partcipants", "-password") // Populate participants (excluding passwords)
              .populate("lastMessage") // Populate the last message in each chat
              .sort({ updatedAt: -1 });
        
            console.log("Fetched Chats:", allChats);
        
            res.status(200).send({
                message: "All Chats fetched successfully",
                success: true,
                data: allChats,
              });


          } catch (err) {
            console.error("Error fetching chats:", err.message);
            res.status(400).send({ message: err.message, success: false });
          }
        };
     // Mark messages as read for a conversation
async function markMessagesAsRead(req, res) {
    try {
        const { conversationId } = req.params;
        const currentUserId = req.user; // Assuming req.user contains the logged-in user's ID
        console.log(currentUserId);


        // Update all messages in the conversation where the receiver is the current user
        await messageModel.updateMany(
            {
                conversationId: conversationId,
                receiver: currentUserId,
                isRead: false, // Only update unread messages
            },
            {
                $set: { isRead: true }, // Mark them as read
            }
        );

        // Emit an event to update the unread count for the user
        const unreadCount = await messageModel.countDocuments({
            conversationId: conversationId,
            receiver: currentUserId,
            isRead: false,
        });

        const receiverSocketId = getReceiverSocketId(currentUserId);
        io.to(receiverSocketId).emit('showUnreadMessageCount', {
            conversationId: conversationId,
            unreadCount: unreadCount, // Set unread count to 0
        });

        res.status(200).send({ success: true, message: "Messages marked as read" });
    } catch (err) {
        console.error("Error marking messages as read:", err);
        res.status(500).send({ success: false, message: err.message });
    }
}
        const unReadMessageCount=async (req,res)=>{
            const { userId } = req.params;
          
            try {
              // Fetch unread messages for the user
              const unreadMessages = await messageModel.aggregate([
                {
                  $match: {
                    reciever: new mongoose.Types.ObjectId(userId),
                    isRead: false,
                  },
                },
                {
                  $group: {
                    _id: "$conversationId", // Group by conversationId
                    unreadCount: { $sum: 1 }, // Count unread messages per conversation
                  },
                },
              ]);
          
              // Format the response
              const unreadCounts = unreadMessages.reduce((acc, curr) => {
                acc[curr._id] = curr.unreadCount; // Map conversationId to unreadCount
                return acc;
              }, {});
          
              res.status(200).json(unreadCounts);
            } catch (error) {
              console.error('Error fetching unread counts:', error);
              res.status(500).json({ error: 'Internal server error' });
            }
          };



          
  
module.exports={
    createSignup,
    getAllUsers,
    getSingleUser,
    createLogin,
    createLogout,
    protectedRoute,
    getMessages,
    searchFeatureChat,
    sendMessages,
    getCurrentChatters,
    showLatestMessage,
    storage,
    uploadFiles,
    storing,
    getAllChat,
    upload,
    uploadDocImg,
    markMessagesAsRead,
    unReadMessageCount



}
