"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function Layout({ children }) {
    useEffect(() => {
        if (!localStorage.getItem("auth")) {
            window.localStorage.href = "/login"
        }
    })
    return (
        <div className="flex h-screen bg-gray-100">
            <aside className="w-64 bg-white shadow-lg p-6 border-r">
                <h1 className="text-2xl font-extrabold text-blue-600 tracking-wide">MediCare</h1>
                 
                 <nav className="space-y-3">
                      <Link href="/dashboard" className="block p-2 rounded text-gray-900 hover:bg-blue-500">
                            Dashboard
                      </Link>

                     <Link href="/dashboard/patients" className="block p-2 rounded text-gray-900 hover:bg-blue-500">
                          Patients
                     </Link>

                     <Link href="/dashboard/consultation" className="block p-2 rounded text-gray-900 hover:bg-blue-500">
                        Consultation
                     </Link>
                 </nav>
            </aside>

            <main className="flex-1 p-6 overflow-auto">
                {children}
            </main>
        </div>
    );
}