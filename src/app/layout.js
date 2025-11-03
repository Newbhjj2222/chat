"use client";

import Link from "next/link";
import { useState } from "react";
import { FiMenu } from "react-icons/fi";
import "./globals.css";
import styles from "./layout.module.css";

export default function RootLayout({ children }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const toggleMenu = () => setMenuOpen((prev) => !prev);

  return (
    <html lang="en">
      <body className={styles.body}>
        {/* Header */}
        <header className={styles.header}>
          <div className={styles.logo}>NetChat</div>
          <div className={styles.menuIcon} onClick={toggleMenu}>
            <FiMenu size={28} />
          </div>
          {menuOpen && (
            <nav className={styles.nav}>
              <Link href="/users" onClick={() => setMenuOpen(false)}>Chat</Link>
              <Link href="/create" onClick={() => setMenuOpen(false)}>Publish story</Link>
              <Link href="/dashboard" onClick={() => setMenuOpen(false)}>author Dashboard</Link>
            </nav>
          )}
        </header>

        {/* Main content area */}
        <main className={styles.main}>
          {children}
        </main>

        {/* Footer */}
        <footer className={styles.footer}>
          New Talents Stories Group © All Rights Reserved 2025
        </footer>
      </body>
    </html>
  );
}
