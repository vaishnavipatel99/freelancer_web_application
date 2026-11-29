
// import React, { useEffect, useRef, useState } from "react";
// import { Link, useLocation, useNavigate } from "react-router-dom";
// import { useQuery, useQueryClient } from "@tanstack/react-query";
// import moment from "moment";
// import request from "../../utils/request.utils";
// import socket from "../../utils/socket";
// import "./Message.scss";

// const Message = () => {
//   const location = useLocation();
//   const navigate = useNavigate();
//   const queryClient = useQueryClient();
//   const messagesEndRef = useRef(null);

//   const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");

//   const { clientId, freelancerId, orderId = null } = location.state || {};

//   const [newMessage, setNewMessage] = useState("");
//   const [socketReady, setSocketReady] = useState(false);
//   const [sending, setSending] = useState(false);

//   const conversationKey = ["messages", clientId, freelancerId, orderId];

//   const { data: messages = [], isLoading, isError } = useQuery({
//     queryKey: conversationKey,
//     enabled: !!clientId && !!freelancerId,
//     queryFn: async () => {
//       const params = { clientId, freelancerId };
//       if (orderId) params.orderId = orderId;

//       const res = await request.get("/messages", { params });
//       return res.data.data;
//     },
//   });

//   useEffect(() => {
//     if (!clientId || !freelancerId || !currentUser) {
//       navigate("/messages", { replace: true });
//       return;
//     }

//     const handleConnect = () => {
//       socket.emit(
//         "join_conversation",
//         { clientId, freelancerId, orderId },
//         (response) => {
//           if (response?.success) {
//             setSocketReady(true);
//           } else {
//             console.error("Unable to join chat:", response?.message);
//             setSocketReady(false);
//           }
//         }
//       );
//     };

//     const handleReceiveMessage = (message) => {
//       queryClient.setQueryData(conversationKey, (old = []) => {
//         if (old.some((item) => item._id === message._id)) return old;
//         return [...old, message];
//       });
//     };

//     socket.on("connect", handleConnect);
//     socket.on("receive_message", handleReceiveMessage);

//     if (!socket.connected) {
//       socket.connect();
//     } else {
//       handleConnect();
//     }

//     return () => {
//       socket.off("connect", handleConnect);
//       socket.off("receive_message", handleReceiveMessage);
//       setSocketReady(false);
//     };
//   }, [clientId, freelancerId, orderId, navigate, queryClient]);

//   useEffect(() => {
//     if (!messages.length || !clientId || !freelancerId) return;

//     messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });

//     request.put("/messages/read", {
//       clientId,
//       freelancerId,
//       orderId,
//     }).then(() => {
//       queryClient.invalidateQueries({ queryKey: ["conversations"] });
//     }).catch((error) => {
//       console.error("Unable to mark messages as read:", error);
//     });
//   }, [messages, clientId, freelancerId, orderId, queryClient]);

//   const handleSubmit = async (e) => {
//     e.preventDefault();

//     const trimmedMessage = newMessage.trim();
//     if (!trimmedMessage || sending) return;

//     try {
//       setSending(true);

//       const res = await request.post("/messages", {
//         clientId,
//         freelancerId,
//         orderId,
//         message: trimmedMessage,
//       });

//       queryClient.setQueryData(conversationKey, (old = []) => {
//         if (old.some((item) => item._id === res.data.data._id)) return old;
//         return [...old, res.data.data];
//       });

//       setNewMessage("");
//       queryClient.invalidateQueries({ queryKey: ["conversations"] });
//     } catch (error) {
//       console.error("Message sending failed:", error);
//       alert(error.response?.data?.message || "Unable to send message");
//     } finally {
//       setSending(false);
//     }
//   };

//   if (!clientId || !freelancerId) return null;
//   if (isLoading) return <div>Loading messages...</div>;
//   if (isError) return <div>Unable to load messages.</div>;

//   // const contact =
//   //   currentUser.role === "Client"
//   //     ? messages[0]?.freelancerId
//   //     : messages[0]?.clientId;

//   const contact =
//       (currentUser.role === "Client"
//         ? messages[0]?.freelancerId
//         : messages[0]?.clientId) || location.state?.contact;

//   const contactName = contact?.name || "Conversation";
//   const contactImage = contact?.profileImage || "/img/noavatar.png";

//   return (
//     <div className="message">
//       <div className="container">
//         <div className="breadcrumbs">
//           <Link to="/messages" className="link">MESSAGES</Link>
//           {" > "}
//           {contactName}
//           {orderId ? " > Order Chat" : " > General Chat"}
//         </div>

//         <div className="chat-header">
//           <img src={contactImage} alt={contactName} />
//           <div>
//             <h3>{contactName}</h3>
//             <span>
//               {socketReady ? "Connected" : "Connecting..."}
//             </span>
//           </div>
//         </div>

