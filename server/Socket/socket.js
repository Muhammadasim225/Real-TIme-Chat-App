const { Server } = require('socket.io');
const http = require('http');
const express = require('express');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: ['http://localhost:5173'],
    methods: ['GET', 'POST'],
  },
});

const userSocketMap = {}; // UserId -> SocketID mapping

const getReceiverSocketId = (receiverId) => {
  return userSocketMap[receiverId];
};

io.on('connection', (socket) => {
  const userId = socket.handshake.query.userId;
  if (userId !== 'undefined') userSocketMap[userId] = socket.id;
  io.emit('getOnlineUsers', Object.keys(userSocketMap));

  socket.on('disconnect', () => {
    delete userSocketMap[userId];
    io.emit('getOnlineUsers', Object.keys(userSocketMap));
  });


//   socket.on('sendMessage', (data) => {
//     const { recipientId, message } = data;

//     if (onlineUsers[recipientId]) {
//         io.to(onlineUsers[recipientId]).emit('latestMessage', {
//             senderId: userId,
//             message,
//             createdAt: new Date(),
//         });
//     }
// });


socket.on('sendMessage', (data) => {
  // Assuming you save the message to the database
  // Broadcast the message to the other user in the conversation
  socket.broadcast.emit('newMessage', data);
  // socket.broadcast.emit('showUnreadMessage',data)


});
});


  // const socketId=getReceiverSocketId(userId)
            




// Export modules using CommonJS syntax
module.exports = { app, io, server, getReceiverSocketId };
