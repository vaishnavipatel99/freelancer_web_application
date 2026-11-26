
import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import moment from "moment";
import request from "../../utils/request.utils";
import socket from "../../utils/socket";
import "./Message.scss";

const Message = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const messagesEndRef = useRef(null);

  const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");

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
          if (response?.success) {
            setSocketReady(true);
          } else {
            console.error("Unable to join chat:", response?.message);
            setSocketReady(false);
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

    request.put("/messages/read", {
      clientId,
      freelancerId,
      orderId,
    }).then(() => {
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    }).catch((error) => {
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
    } catch (error) {
      console.error("Message sending failed:", error);
      alert(error.response?.data?.message || "Unable to send message");
    } finally {
      setSending(false);
    }
  };

  if (!clientId || !freelancerId) return null;
  if (isLoading) return <div>Loading messages...</div>;
  if (isError) return <div>Unable to load messages.</div>;

  // const contact =
  //   currentUser.role === "Client"
  //     ? messages[0]?.freelancerId
  //     : messages[0]?.clientId;

  const contact =
      (currentUser.role === "Client"
        ? messages[0]?.freelancerId
        : messages[0]?.clientId) || location.state?.contact;

  const contactName = contact?.name || "Conversation";
  const contactImage = contact?.profileImage || "/img/noavatar.png";

  return (
    <div className="message">
      <div className="container">
        <div className="breadcrumbs">
          <Link to="/messages" className="link">MESSAGES</Link>
          {" > "}
          {contactName}
          {orderId ? " > Order Chat" : " > General Chat"}
        </div>

        <div className="chat-header">
          <img src={contactImage} alt={contactName} />
          <div>
            <h3>{contactName}</h3>
            <span>
              {socketReady ? "Connected" : "Connecting..."}
            </span>
          </div>
        </div>

        <div className="messages">
          {messages.length > 0 ? (
            messages.map((msg) => {
              const isOwner = msg.senderType === currentUser.role.toUpperCase();

              const sender =
                msg.senderType === "CLIENT"
                  ? msg.clientId
                  : msg.freelancerId;

              return (
                <div
                  key={msg._id}
                  className={`item ${isOwner ? "owner" : ""}`}
                >
                  <img
                    src={sender?.profileImage || "/img/noavatar.png"}
                    alt=""
                  />

                  <div className="message-content">
                    <p>{msg.message || "Attachment"}</p>
                    <span>{moment(msg.createdAt).format("h:mm A")}</span>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="empty-chat">
              No messages yet. Start the conversation!
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        <hr />

        <form className="write" onSubmit={handleSubmit}>
          <textarea
            placeholder="Write a message..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
          />

          <button type="submit" disabled={!newMessage.trim() || sending}>
            {sending ? "Sending..." : "Send"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Message;




// import React from "react";
// import { Link, useParams } from "react-router-dom";
// import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
// import request from "../../utils/request.utils";
// import "./Message.scss";

// const Message = () => {
//   const queryClient = useQueryClient();
//   const { id } = useParams();
//   const mutation = useMutation({
//     mutationFn: (data) =>
//       request
//         .post(`/conversation/${data.convesationId}/messages`, data)
//         .then((res) => res.data.data),
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: ["messages"] });
//     },
//   });

//   const { data, isLoading, isError } = useQuery({
//     queryKey: ["messages"],
//     queryFn: () =>
//       request.get(`/conversation/${id}/messages`).then((res) => res.data.data),
//   });
//   const currentUser = JSON.parse(localStorage.getItem("currentUser"));

//   const handleSubmit = (e) => {
//     e.preventDefault();
//     const desc = e.target[0].value;
//     mutation.mutate({ desc, conversationId: id });
//     e.target[0].value = "";
//   };

//   if (isLoading) return <div style={{ textAlign: "center" }}>Loading...</div>;
//   if (isError) return <div style={{ textAlign: "center" }}>Error</div>;

//   return (
//     <div className="message">
//       <div className="container">
//         <span className="breadcrumbs">
//           <Link to="/messages" className="link">
//             MESSAGES
//           </Link>
//           &gt; {id}
//         </span>
//         <div className="messages">
//           {data && data.length > 0 ? (
//             data.map((msg) => (
//               <div
//                 key={msg._id}
//                 className={`item ${
//                   msg.senderId._id == currentUser._id ? "owner" : ""
//                 }`}
//               >
//                 <img
//                   src={
//                     msg.senderId._id == currentUser._id
//                       ? currentUser.img || "/img/noavatar.png"
//                       : msg.senderId.img || "/img/noavatar.png"
//                   }
//                   alt=""
//                 />
//                 <p>{msg.desc}</p>
//               </div>
//             ))
//           ) : (
//             <div style={{ textAlign: "center" }}>No messages</div>
//           )}
//         </div>
//         <hr />
//         <form className="write" onSubmit={handleSubmit}>
//           <textarea
//             name=""
//             placeholder="write a message..."
//             id=""
//             cols="30"
//             rows="10"
//           ></textarea>
//           <button type="submit">Send</button>
//         </form>
//       </div>
//     </div>
//   );
// };

// export default Message;
