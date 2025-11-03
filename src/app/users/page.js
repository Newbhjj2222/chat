import { db } from "@/lib/firebaseAdmin"; 
import Link from "next/link";
import { redirect } from "next/navigation"; // 👈 add this
import styles from "./user.module.css";

// page function (server component)
export default async function UsersPage({ searchParams }) {
  const currentUserId = searchParams?.senderId;
  const searchQuery = searchParams?.q || "";

  // 🚨 Redirect to login if no current user
  if (!currentUserId) {
    redirect("/login"); // 👈 instead of showing error
  }

  try {
    // 1️⃣ Fetch all users
    const usersSnapshot = await db.collection("users").get();
    let usersList = usersSnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    // 2️⃣ Filter out current user and apply search
    usersList = usersList
      .filter((u) => u.id !== currentUserId)
      .filter((u) =>
        u.username?.toLowerCase().includes(searchQuery.toLowerCase())
      );

    // 3️⃣ Compute unread counts
    const unreadCounts = {};
    for (const u of usersList) {
      const chatId = [currentUserId, u.id].sort().join("_");

      const messagesSnapshot = await db
        .collection("chats")
        .doc(chatId)
        .collection("messages")
        .get();

      if (messagesSnapshot.empty) {
        unreadCounts[u.id] = 0;
        continue;
      }

      const messages = messagesSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      // unread = read === false && senderId != currentUserId
      const unreadMessages = messages.filter(
        (m) => m.read === false && m.id !== currentUserId
      );

      unreadCounts[u.id] = unreadMessages.length;
    }

    // 4️⃣ Render page
    return (
      <div className={styles.container}>
        <h1 className={styles.title}>Users</h1>

        <form method="get" className={styles.searchForm}>
          <input
            type="text"
            name="q"
            defaultValue={searchQuery}
            placeholder="Shakisha username..."
            className={styles.searchInput}
          />
          <input type="hidden" name="senderId" defaultValue={currentUserId} />
          <button type="submit" className={styles.searchButton}>
            Shakisha
          </button>
        </form>

        {usersList.length === 0 && (
          <p className={styles.noUsers}>Nta users bibonetse</p>
        )}

        <div className={styles.usersList}>
          {usersList.map((u) => (
            <div key={u.id} className={styles.userItem}>
              <strong>{u.username}</strong>
              <Link href={`/chat/${u.id}?senderId=${currentUserId}`}>
                <button className={styles.chatButton}>
                  Chat
                  {unreadCounts[u.id] > 0 && (
                    <span className={styles.unreadBadge}>
                      {unreadCounts[u.id]}
                    </span>
                  )}
                </button>
              </Link>
            </div>
          ))}
        </div>
      </div>
    );
  } catch (error) {
    console.error("🔥 Error fetching users/messages:", error);
    return <p>Error while loading users or messages. Check server logs.</p>;
  }
}
