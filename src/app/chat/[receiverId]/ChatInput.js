"use client";

import { useState, useRef, useEffect } from "react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebaseClient";
import { FiSend, FiImage, FiX } from "react-icons/fi";
import styles from "./chat.module.css";

export default function ChatInput({ chatId, senderId, replyTo, setReplyTo }) {
  const [text, setText] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const textareaRef = useRef(null);

  // Auto resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = textareaRef.current.scrollHeight + "px";
    }
  }, [text]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);

    const reader = new FileReader();
    reader.onload = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSend = async () => {
    if (!text.trim() && !imageFile) return;
    setUploading(true);

    await addDoc(collection(db, "chats", chatId, "messages"), {
      text: text || "",
      senderId,
      imageUrl: imagePreview || null,
      replyTo: replyTo ? { id: replyTo.id, text: replyTo.text } : null,
      createdAt: serverTimestamp(),
      read: false,
    });

    setText("");
    setImageFile(null);
    setImagePreview(null);
    setUploading(false);
    if (setReplyTo) setReplyTo(null);
  };

  return (
    <div className={styles.chatInputContainer}>
      {replyTo && (
        <div className={styles.replyPreviewInput}>
          <span>Replying: {replyTo.text}</span>
          <FiX className={styles.replyCancelIcon} onClick={() => setReplyTo(null)} />
        </div>
      )}

      {imagePreview && (
        <div className={styles.imagePreviewContainer}>
          <img src={imagePreview} alt="preview" className={styles.imagePreview} />
          <button
            onClick={() => { setImageFile(null); setImagePreview(null); }}
            className={styles.removeImageBtn}
          >
            <FiX />
          </button>
        </div>
      )}

      <div className={styles.inputRow}>
        <textarea
          ref={textareaRef}
          placeholder="Andika message..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          className={styles.textareaField}
          rows={1}
        />

        <label className={styles.imageUploadLabel}>
          <FiImage className={styles.imageIcon} />
          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className={styles.fileInput}
          />
        </label>

        <button
          onClick={handleSend}
          disabled={uploading}
          className={styles.sendButton}
        >
          <FiSend />
        </button>
      </div>
    </div>
  );
}
