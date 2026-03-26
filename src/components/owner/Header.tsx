"use client";

import { Bell, Search, User, Menu } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import axios from "axios";

export default function OwnerHeader({ title, onMenuClick }: { title: string; onMenuClick?: () => void }) {
    const [notificationCount, setNotificationCount] = useState(0);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await axios.get("/api/owner/stats");
                if (response.data?.data?.pendingBookingCount) {
                    setNotificationCount(response.data.data.pendingBookingCount);
                }
            } catch (error) {
                console.error("Error fetching notification count:", error);
            }
        };

        fetchStats();
        // Optional: Poll every minute
        const interval = setInterval(fetchStats, 60000);
        return () => clearInterval(interval);
    }, []);

    return (
        <header className="h-16 bg-white border-b border-gray-100 flex items-center justify-between px-4 md:px-8 sticky top-0 z-40">
            <div className="flex-1 max-w-xl">
                <div className="relative group">
                    <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-600 transition-colors" />
                    <input
                        type="text"
                        placeholder="Search rooms, customers, invoices..."
                        className="bg-gray-50 border-none rounded-2xl pl-11 pr-4 py-2 text-sm w-full focus:bg-white focus:ring-4 focus:ring-blue-50 outline-none transition-all placeholder:text-gray-400 font-medium"
                    />
                </div>
            </div>

            <div className="flex items-center gap-3">
                <Link href="/owner/bookings" className="relative p-2 rounded-xl text-gray-400 hover:bg-gray-50 hover:text-blue-600 transition-all">
                    <Bell size={22} />
                    {notificationCount > 0 && (
                        <span className="absolute top-2 right-2 min-w-[16px] h-[16px] bg-red-500 rounded-full border-2 border-white flex items-center justify-center text-[9px] font-bold text-white px-1">
                            {notificationCount > 9 ? "9+" : notificationCount}
                        </span>
                    )}
                </Link>

                <div className="h-8 w-[1px] bg-gray-100 mx-2" />

                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 font-bold border border-blue-100 shadow-sm text-xs">
                        AD
                    </div>
                    <div className="text-left leading-tight hidden sm:block">
                        <p className="text-sm font-bold text-gray-900">Admin User</p>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Super Admin</p>
                    </div>
                </div>
            </div>
        </header>
    );
}