//         <div className="messages">
//           {messages.length > 0 ? (
//             messages.map((msg) => {
//               const isOwner = msg.senderType === currentUser.role.toUpperCase();

//               const sender =
//                 msg.senderType === "CLIENT"
//                   ? msg.clientId
//                   : msg.freelancerId;

//               return (
//                 <div
//                   key={msg._id}
//                   className={`item ${isOwner ? "owner" : ""}`}
//                 >
//                   <img
//                     src={sender?.profileImage || "/img/noavatar.png"}
//                     alt=""
//                   />

//                   <div className="message-content">
//                     <p>{msg.message || "Attachment"}</p>
//                     <span>{moment(msg.createdAt).format("h:mm A")}</span>
//                   </div>
//                 </div>
//               );
//             })
//           ) : (
//             <div className="empty-chat">
//               No messages yet. Start the conversation!
//             </div>
//           )}

//           <div ref={messagesEndRef} />
//         </div>

//         <hr />

//         <form className="write" onSubmit={handleSubmit}>
//           <textarea
//             placeholder="Write a message..."
//             value={newMessage}
//             onChange={(e) => setNewMessage(e.target.value)}
//           />

//           <button type="submit" disabled={!newMessage.trim() || sending}>
//             {sending ? "Sending..." : "Send"}
//           </button>
//         </form>
//       </div>
//     </div>
//   );
// };

// export default Message;



import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import moment from "moment";
import {
  FiArrowLeft,
  FiMessageCircle,
  FiSend,
  FiMoreVertical,
  FiCheck,
} from "react-icons/fi";

import request from "../../utils/request.utils";
import socket from "../../utils/socket";
import "./Message.scss";

