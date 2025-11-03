import express from "express";
import {
  getAllContacts,
  getAllChatPartners,
  getMessagesOfOneChatPartnerById,
  sendMessageToOneChatPartnerById,
} from "../controllers/messages.controller.js";
import { protectedRoute } from "../middleware/auth.middleware.js";


const router = express.Router();

router.use(protectedRoute);

router.get("/contacts", getAllContacts);
router.get("/chats", getAllChatPartners);
router.get("/:id", getMessagesOfOneChatPartnerById);
router.post("/send/:id", sendMessageToOneChatPartnerById);

export default router;
