"use client";

import { useState } from "react";
import OwnerSidebar from "./Sidebar";
import OwnerHeader from "./Header";
import { Menu } from "lucide-react";

interface OwnerLayoutProps {
    children: React.ReactNode;
    title: string;
}

export default function OwnerLayout({ children, title }: OwnerLayoutProps) {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    return (
        <div className="min-h-screen bg-gray-50 flex">
            {/* Sidebar Container */}
            <aside
                className={`fixed inset-y-0 left-0 z-50 w-72 bg-gray-900 shadow-xl transform transition-transform duration-300 ease-in-out md:translate-x-0 ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"
                    }`}
            >
                <OwnerSidebar onLinkClick={() => setIsSidebarOpen(false)} />
            </aside>

            {/* Mobile Overlay */}
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 md:hidden backdrop-blur-sm"
                    onClick={() => setIsSidebarOpen(false)}
                />
            )}

            {/* Main Content */}
            <div className="flex-1 flex flex-col md:ml-72 transition-all duration-300 min-w-0">
                <OwnerHeader
                    title={title}
                    onMenuClick={() => setIsSidebarOpen(true)}
                />
                <main className="flex-1 p-4 md:p-10 overflow-x-hidden">
                    {children}
                </main>
            </div>
        </div>
    );
}
