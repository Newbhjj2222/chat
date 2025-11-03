"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { db } from "@/lib/firebase";
import { doc, deleteDoc } from "firebase/firestore";
import styles from "./PostsList.module.css";

export default function PostsList({ initialPosts, username }) {
  const [posts, setPosts] = useState(initialPosts);
  const router = useRouter();

  // 🗑 Delete post
  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this post?")) return;
    try {
      await deleteDoc(doc(db, "posts", id));
      setPosts(posts.filter((post) => post.id !== id));
      alert("Post deleted successfully ✅");
    } catch (err) {
      console.error("🔥 Error deleting post:", err);
      alert("Failed to delete post ❌");
    }
  };

  // ✏️ Redirect to create/edit page
  const handleEdit = (post) => {
    localStorage.setItem("editPost", JSON.stringify(post));
    router.push("/create?edit=" + post.id);
  };

  return (
    <div className={styles.postsContainer}>
      {posts.map((post) => (
        <div key={post.id} className={styles.postCard}>
          <h2>{post.head}</h2>
          {post.imageurl && (
            <Image
              src={post.imageurl}
              alt={post.head}
              width={500}
              height={300}
              className={styles.postImage}
            />
          )}
          <p>{post.story}</p>

          {/* 🔹 Post stats */}
          <div className={styles.postStats}>
            <span>Views: {post.views}</span>
            <span>Comments: {post.comments?.length || 0}</span>
          </div>

          {/* 🔹 Actions */}
          <div className={styles.actions}>
            <button
              onClick={() => handleEdit(post)}
              className={styles.editBtn}
            >
              ✏️ Edit
            </button>
            <button
              onClick={() => handleDelete(post.id)}
              className={styles.deleteBtn}
            >
              🗑 Delete
            </button>
          </div>

          {/* 🔹 Comments list */}
          {post.comments?.length > 0 ? (
            <div className={styles.commentsSection}>
              {post.comments.map((c) => (
                <div key={c.id} className={styles.commentItem}>
                  <strong>{c.author || "Anonymous"}:</strong> {c.text}
                </div>
              ))}
            </div>
          ) : (
            <div className={styles.commentsSection}>
              <em>No comments yet</em>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
