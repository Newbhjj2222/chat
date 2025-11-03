"use client";

import { useEffect, useState, useRef } from "react";
import { collection, query, orderBy, onSnapshot, doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebaseClient";
import { FaHeart, FaThumbsUp, FaReply } from "react-icons/fa";
import { FiMoreVertical } from "react-icons/fi";
import styles from "./chat.module.css";

export default function MessagesList({ chatId, currentUserId, receiverId, typingStatus }) {
  const [messages, setMessages] = useState([]);
  const [menuOpen, setMenuOpen] = useState(null); // message id if menu irimo open
  const scrollRef = useRef(null);

  // 🔹 Fetch messages
  useEffect(() => {
    if (!chatId) return;
    const messagesCol = collection(db, "chats", chatId, "messages");
    const q = query(messagesCol, orderBy("createdAt", "asc"));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setMessages(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
    });

    return () => unsubscribe();
  }, [chatId]);

  // 🔹 Auto scroll
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // 🔹 Handle reaction
  const handleReaction = async (messageId, emoji) => {
    const msg = messages.find((m) => m.id === messageId);
    const messageRef = doc(db, "chats", chatId, "messages", messageId);
    await updateDoc(messageRef, { reactions: [...(msg.reactions || []), emoji] });
    setMenuOpen(null);
  };

  // 🔹 Mark as read
  useEffect(() => {
    messages.forEach((m) => {
      if (m.senderId !== currentUserId && !m.read) {
        const msgRef = doc(db, "chats", chatId, "messages", m.id);
        updateDoc(msgRef, { read: true, readAt: new Date() });
      }
    });
  }, [messages]);

  return (
    <div ref={scrollRef} className={styles.messagesList}>
      {messages.length === 0 && <p className={styles.noMessages}>Nta message zibonetse</p>}

      {typingStatus?.[receiverId] && (
        <p className={styles.typingIndicator}>{receiverId} ari kwandika...</p>
      )}

      {messages.map((m) => (
        <div
          key={m.id}
          className={`${styles.message} ${m.senderId === currentUserId ? styles.you : styles.other}`}
        >
          {/* Reply preview */}
          {m.replyTo && (
            <div className={styles.replyPreview}>
              <FaReply className={styles.replyIcon} /> {m.replyTo.text}
            </div>
          )}

          {/* Message text */}
          {m.text && <p className={styles.messageText}>{m.text}</p>}

          {/* Image preview */}
          {m.imageUrl && (
            <img src={m.imageUrl} alt="image preview" className={styles.messageImage} />
          )}

          {/* 3 dots menu */}
          <div className={styles.menuWrapper}>
            <FiMoreVertical
              className={styles.menuIcon}
              onClick={() => setMenuOpen(menuOpen === m.id ? null : m.id)}
            />
            {menuOpen === m.id && (
              <div className={styles.menuDropdown}>
                <button onClick={() => handleReaction(m.id, "❤️")}>
                  <FaHeart /> Love
                </button>
                <button onClick={() => handleReaction(m.id, "👍")}>
                  <FaThumbsUp /> Like
                </button>
                <button>
                  <FaReply /> Reply
                </button>
              </div>
            )}
          </div>

          {/* Reactions display */}
          {(m.reactions || []).length > 0 && (
            <div className={styles.reactions}>
              {m.reactions.map((r, idx) => (
                <span key={idx} className={styles.reaction}>{r}</span>
              ))}
            </div>
          )}

          {/* Read/unread */}
          {m.senderId === currentUserId && (
            <div className={styles.readStatus}>
              {m.read ? "✔✔" : "✔"} {/* single check unread, double check read */}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
