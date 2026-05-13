import { create } from "zustand";  
import { apiClient } from "../lib/axios.js";
import toast, { CheckmarkIcon } from "react-hot-toast";
import { io } from "socket.io-client";  


const SOCKET_URL = import.meta.env.MODE === 'development' ? "/" : "/";
// const SOCKET_URL = import.meta.env.MODE === 'development' ? "http://localhost:5000" : "/";


// yes — Zustand updates instantly, zustand to React notify instantly, same cycle react view used older value 
// React re-renders asynchronously with updated value,


//if state update and then call next api so do it here not in useEffect bc time delay in react render which dont get the updated value of state.

export const useAuthStore = create((set, get) => ({

  authUser: null,
  isCheckingAuth: true,
  isSigningUp: false,
  isLoggingIn: false,
  socket: null,
  onlineUsers: [],

  checkAuth : async () => {
    try {
      set({ isCheckingAuth: true  });
      const response = await apiClient.get("/auth/check");
      if (response.status === 200) {
        set({  authUser: response.data.user });     
        get().connectSocket();
      }
    } catch (error) {
      set({  authUser: null });
      console.log(error.response?.data?.message || "Authentication check failed");
    } finally {
      set({ isCheckingAuth: false});
    }
  },

 signup: async (signupData) => {
    try {
      set({ isSigningUp: true });
      const response = await apiClient.post("/auth/signup", signupData);    
      if (response.status === 201) {
        set({ authUser: response.data?.user });
        get().checkAuth();
        toast.success(response.data?.message);
        get().connectSocket();
      }
    } catch (error) {
      set({ authUser: null });
      toast.error(error.response?.data?.message || "Signup failed");
    } finally {
      set({ isSigningUp: false });
    }
  },

  login: async (loginData) => {
    try {
      set({ isLoggingIn: true });
      const response = await apiClient.post("/auth/login", loginData);
      if (response.status === 201) {
        set({ authUser: response.data?.user });
        get().checkAuth(); //not done in useEffect as React re-render runs not axactly after state change but after some time .here it call immdediately 
        toast.success(response.data?.message);
        get().connectSocket();
      }
    } catch (error) {

      set({ authUser: null });
      toast.error(error.response?.data?.message || "Login failed");
    } finally {
      set({ isLoggingIn: false });
    }
  },

  logout: async() => {
    try{
      const res = await apiClient.post("/auth/logout");

      if(res.status === 201){
        set({ authUser: null });
        toast.success("Logout successful");
        get().disconnectSocket();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Logout failed");
    }



  },


  updateProfile: async (data) => {
    try {
      const res = await apiClient.put("/auth/update-profile-pic", data);
      set({ authUser: res.data });
      toast.success("Profile updated successfully");
    } catch (error) {
      console.log("Error in update profile:", error);
      toast.error(error.response.data.message);
    }
  },

  connectSocket: () => {
    const socket = io(SOCKET_URL, {
      withCredentials: true,
   
    });
    if (!get().authUser || get().socket?.connected) return;
    
    socket.connect();
    set({ socket });

    socket.on("connect", () => {
     console.log("Socket connected:", socket.connected, socket);
     });

    // listen for online users event
    socket.on("getOnlineUsers", (userIds) => {
      console.log("Online users received:", userIds);
      set({ onlineUsers: userIds });
    });

  },

  disconnectSocket: () => {
    if (get().socket?.connected) {

      get().socket.disconnect();
      set({ socket: null });

    }
  },


  }
));