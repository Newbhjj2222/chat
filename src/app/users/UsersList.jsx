"use client";

import { useEffect, useState } from "react";
import { db } from "@/lib/firebaseClient"; // modular SDK
import { collection, getDocs } from "firebase/firestore";
import Link from "next/link";
import { useRouter } from "next/navigation";
import styles from "./user.module.css";

export default function UsersList() {
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();

  // 🔹 Fata currentUser muri localStorage
  useEffect(() => {
    const userStr = localStorage.getItem("currentUser");
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        setCurrentUser(user);
      } catch {
        router.push("/login");
      }
    } else {
      router.push("/login");
    }
  }, [router]);

  // 🔹 Fata users (client-side)
  useEffect(() => {
    if (!currentUser) return;

    const fetchUsers = async () => {
      try {
        const usersCol = collection(db, "users"); // Modular SDK
        const snapshot = await getDocs(usersCol);
        let list = snapshot.docs
          .map((doc) => ({ id: doc.id, ...doc.data() }))
          .filter((u) => u.id !== currentUser.uid);

        if (searchQuery) {
          list = list.filter((u) =>
            u.username?.toLowerCase().includes(searchQuery.toLowerCase())
          );
        }

        setUsers(list);
      } catch (err) {
        console.error("Error fetching users:", err);
      }
    };

    fetchUsers();
  }, [currentUser, searchQuery]);

  if (!currentUser) return null;

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Users</h1>

      <input
        type="text"
        placeholder="Shakisha username..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        className={styles.searchInput}
      />

      <div className={styles.usersList}>
        {users.length === 0 && <p>Nta users bibonetse</p>}
        {users.map((u) => (
          <div key={u.id} className={styles.userItem}>
            <strong>{u.username}</strong>
            <Link href={`/chat/${u.id}`}>
              <button className={styles.chatButton}>Chat</button>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
