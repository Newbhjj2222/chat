"use client";

import { useState } from "react";
import Link from "next/link";
import styles from "./Sidebar.module.css";
import { FiMenu } from "react-icons/fi";

export default function Sidebar() {
  const [isOpen, setIsOpen] = useState(false);

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  return (
    <aside className={`${styles.sidebar} ${isOpen ? styles.open : ""}`}>
      {/* Logo + Mobile Menu Icon */}
      <div className={styles.header}>
        <h2 className={styles.logo}>Author Dashboard</h2>
        <div className={styles.menuIcon} onClick={toggleSidebar}>
          <FiMenu size={24} />
        </div>
      </div>

      {/* Navigation Links */}
      <nav className={styles.nav}>
        <ul className={styles.links}>
          <li><Link href="/dashboard">Home</Link></li>
          <li><Link href="/app/users">messages</Link></li>
          <li><Link href="/dashboard/posts">Posts</Link></li>
          <li><Link href="/dashboard/settings">Settings</Link></li>
        </ul>
      </nav>
    </aside>
  );
}
