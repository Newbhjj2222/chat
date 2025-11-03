"use client";

import Link from "next/link";
import { useState } from "react";
import { FiMenu } from "react-icons/fi"; // hamburger icon
import styles from "./page.module.css";

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);

  const toggleMenu = () => setMenuOpen((prev) => !prev);

  return (
    <div className={styles.page}>
     

      {/* Main Content */}
      <main className={styles.main}>
        <h1 className={styles.title}>Welcome to NetChat</h1>
      </main>
    </div>
  );
}
