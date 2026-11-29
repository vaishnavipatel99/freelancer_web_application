
// import React from "react";
// import { Link } from "react-router-dom";
// import { useQuery } from "@tanstack/react-query";
// import moment from "moment";
// import request from "../../utils/request.utils";
// import "./Messages.scss";

// const Messages = () => {
//   const currentUser = JSON.parse(localStorage.getItem("currentUser"));

//   const { data, isLoading, isError } = useQuery({
//     queryKey: ["conversations"],
//     queryFn: () =>
//       request.get("/messages/conversations").then((res) => res.data.data),
//   });

//   if (isLoading) return <div>Loading conversations...</div>;
//   if (isError) return <div>Unable to load conversations.</div>;

//   return (
//     <div className="messages">
//       <div className="container">
//         <div className="title">
//           <h1>Messages</h1>
//         </div>

//         {data && data.length > 0 ? (
//           <table>
//             <thead>
//               <tr>
//                 <th>Contact</th>
//                 <th>Last Message</th>
//                 <th>Type</th>
//                 <th>Date</th>
//                 <th>Unread</th>
//                 <th>Action</th>
//               </tr>
//             </thead>

//             <tbody>
//               {data.map((conversation) => {
//                 const contact =
//                   currentUser.role === "Client"
//                     ? conversation.freelancer
//                     : conversation.client;

//                 const chatId = conversation.orderId
//                   ? `${conversation.client._id}_${conversation.freelancer._id}_${conversation.orderId}`
//                   : `${conversation.client._id}_${conversation.freelancer._id}`;

//                 return (
//                   <tr key={chatId}>
//                     <td>
//                       <img
//                         src={contact.profileImage || "/img/noavatar.png"}
//                         alt=""
//                         width="35"
//                         height="35"
//                       />
//                       {contact.name}
//                     </td>

//                     <td>
//                       {conversation.lastMessage.message || "Attachment"}
//                     </td>

//                     <td>
//                       {conversation.orderId ? "Order Chat" : "General Chat"}
//                     </td>

//                     <td>{moment(conversation.updatedAt).fromNow()}</td>

//                     <td>{conversation.unreadCount}</td>

//                     <td>
//                       <Link
//                         to="/message"
//                         state={{
//                           clientId: conversation.client._id,
//                           freelancerId: conversation.freelancer._id,
//                           orderId: conversation.orderId,
//                         }}
//                       >
//                         Open Chat
//                       </Link>
//                     </td>
//                   </tr>
//                 );
//               })}
//             </tbody>
//           </table>
//         ) : (
//           <div className="no-msg">
//             <h3>No conversations yet</h3>
//             <p>When you start chatting with a freelancer or client, your conversations will appear here.</p>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default Messages;


import React from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import moment from "moment";
import {
  FiMessageCircle,
  FiSearch,
  FiArrowRight,
  FiBriefcase,
  FiUsers,
  FiInbox,
  FiClock,
} from "react-icons/fi";

import request from "../../utils/request.utils";
import "./Messages.scss";

