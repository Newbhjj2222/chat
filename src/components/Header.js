"use client";

import { useEffect, useState } from "react";
import styles from "./Header.module.css";

export default function Header() {
  const [username, setUsername] = useState("Guest");

  useEffect(() => {
    // Fata amakuru ya currentUser muri localStorage
    const storedUser = localStorage.getItem("currentUser");
    if (storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        setUsername(userData.username || "Guest");
      } catch (err) {
        console.error("Error parsing currentUser from localStorage:", err);
        setUsername("Guest");
      }
    } else {
      setUsername("Guest");
    }
  }, []); // empty dependency array

  return (
    <header className={styles.header}>
      <h1 className={styles.title}>Welcome, {username}</h1>
      <div className={styles.profile}>
        <span>{username}</span>
      </div>
    </header>
  );
}
