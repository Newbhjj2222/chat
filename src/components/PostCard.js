"use client";

import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import {
  collection,
  getDocs,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";
import styles from "./PostCard.module.css";
import Link from "next/link";

export default function PostCard({ post }) {
  const [comments, setComments] = useState([]);
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState("");

  const loadComments = async () => {
    try {
      const commentsRef = collection(db, "posts", post.id, "comments");
      const snapshot = await getDocs(commentsRef);
      setComments(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
    } catch (error) {
      console.error("Error loading comments:", error);
    }
  };

  const toggleComments = async () => {
    setShowComments(!showComments);
    if (!showComments) await loadComments();
  };

  const handleReply = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      const commentsRef = collection(db, "posts", post.id, "comments");
      await addDoc(commentsRef, {
        text: newComment,
        createdAt: serverTimestamp(),
      });
      setNewComment("");
      await loadComments();
    } catch (error) {
      console.error("Error adding comment:", error);
    }
  };

  return (
    <div className={styles.card}>
      {post.imageUrl && (
        <img src={post.imageUrl} alt={post.head} className={styles.postImage} />
      )}
      <h3>{post.head}</h3>
      <p className={styles.story}>{post.story}</p>

      {post.categories && post.categories.length > 0 && (
        <div className={styles.categories}>
          {post.categories.map((cat, idx) => (
            <span key={idx} className={styles.category}>
              {cat}
            </span>
          ))}
        </div>
      )}

      <p>
        Views: {post.views || 0} | Comments: {comments.length}
      </p>

      <div className={styles.actions}>
        <Link href={`/post/${post.id}`}>
          <button>Read More</button>
        </Link>
        <button onClick={toggleComments}>
          {showComments ? "Hide Comments" : `Comments (${comments.length})`}
        </button>
      </div>

      {showComments && (
        <div className={styles.commentsSection}>
          {comments.map((c) => (
            <div key={c.id} className={styles.comment}>
              {c.text}
            </div>
          ))}

          <form onSubmit={handleReply}>
            <input
              type="text"
              placeholder="Andika comment..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              className={styles.commentInput}
            />
            <button type="submit" className={styles.submitButton}>
              Reply
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
