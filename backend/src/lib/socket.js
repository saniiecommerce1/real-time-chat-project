import express from "express";
import { Server } from "socket.io";
import http from "http";
import cors from "cors";
import dotenv from "dotenv";
import { socketAuthMiddleware } from "../middleware/socket.auth.middleware.js";
dotenv.config();

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL,  
    credentials: true,
  },
});

// apply authentication middleware to all socket connections
// io.use() middleware = runs once, during the HTTP handshake (before WebSocket upgrade means HTTP to websocket).
// This runs before io.on("connection", ...).
// If this middleware calls next() → connection continues.
// If it throws or calls next(new Error("Unauthorized")) → connection fails (client never connects).

io.use(socketAuthMiddleware); // Apply authentication middleware

// this is for storing online users
const userSocketMap = {}; // {userId:socketId}

// io.on(...) handlers = run later, over the WebSocket channel (for messaging) not HTTP and no any middleware.
io.on("connection", (socket) => {
  // Store the user's socket ID
  userSocketMap[socket.userId] = socket.id;
  // io.emit() is used to send events to all connected clients
  io.emit("getOnlineUsers", Object.keys(userSocketMap));
  
  // Handle disconnection
  socket.on("disconnect", () => {
      delete userSocketMap[socket.userId];
      io.emit("getOnlineUsers", Object.keys(userSocketMap));
  });
});

export function getSocketIdByUserId(userId) {
    return userSocketMap[userId];
}

export { server, io , app};