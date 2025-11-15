import Message from "../models/Messages.modal.js";
import User from "../models/User.model.js";
import cloudinary from "../lib/cloudinary.js";
import {getSocketIdByUserId, io } from "../lib/socket.js";

export const getAllContacts = async (req, res) => {
    try {
        const contacts = await User.find({ _id: { $ne: req.user._id } }).select('-password').sort({ fullName: 1 });
        res.status(200).json(contacts);
    } catch (error) {
        console.error({ message: `Error in Get All Contacts Controller: ${error.message}` });
        res.status(500).json({ message: 'Internal Server error' });
    }
}
export const getAllChatPartners = async (req, res) => {
    const userId = req.user._id

    
    try {

        const chatPartners = await Message.find({ $or: [{ senderId: userId }, { receiverId: userId }] }).select('-password');

        const repeatChatPartners = chatPartners.map(message => message.senderId.toString() === userId.toString() ? message.receiverId.toString() : message.senderId.toString());

        const uniqueChatPartnerIds = [...new Set(repeatChatPartners)];

        const chatPartnerUsers = (await User.find({ _id: { $in: uniqueChatPartnerIds } }).select('-password'))

        res.status(200).json(chatPartnerUsers);

    } catch (error) {
        console.error({ message: `Error in Get Chat Partners Controller: ${error.message}` });
        res.status(500).json({ message: 'Internal Server error' });
    }
}

export const getMessagesOfOneChatPartnerById = async (req, res) => {
    const chatUserId = req.params.id;
    const userId = req.user._id;
    try {
        const messages = await Message.find({
            $or: [
                { senderId: chatUserId, receiverId: userId },
                { receiverId: chatUserId, senderId: userId }
            ]
        }).select('-password')
        res.status(200).json(messages);
    } catch (error) {
        console.error({ message: `Error in Get Messages By Chat User ID Controller: ${error.message}` });
        res.status(500).json({ message: 'Internal Server error' });
    }
}
export const sendMessageToOneChatPartnerById = async (req, res) => {
    const chatUserId = req.params.id;
    const userId = req.user._id;
    const { text, image } = req.body;

    if (!text && !image) {
        return res.status(400).json({ message: 'Message text or image is required' });
    }

    if (userId.toString() === chatUserId ) {
      return res.status(400).json({ message: "Cannot send messages to yourself." });
    }
    const receiverExists = await User.exists({ _id: chatUserId });
    if (!receiverExists) {
      return res.status(404).json({ message: "Receiver not found." });
    }

     try {
    let imageUrl;

    if (image) {
        // upload base64 image to cloudinary
        imageUrl = await cloudinary.uploader.upload(image, {folder: 'chat-app-messages'});
    }
 

    const newMessage = await Message.create({
            senderId: userId,
            receiverId: chatUserId,
            text,
            image: imageUrl?.secure_url ? imageUrl?.secure_url : ""
        });


        //for real time online selected chat partner receiver
        const receiverSocketId = getSocketIdByUserId(chatUserId)
        if (receiverSocketId) io.to(receiverSocketId).emit("newMessage", newMessage)  //online receiver
        

        res.status(201).json(newMessage);

    } catch (error) {
        console.error({ message: `Error in Send Message To One Chat Partner By ID Controller: ${error.message}` });
        res.status(500).json({ message: 'Internal Server error' });
    }
    
}