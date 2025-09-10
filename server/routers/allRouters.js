const express=require('express');
const multer=require('multer')
const {storage,storing}=require('../controllers/allControllers')
const upload = multer(storage);
const upload2=multer(storing);

const {createSignup,getAllUsers,createLogout,searchFeatureChat,uploadmultifiles,getSingleUser,protectedRoute,createLogin,getCurrentChatters,showLatestMessage,sendMessages,uploadFiles,getMessages,getAllChat,markMessagesAsRead,uploadDocImg ,unReadMessageCount, markAsRead}=require('../controllers/allControllers');
const authenticatedUser=require('../middlewares/protectedroute')

const router=express.Router();

router.post('/create/signup',upload.single('pic'),createSignup);
router.get('/getallusers',getAllUsers);
router.get('/singleusers/:id',getSingleUser);
router.post('/create/login',createLogin);
router.get('/create/logout',createLogout);
// router.post('/uploading',authenticatedUser,uploadmultifiles)
router.post("/protectedRoute/auth",authenticatedUser,protectedRoute);
// router.post("/chat/search",createLogin,searchFeatureChat);


router.post("/message/send/:id",upload.single('file'),authenticatedUser,sendMessages);


router.get("/recieve/message/:id",authenticatedUser,getMessages);



router.get("/message/search",authenticatedUser,searchFeatureChat);
router.get("/currentchatters",authenticatedUser,getCurrentChatters);



router.get("/show/conversations/:userId",authenticatedUser,showLatestMessage)
router.post('/uploading',upload2.single('file'),authenticatedUser,uploadFiles);


router.get("/getallchat",authenticatedUser,getAllChat);
router.put('/conversations/:conversationId/markAsRead',markMessagesAsRead,authenticatedUser)
router.get("/api/messages/unread-message/:userId",authenticatedUser,unReadMessageCount);

router.post("/uploadDocImg",upload.array("files"),authenticatedUser,uploadDocImg)
module.exports=router;