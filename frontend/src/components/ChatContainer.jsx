import React, {use, useEffect, useRef} from 'react';
import NoChatHistoryPlaceholder from './NoChatHistoryPlaceholder.jsx';
import { useChatStore } from '../store/useChatStore.js';
import { useAuthStore } from '../store/useAuthStore.js';
import ChatHeader from './ChatHeader.jsx';
import MessageInput from './MessageInput.jsx';
import MessagesLoadingSkeleton from '../components/MessagesLoadingSkeleton.jsx';


const ChatContainer = () => {

const { selectedChatPartner, getChatPartnerMessagesById, messages, isMessagesLoading, subscribeToMessage, unsubscribeFromMessage } = useChatStore();
const { authUser } = useAuthStore();
const messageEndRef = useRef(null);

useEffect(() => {
  if (selectedChatPartner) {
    getChatPartnerMessagesById(selectedChatPartner._id);
    subscribeToMessage()
  }

  return ()=>unsubscribeFromMessage()
}, [selectedChatPartner, getChatPartnerMessagesById, subscribeToMessage, unsubscribeFromMessage]);

//, getChatPartnerMessagesById, subscribeToMessage, unsubscribeFromMessage

  useEffect(() => {
    if (messageEndRef.current) {
      messageEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

return (
    <div className='h-full'>
      <ChatHeader />
        <div className="h-2/3 flex-1 p-1 overflow-y-auto bg-amber-200">

        {messages.length > 0 && !isMessagesLoading ? (
          <div className="max-w-3xl mx-auto space-y-3">
            {messages.map((msg) => (
              <div
                key={msg._id}
                className={`chat ${msg.senderId === authUser._id ? "chat-end" : "chat-start"}`}
              >
                <div
                  className={`chat-bubble relative ${
                    msg.senderId === authUser._id
                      ? "bg-cyan-600 text-white"
                      : "bg-slate-800 text-slate-200"
                  }`}
                >
                  {msg.image && (
                    <img src={msg.image} alt="Shared" className="rounded-lg h-48 object-cover" />
                  )}
                  {msg.text && <p className="mt-2">{msg.text}</p>}
                  <p className="text-xs mt-1 opacity-75 flex items-center gap-1">
                    {new Date(msg.createdAt).toLocaleTimeString(undefined, {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>
            ))}
            {/* scroll target */}
            <div ref={messageEndRef} />
          </div>
        ) : isMessagesLoading ? (
          <MessagesLoadingSkeleton />
        ) : (
          <NoChatHistoryPlaceholder name={selectedChatPartner.fullName} />
        )}
      </div>
      <MessageInput />


    </div>
  )
}

export default ChatContainer
