"use client";

import { useState } from "react";

export default function Login() {
  const [role, setRole] = useState("admin");

  const handleLogin = () => {
    localStorage.setItem("auth", "true");
    localStorage.setItem("role", role);

    window.location.href = "/dashboard";
  };

  return (
    <div className="flex h-screen items-center justify-center bg-gray-100">

      <div className="bg-white p-8 rounded-xl shadow w-75 space-y-4">

        <h2 className="text-xl font-bold text-center">Login</h2>

        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="w-full p-2 border rounded"
        >
          <option value="admin">Admin</option>
          <option value="doctor">Doctor</option>
        </select>

        <button
          onClick={handleLogin}
          className="w-full bg-blue-600 text-white py-2 rounded"
        >
          Login
        </button>

      </div>

    </div>
  );
}