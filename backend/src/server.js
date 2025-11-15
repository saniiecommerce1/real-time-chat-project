import express from 'express';
import authRoutes from './routes/auth.route.js';
import messagesRoutes from './routes/messages.route.js';
import connectDB from './lib/db.js';
import path from 'path';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import {app, server} from './lib/socket.js';
import dotenv from 'dotenv';
dotenv.config();


app.use(express.json({ limit: "10mb" })); // req.body
app.use(cookieParser());
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));

const __dirname = path.resolve();
app.use('/api/auth', authRoutes);
app.use('/api/messages', messagesRoutes);

if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../frontend/dist')));
  app.get('*', (req, res) => {
    res.sendFile(path.resolve(__dirname, '../frontend/dist', 'index.html'));
  });
}


const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  connectDB();
});
