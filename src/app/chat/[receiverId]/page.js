import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebaseClient";
import MessagesList from "./MessagesList";
import ChatInput from "./ChatInput";
import ReceiverHeader from "./ReceiverHeader";
import OnlineStatusUpdater from "./OnlineStatusUpdater";
import styles from "./chat.module.css";

export default async function ChatPage({ params, searchParams }) {
  const receiverId = params.receiverId;
  const senderId = searchParams?.senderId;

  if (!senderId) {
    return (
      <div className={styles.errorBox}>
        <p className={styles.errorText}>
          ⚠️ Error: senderId missing — jya kuri URL ifite <br />
          <code>?senderId=yourUserId</code>
        </p>
      </div>
    );
  }

  // Shaka username default
  let receiverUsername = receiverId;
  try {
    const userDoc = await getDoc(doc(db, "users", receiverId));
    if (userDoc.exists()) {
      receiverUsername = userDoc.data().username || receiverId;
    }
  } catch (error) {
    console.error("Error fetching receiver username:", error);
  }

  const chatId = [senderId, receiverId].sort().join("_");

  return (
    <div className={styles.chatPage}>
      {/* 🔹 Automatic online status for sender */}
      <OnlineStatusUpdater userId={senderId} />

      <header className={styles.chatHeader}>
        <ReceiverHeader
          receiverId={receiverId}
          defaultUsername={receiverUsername}
        />
      </header>

      <main className={styles.chatContainer}>
        <MessagesList
          chatId={chatId}
          currentUserId={senderId}
          receiverId={receiverId}
        />
      </main>

      <footer className={styles.chatFooter}>
        <ChatInput chatId={chatId} senderId={senderId} />
      </footer>
    </div>
  );
}