const Messages = () => {
  const currentUser = JSON.parse(
    localStorage.getItem("currentUser") || "null"
  );

  const { data = [], isLoading, isError } = useQuery({
    queryKey: ["conversations"],
    queryFn: () =>
      request.get("/messages/conversations").then((res) => res.data.data),
  });

  if (isLoading) {
    return (
      <div className="conversations-state">
        <div className="conversations-loader" />
        <p>Loading conversations...</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="conversations-state">
        <FiMessageCircle />
        <h3>Unable to load conversations</h3>
        <p>Please try again later.</p>
      </div>
    );
  }

  return (
    <div className="messages-page">
      <div className="messages-container">

        {/* Page Header */}
        <div className="messages-heading">
          <div className="heading-content">
            <div className="heading-icon">
              <FiMessageCircle />
            </div>

            <div>
              <h1>Messages</h1>
              <p>Manage your conversations with clients and freelancers.</p>
            </div>
          </div>

          <div className="conversation-count">
            <FiMessageCircle />
            <span>
              {data.length} {data.length === 1 ? "Conversation" : "Conversations"}
            </span>
          </div>
        </div>

        {/* Conversation Section */}
        <div className="conversation-section">
          <div className="section-header">
            <div>
              <h2>All Conversations</h2>
              <p>Your recent chats appear here.</p>
            </div>
          </div>

          {data.length > 0 ? (
            <div className="conversation-list">
              {data.map((conversation) => {
                const contact =
                  currentUser?.role === "Client"
                    ? conversation.freelancer
                    : conversation.client;

                const client = conversation.client;
                const freelancer = conversation.freelancer;

                const chatId = conversation.orderId
                  ? `${client._id}_${freelancer._id}_${conversation.orderId}`
                  : `${client._id}_${freelancer._id}`;

                const unreadCount = Number(conversation.unreadCount) || 0;
                const lastMessage =
                  conversation.lastMessage?.message || "Attachment";

                return (
                  <div className="conversation-card" key={chatId}>

                    {/* Contact */}
                    <div className="conversation-user">
                      <div className="conversation-avatar">
                        <img
                          src={contact?.profileImage || "/img/noavatar.png"}
                          alt={contact?.name || "User"}
                          onError={(e) => {
                            e.currentTarget.src = "/img/noavatar.png";
                          }}
                        />
                      </div>

                      <div className="contact-details">
                        <h3>{contact?.name || "Unknown User"}</h3>

                        <span className="contact-role">
                          {currentUser?.role === "Client"
                            ? "Freelancer"
                            : "Client"}
                        </span>
                      </div>
                    </div>

                    {/* Last Message */}
                    <div className="conversation-preview">
                      <span className="preview-label">Last Message</span>
                      <p title={lastMessage}>{lastMessage}</p>
                    </div>

                    {/* Chat Information */}
                    <div className="conversation-info">
                      <span className={`chat-type ${conversation.orderId ? "order" : "general"}`}>
                        {conversation.orderId ? (
                          <>
                            <FiBriefcase />
                            Order Chat
                          </>
                        ) : (
                          <>
                            <FiUsers />
                            General Chat
                          </>
                        )}
                      </span>

                      <span className="conversation-time">
                        <FiClock />
                        {moment(conversation.updatedAt).fromNow()}
                      </span>
                    </div>

                    {/* Action */}
                    <div className="conversation-action">
                      {unreadCount > 0 && (
                        <span className="unread-badge">
                          {unreadCount > 99 ? "99+" : unreadCount}
                          <span className="sr-only"> unread messages</span>
                        </span>
                      )}

                      <Link
                        to="/message"
                        state={{
                          clientId: client._id,
                          freelancerId: freelancer._id,
                          orderId: conversation.orderId,
                          contact,
                        }}
                        className="open-chat-btn"
                      >
                        <span>Open Chat</span>
                        <FiArrowRight />
                      </Link>
                    </div>

                  </div>
                );
              })}
            </div>
          ) : (
            <div className="no-conversations">
              <div className="empty-icon">
                <FiInbox />
              </div>

              <h3>No conversations yet</h3>
              <p>
                Your conversations will appear here when you start chatting
                with a client or freelancer.
              </p>
            </div>
          )}
        </div>

        {/* Bottom Information */}
        {data.length > 0 && (
          <div className="messages-footer">
            <FiMessageCircle />
            <span>
              Keep your project communication organized in one place.
            </span>
          </div>
        )}

      </div>
    </div>
  );
};

export default Messages;



// import React from "react";
// import { Link } from "react-router-dom";
// import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
// import moment from "moment";

// import "./Messages.scss";
// import request from "../../utils/request.utils";

// const Messages = () => {
//   const queryClient = useQueryClient();
//   const mutation = useMutation({
//     mutationFn: ({ id }) => request.patch(`/conversation/${id}`),
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: ["conversations"] });
//     },
//   });
//   const { data, isLoading, isError } = useQuery({
//     queryKey: ["conversations"],
//     queryFn: () => request.get("/conversation").then((res) => res.data.data),
//   });
//   const currentUser = JSON.parse(localStorage.getItem("currentUser"));

//   if (isLoading) return <div>Loading...</div>;
//   if (isError) return <div>Error</div>;

//   const handleRead = (id) => {
//     mutation.mutate({ id });
//   };

//   const msg =
//     "Lorem ipsum dolor sit amet consectetur adipisicing elit. Necessitatibus, sapiente.";
//   return (
//     <div className="messages">
//       <div className="container">
//         <div className="title">
//           <h1>Orders</h1>
//         </div>
//         <table>
//           <tbody>
//             <tr>
//               <th>{currentUser.isSeller ? "Buyer" : "Seller"}</th>
//               <th>Last Message</th>
//               <th>Date</th>
//               <th>Action</th>
//             </tr>
//             {!isLoading && data.length > 0 ? (
//               data.map((conversation) => (
//                 <tr
//                   className={
//                     (currentUser.isSeller && !conversation.readBySeller) ||
//                     (!currentUser.isSeller && !conversation.readByBuyer)
//                       ? `active`
//                       : ``
//                   }
//                   key={conversation.id}
//                 >
//                   <td>
//                     {currentUser.isSeller
//                       ? conversation.buyerId.username
//                       : conversation.sellerId.username}
//                   </td>

//                   <td>
//                     <Link to={`/message/${conversation.id}`} className="link">
//                       {conversation.lastMessage.substring(0, 100)}...
//                     </Link>
//                   </td>
//                   <td>{moment(conversation.updatedAt).fromNow()}</td>
//                   <td>
//                     {(currentUser.isSeller && !conversation.readBySeller) ||
//                     (!currentUser.isSeller && !conversation.readByBuyer) ? (
//                       <button onClick={() => handleRead(conversation.id)}>
//                         Mark as read
//                       </button>
//                     ) : (
//                       <Link to={`/message/${conversation.id}`} className="link">
//                         <button>View</button>
//                       </Link>
//                     )}
//                   </td>
//                 </tr>
//               ))
//             ) : (
//               <div className="no-msg">No messages</div>
//             )}
//           </tbody>
//         </table>
//       </div>
//     </div>
//   );
// };

// export default Messages;
