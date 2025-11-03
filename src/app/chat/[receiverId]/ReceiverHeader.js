"use client"; // client component kuko tuzajya dukurikirana status

import { useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebaseClient";
import styles from "./chat.module.css";

export default function ReceiverHeader({ receiverId, defaultUsername }) {
  const [username, setUsername] = useState(defaultUsername);
  const [isOnline, setIsOnline] = useState(false);

  useEffect(() => {
    const userRef = doc(db, "users", receiverId);
    const unsubscribe = onSnapshot(userRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setUsername(data.username || receiverId);
        setIsOnline(data.isOnline || false); // turebe niba hari field isOnline muri Firestore
      }
    });

    return () => unsubscribe();
  }, [receiverId]);

  return (
    <h1 className={styles.receiverHeader}>
      {username}{" "}
      <span
        className={isOnline ? styles.onlineStatus : styles.offlineStatus}
      >
        {isOnline ? "Online" : "Offline"}
      </span>
    </h1>
  );
}
