import {create} from "zustand";  
import { apiClient } from "../lib/axios.js";
import toast from "react-hot-toast";
import { useAuthStore } from "./useAuthStore.js";

export const useChatStore = create((set, get) => ({
  allContacts: [], 
  chatPartners: [], 
  isUsersLoading: false,
  messages: [],
  isMessagesLoading: false,
  activeTab: 'chats', // 'chats' or 'contacts
  selectedChatPartner: null,
  isSoundEnabled: JSON.parse(localStorage.getItem("isSoundEnabled")) === true,

    setActiveTab: (tab) => set({ activeTab: tab }),
    setSelectedChatPartner: (partner) => set({ selectedChatPartner: partner }),

    toggleSoundEnabled: () =>{
      localStorage.setItem("isSoundEnabled", !(get().isSoundEnabled));
      set({ isSoundEnabled: !(get().isSoundEnabled) })
    },

    getAllContacts: async () => {
    set({ isUsersLoading: true });
    try {
      const res = await apiClient.get("/messages/contacts");
      set({ allContacts: res.data });
    } catch (error) {
      toast.error(error.response.data.message);
    } finally {
      set({ isUsersLoading: false });
    }
  },

  getMyChatPartners: async () => {
    set({ isUsersLoading: true });
    try {    
      const res = await apiClient.get("/messages/chats");  
      set({ chatPartners: res.data });
    } catch (error) {
      toast.error(error.response?.data?.message);
    } finally {
      set({ isUsersLoading: false });
    }
  },



getChatPartnerMessagesById: async (userId) => {

    set({ isMessagesLoading: true });
    try {
      const res = await apiClient.get(`/messages/${userId}`);
      if (res.status === 200) {
        set({ messages: res.data });
      }
    } catch (error) {
      toast.error(error.response?.data?.message);
    } finally {
      set({ isMessagesLoading: false });
    }
  },



 sendMessage: async (messageData) => {
    
      set({ isLoading: true });
     const {selectedChatPartner} = get(); //using get method we get freeze data of the store and state.messages give the live data 
     const {authUser} = useAuthStore.getState();

      const tempId = `tempId-${Date.now()}`;
      const optimisticMessage =    { 
          _id: tempId,
          senderId: authUser._id,
          receiverId: selectedChatPartner._id,
          text: messageData.text || "",
          image: messageData.image || "",
          createdAt: new Date().toISOString(),
      };

      set(state=> ({ messages: [...state.messages, optimisticMessage ] }));

    try {
      const response = await apiClient.post(`/messages/send/${selectedChatPartner._id}`, messageData );     
      set(state=> ({ messages: state.messages.map(msg => msg._id === tempId ? response.data : msg) }));
      toast.success("Message sent");
    } catch (error) {
      set(state=> ({ messages: state.messages.filter(msg => msg._id !== tempId) }));
      console.log("Send Message Error:", error.message);
      toast.error("Failed to send message");
    } finally {
      set({ isLoading: false });
    }
  },

  //receiving end of messages for live
  subscribeToMessage: async()=>{
    const { messages, selectedChatPartner, isSoundEnabled} = get();
    if (!selectedChatPartner) return;
    
    const socket  = useAuthStore.getState().socket
    socket.on("newMessage", (newMessage)=>{
    console.log('work?')
     const isMessageForOnlineSelectedChatPartner =  newMessage.senderId === selectedChatPartner._id
     
     if (!isMessageForOnlineSelectedChatPartner) return;
      
    set(state=> ({ messages: [...state.messages, newMessage ] }));
     

      if (isSoundEnabled) {
        const notificationSound = new Audio("/sounds/notification.mp3");
        console.log('isSoundEnabled')
        notificationSound.currentTime = 0; // reset to start
        notificationSound.play().catch((e) => console.log("Audio play failed:", e));
      }
    }

    )
    
    





          
  
},

  unsubscribeFromMessage: () => {
    const socket = useAuthStore.getState().socket;
    socket.off("newMessage");
  },
}
));
