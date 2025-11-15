import React, { useEffect, useCallback } from 'react'
import UsersLoadingSkeleton from './UsersLoadingSkeleton.jsx';
import NoChatsFound from './NoChatsFound.jsx';
import { useChatStore } from '../store/useChatStore.js';
import { useAuthStore } from '../store/useAuthStore.js';

const ChatPartnersList = () => {

  const {getMyChatPartners, chatPartners, isUsersLoading, selectedChatPartner, setSelectedChatPartner} = useChatStore();
  const {onlineUsers} = useAuthStore();
  // const chatPartnersList = useCallback(getMyChatPartners, [chatPartners]);
 
  useEffect(() => {
    getMyChatPartners();
  }, [getMyChatPartners]);

  if (isUsersLoading) return <UsersLoadingSkeleton />;
  if (chatPartners.length === 0) return <NoChatsFound />;

  return (
    <>
    {chatPartners.map((chat) => (
        <div
          key={chat._id}
          className="bg-cyan-500/10 p-2 rounded-lg cursor-pointer hover:bg-cyan-500/20 transition-colors"
          onClick={() => setSelectedChatPartner(chat)}
        >
          <div className="flex items-center gap-3">
            {/* <div className={`avatar ${onlineUsers.includes(chat._id) ? "online" : "offline"}`}>
              <div className="size-12 rounded-full" >
                <img src={chat.profilePic || "/avatar.png"} alt={chat.fullName} />
              </div>
            </div> */}

             <span className="relative inline-block">
              <img className="object-cover w-12 h-12 rounded-full" src={chat.profilePic || "/avatar.png"}  />
              <span className={`absolute top-0 right-0 w-3 h-3  border-2 border-white rounded-full ${onlineUsers.includes(chat._id) ? "bg-emerald-500": "bg-gray-500"}`}></span>
            </span>
            <h4 className="text-slate-200 font-medium truncate">{chat.fullName}</h4>
          </div>
        </div>
      )
    )}
    </>
 
  )
  
}

export default ChatPartnersList;
