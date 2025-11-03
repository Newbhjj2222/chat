"use client";

import { useEffect } from "react";
import { doc, setDoc, onDisconnect } from "firebase/firestore";
import { db } from "@/lib/firebaseClient";

export default function OnlineStatusUpdater({ userId }) {
  useEffect(() => {
    if (!userId) return;

    const userRef = doc(db, "users", userId);

    // 1️⃣ Shyira isOnline true igihe user yinjiyemo
    setDoc(userRef, { isOnline: true }, { merge: true });

    // 2️⃣ Shyiraho listener igihe browser isohotse (tab/close)
    const handleBeforeUnload = async () => {
      await setDoc(userRef, { isOnline: false }, { merge: true });
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      // Shyira isOnline false igihe component ivaho
      setDoc(userRef, { isOnline: false }, { merge: true });
    };
  }, [userId]);

  return null; // nta UI igaragara
}