const Message = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  const currentUser = JSON.parse(
    localStorage.getItem("currentUser") || "null"
  );

  const { clientId, freelancerId, orderId = null } = location.state || {};

  const [newMessage, setNewMessage] = useState("");
  const [socketReady, setSocketReady] = useState(false);
  const [sending, setSending] = useState(false);

  const conversationKey = ["messages", clientId, freelancerId, orderId];

  const { data: messages = [], isLoading, isError } = useQuery({
    queryKey: conversationKey,
    enabled: !!clientId && !!freelancerId,
    queryFn: async () => {
      const params = { clientId, freelancerId };
      if (orderId) params.orderId = orderId;

      const res = await request.get("/messages", { params });
      return res.data.data;
    },
  });

  useEffect(() => {
    if (!clientId || !freelancerId || !currentUser) {
      navigate("/messages", { replace: true });
      return;
    }

    const handleConnect = () => {
      socket.emit(
        "join_conversation",
        { clientId, freelancerId, orderId },
        (response) => {
          setSocketReady(!!response?.success);
          if (!response?.success) {
            console.error("Unable to join chat:", response?.message);
          }
        }
      );
    };

    const handleReceiveMessage = (message) => {
      queryClient.setQueryData(conversationKey, (old = []) => {
        if (old.some((item) => item._id === message._id)) return old;
        return [...old, message];
      });
    };

    socket.on("connect", handleConnect);
    socket.on("receive_message", handleReceiveMessage);

    if (!socket.connected) {
      socket.connect();
    } else {
      handleConnect();
    }

    return () => {
      socket.off("connect", handleConnect);
      socket.off("receive_message", handleReceiveMessage);
      setSocketReady(false);
    };
  }, [clientId, freelancerId, orderId, navigate, queryClient]);

  useEffect(() => {
    if (!messages.length || !clientId || !freelancerId) return;

    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });

    request
      .put("/messages/read", { clientId, freelancerId, orderId })
      .then(() => {
        queryClient.invalidateQueries({ queryKey: ["conversations"] });
      })
      .catch((error) => {
        console.error("Unable to mark messages as read:", error);
      });
  }, [messages, clientId, freelancerId, orderId, queryClient]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const trimmedMessage = newMessage.trim();
    if (!trimmedMessage || sending) return;

    try {
      setSending(true);

      const res = await request.post("/messages", {
        clientId,
        freelancerId,
        orderId,
        message: trimmedMessage,
      });

      queryClient.setQueryData(conversationKey, (old = []) => {
        if (old.some((item) => item._id === res.data.data._id)) return old;
        return [...old, res.data.data];
      });

      setNewMessage("");
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
      textareaRef.current?.focus();
    } catch (error) {
      console.error("Message sending failed:", error);
      alert(error.response?.data?.message || "Unable to send message");
    } finally {
      setSending(false);
    }
  };

  if (!clientId || !freelancerId) return null;

  if (isLoading) {
    return (
      <div className="chat-state">
        <div className="chat-loader" />
        <p>Loading conversation...</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="chat-state">
        <FiMessageCircle />
        <h3>Unable to load messages</h3>
        <p>Please refresh the page and try again.</p>
        <button onClick={() => queryClient.invalidateQueries({ queryKey: conversationKey })}>
          Try Again
        </button>
      </div>
    );
  }

  const contact =
    (currentUser.role === "Client"
      ? messages[0]?.freelancerId
      : messages[0]?.clientId) || location.state?.contact;

  const contactName = contact?.name || "Conversation";
  const contactImage = contact?.profileImage || "/img/noavatar.png";

  return (
    <div className="message-page">
      <div className="chat-container">

        {/* Breadcrumb */}
        <div className="chat-breadcrumb">
          <Link to="/messages">
            <FiArrowLeft />
            <span>Back to Messages</span>
          </Link>
          <span className="breadcrumb-divider">/</span>
          <span className="breadcrumb-current">{contactName}</span>
        </div>

        {/* Chat Card */}
        <div className="chat-card">

          {/* Header */}
          <div className="chat-header">
            <div className="chat-user-info">
              <img
                src={contactImage}
                alt={contactName}
                onError={(e) => {
                  e.currentTarget.src = "/img/noavatar.png";
                }}
              />

              <div className="chat-user-details">
                <h2>{contactName}</h2>
                <span className={`connection-status ${socketReady ? "online" : ""}`}>
                  <span className="status-dot" />
                  {socketReady ? "Connected" : "Connecting..."}
                </span>
              </div>
            </div>

            <div className="chat-header-right">
              <span className="chat-type">
                <FiMessageCircle />
                {orderId ? "Order Chat" : "General Chat"}
              </span>
              <button
                type="button"
                className="chat-menu-btn"
                title="Conversation options"
                onClick={() => navigate("/messages")}
              >
                <FiMoreVertical />
              </button>
            </div>
          </div>

          {/* Order Chat Information */}
          {orderId && (
            <div className="order-chat-banner">
              <FiMessageCircle />
              <div>
                <strong>Order Conversation</strong>
                <p>Discuss order updates, requirements and delivery details here.</p>
              </div>
            </div>
          )}

          {/* Messages */}
          <div className="messages-area">
            {messages.length > 0 ? (
              messages.map((msg, index) => {
                const isOwner =
                  msg.senderType === currentUser.role.toUpperCase();

                const sender =
                  msg.senderType === "CLIENT"
                    ? msg.clientId
                    : msg.freelancerId;

                const previousMessage = messages[index - 1];

                const showDate =
                  !previousMessage ||
                  !moment(msg.createdAt).isSame(
                    previousMessage.createdAt,
                    "day"
                  );

                return (
                  <React.Fragment key={msg._id}>
                    {showDate && (
                      <div className="message-date">
                        <span>
                          {moment(msg.createdAt).calendar(null, {
                            sameDay: "[Today]",
                            lastDay: "[Yesterday]",
                            lastWeek: "MMM D, YYYY",
                            sameElse: "MMM D, YYYY",
                          })}
                        </span>
                      </div>
                    )}

                    <div className={`message-row ${isOwner ? "own-message" : ""}`}>
                      {!isOwner && (
                        <img
                          className="message-avatar"
                          src={sender?.profileImage || "/img/noavatar.png"}
                          alt=""
                          onError={(e) => {
                            e.currentTarget.src = "/img/noavatar.png";
                          }}
                        />
                      )}

                      <div className="message-bubble-wrapper">
                        <div className="message-bubble">
                          <p>{msg.message || "Attachment"}</p>
                        </div>

                        <div className="message-meta">
                          <span>{moment(msg.createdAt).format("h:mm A")}</span>
                          {isOwner && <FiCheck className="message-check" />}
                        </div>
                      </div>
                    </div>
                  </React.Fragment>
                );
              })
            ) : (
              <div className="empty-chat">
                <div className="empty-chat-icon">
                  <FiMessageCircle />
                </div>
                <h3>Start a conversation</h3>
                <p>
                  Say hello and discuss your project requirements, updates or ideas.
                </p>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Message Input */}
          <form className="message-composer" onSubmit={handleSubmit}>
            <div className="composer-input-wrapper">
              <textarea
                ref={textareaRef}
                placeholder="Write your message here..."
                value={newMessage}
                rows={1}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit(e);
                  }
                }}
              />
              <span className="composer-hint">
                Press Enter to send · Shift + Enter for new line
              </span>
            </div>

            <button
              type="submit"
              className="send-message-btn"
              disabled={!newMessage.trim() || sending}
            >
              {sending ? (
                <span className="sending-text">Sending...</span>
              ) : (
                <>
                  <span>Send</span>
                  <FiSend />
                </>
              )}
            </button>
          </form>

        </div>
      </div>
    </div>
  );
};

export default Message;
