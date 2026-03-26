"use client";

import { signOut } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    LayoutDashboard,
    ClipboardList,
    DoorOpen,
    Users,
    CreditCard,
    BarChart3,
    Settings,
    LogOut,
    ChevronRight
} from "lucide-react";

const MENU_ITEMS = [
    { icon: LayoutDashboard, label: "Dashboard", href: "/owner/dashboard" },
    { icon: DoorOpen, label: "Rooms", href: "/owner/rooms" },
    { icon: Users, label: "Customers", href: "/owner/customers" },
    { icon: ClipboardList, label: "Invoices", href: "/owner/invoices" },
    { icon: CreditCard, label: "Payments", href: "/owner/payments" },
    { icon: ClipboardList, label: "Complaints", href: "/owner/complaints" },
    { icon: Bell, label: "Notices", href: "/owner/notices" },
    { icon: BarChart3, label: "Reports", href: "/owner/reports" },
    { icon: Settings, label: "Settings", href: "/owner/settings" },
    { icon: ClipboardList, label: "Audit Logs", href: "/owner/audit-logs" },
];

import { Bell } from "lucide-react";

interface OwnerSidebarProps {
    onLinkClick?: () => void;
}

export default function OwnerSidebar({ onLinkClick }: OwnerSidebarProps) {
    const pathname = usePathname();

    const handleSignOut = () => {
        signOut({ callbackUrl: '/' });
    };

    return (
        <div className="w-full h-full bg-white text-gray-600 flex flex-col border-r border-gray-100">
            <div className="p-8">
                <Link href="/home" className="flex items-center gap-3">
                    <div className="bg-blue-600 p-2 rounded-xl text-white">
                        <span className="text-xl font-bold">H</span>
                    </div>
                    <div>
                        <span className="text-xl font-bold text-gray-900 block leading-tight">HostelPro</span>
                        <span className="text-xs text-gray-400 font-semibold tracking-wide">Admin Panel</span>
                    </div>
                </Link>
            </div>

            <nav className="flex-1 px-6 space-y-1 overflow-y-auto custom-scrollbar">
                {MENU_ITEMS.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-medium ${isActive
                                ? "bg-blue-600 text-white shadow-lg shadow-blue-100"
                                : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                                }`}
                            onClick={(e) => {
                                e.stopPropagation();
                                if (onLinkClick) onLinkClick();
                            }}
                        >
                            <item.icon size={20} className={isActive ? "text-white" : "text-gray-400"} />
                            <span className="text-sm">{item.label}</span>
                        </Link>
                    );
                })}
            </nav>

            <div className="p-6 border-t border-gray-50">
                <button
                    onClick={handleSignOut}
                    className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-gray-500 hover:bg-gray-50 hover:text-gray-900 transition-all font-medium text-sm"
                >
                    <LogOut size={20} />
                    Logout
                </button>
            </div>
        </div>
    );
}
