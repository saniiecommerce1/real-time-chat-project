import { useEffect } from "react";
import { useChatStore } from "../store/useChatStore.js";
import UsersLoadingSkeleton from "./UsersLoadingSkeleton.jsx";
import { useAuthStore } from "../store/useAuthStore.js";

function ContactList() {
  const { getAllContacts, allContacts, setSelectedChatPartner, isUsersLoading } = useChatStore();
  const { onlineUsers } = useAuthStore();

  useEffect(() => {
    getAllContacts();
  }, [getAllContacts]);

  if (isUsersLoading) return <UsersLoadingSkeleton />;

  return (
    <>
      {allContacts.map((contact) => (
        <div
          key={contact._id}
          className="bg-cyan-500/10 p-2 rounded-lg cursor-pointer hover:bg-cyan-500/20 transition-colors"
          onClick={() => setSelectedChatPartner(contact)}
        >
          <div className="flex items-center gap-3">
            {/* <div className={`avatar ${onlineUsers.includes(contact._id) ? "online" : "offline"}`}>
              <div className="size-12 rounded-full">
                <img className="inline-block size-11 rounded-full" src={contact.profilePic || "/avatar.png"} />
              </div>
            </div>             */}

            <span className="relative inline-block">
              <img className="object-cover w-12 h-12 rounded-full" src={contact.profilePic || "/avatar.png"}  />
              <span className={`absolute top-0 right-0 w-3 h-3  border-2 border-white rounded-full ${onlineUsers.includes(contact._id) ? "bg-emerald-500": "bg-gray-500"}`}></span>
            </span>


            <h4 className="text-slate-200 font-medium">{contact.fullName}</h4>
          </div>
        </div>
      ))}

      
    </>
  );
}
export default ContactList;

