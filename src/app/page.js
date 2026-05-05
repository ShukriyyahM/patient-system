"use client";

import { useEffect } from "react";

export default function Home() {
  useEffect(() => {
    const auth = localStorage.getItem("auth");

    if (auth) {
      window.location.href = "/dashboard";
    } else {
      window.location.href = "/login";
    }
  }, []);

  return (
    <div className="flex h-screen items-center justify-center">
      <p>Loading...</p>
    </div>
  );
}