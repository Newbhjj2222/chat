"use client";

import { useState } from "react";
import { auth, db } from "@/lib/firebaseClient";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
} from "firebase/auth";
import {
  collection,
  doc,
  getDocs,
  setDoc,
  query,
  where,
  serverTimestamp,
} from "firebase/firestore";
import { useRouter } from "next/navigation";
import styles from './login.module.css';

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [phone, setPhone] = useState("");
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);

  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      let userCredential;
      let userData;
      const usersCol = collection(db, "users");

      if (isLogin) {
        userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        const q = query(usersCol, where("email", "==", user.email));
        const querySnapshot = await getDocs(q);

        if (!querySnapshot.empty) {
          userData = querySnapshot.docs[0].data();
        } else {
          userData = { email: user.email, username: user.email.split("@")[0] };
          const newDocRef = doc(usersCol);
          await setDoc(newDocRef, { ...userData, createdAt: serverTimestamp() });
        }
      } else {
        userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        userData = { fullName, username, phone, email, createdAt: serverTimestamp() };
        const newDocRef = doc(usersCol);
        await setDoc(newDocRef, userData);
      }

      const fullUser = { uid: userCredential.user.uid, ...userData };
      localStorage.setItem("currentUser", JSON.stringify(fullUser));

      await fetch("/api/save-user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fullUser),
      });

      router.push(`/users?senderId=${userCredential.user.uid}`);
    } catch (err) {
      console.error(err);
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>{isLogin ? "Login" : "Register"}</h1>
      <form onSubmit={handleSubmit} className={styles.form}>
        {!isLogin && (
          <>
            <input
              type="text"
              placeholder="Amazina yawe (Full name)"
              onChange={(e) => setFullName(e.target.value)}
              value={fullName}
              className={styles.input}
              required
            />
            <input
              type="text"
              placeholder="Username"
              onChange={(e) => setUsername(e.target.value)}
              value={username}
              className={styles.input}
              required
            />
            <input
              type="tel"
              placeholder="Numero ya telefone cyangwa WhatsApp"
              onChange={(e) => setPhone(e.target.value)}
              value={phone}
              className={styles.input}
              required
            />
          </>
        )}
        <input
          type="email"
          placeholder="Email"
          onChange={(e) => setEmail(e.target.value)}
          value={email}
          className={styles.input}
          required
        />
        <input
          type="password"
          placeholder="Password"
          onChange={(e) => setPassword(e.target.value)}
          value={password}
          className={styles.input}
          required
        />
        <button type="submit" disabled={loading} className={styles.button}>
          {loading ? "Ihanganira..." : isLogin ? "Login" : "Register"}
        </button>
      </form>
      <p
        onClick={() => setIsLogin(!isLogin)}
        className={styles.toggleText}
      >
        {isLogin
          ? "Nta konti ufite? Kanda hano uyikore"
          : "Ufite konti? Kanda hano winjire"}
      </p>
    </div>
  );
}
