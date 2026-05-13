import jwt from 'jsonwebtoken';
import { io } from '../lib/socket.js';
import User from '../models/User.model.js';

export const socketAuthMiddleware = async (socket, next) => {
    try {
        // extract token from http-only cookies
        const token = socket.handshake.headers.cookie?.split(';').find(c => c.trim().startsWith('jwt='))?.split('=')[1];
        if (!token) {
            return next(new Error('Authentication error: Token not provided')); //error
        }
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (!decoded) {
            return next(new Error('Authentication error: Invalid token'));
        }
        const user = await User.findById(decoded.userId);
        if (!user) {
            return next(new Error('Authentication error: User not found'));
        }
        socket.user = user;
        socket.userId = user._id.toString();

    console.log(`Socket authenticated for user: ${user.fullName} (${user._id})`);
        next();
    } catch (error) {
        console.error("Socket authentication error:", error);
        next(new Error('Authentication error: ' + error.message));  //socket.emit("connect_error", parsedError) trigger even no socket connection make 
    }
};


