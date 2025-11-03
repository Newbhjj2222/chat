"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function ClientUsernameHandler() {
  const router = useRouter();

  useEffect(() => {
    const storedUser = localStorage.getItem("username");
    if (storedUser) {
      router.replace(`/dashboard?username=${encodeURIComponent(storedUser)}`);
    } else {
      console.warn("⚠️ Nta username yabonetse muri localStorage.");
    }
  }, [router]);

  return null; // Nta kintu igarura kuri UI
}
