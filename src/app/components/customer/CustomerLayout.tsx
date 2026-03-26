"use client";

import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { User, ClipboardList, CreditCard, LogOut, ChevronRight, MapPin, Phone, Mail } from "lucide-react";
import Link from "next/link";

export default function CustomerDashboardLayout({
    children,
    navbar,
    user
}: {
    children: React.ReactNode;
    navbar: React.ReactNode;
    user: any;
}) {
    const pathname = usePathname();

    const getInitials = (name: string) => {
        return name?.split(' ').map((n) => n[0]).join('').substring(0, 2).toUpperCase() || 'U';
    };

    const MENU = [
        { icon: User, label: "Profile", href: "/profile" },
        { icon: ClipboardList, label: "Booking Status", href: "/booking-status" },
        { icon: CreditCard, label: "Payments", href: "/payments" },
    ];

    return (
        <div className="min-h-screen bg-gray-50">
            {navbar}
            <div className="pt-32 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
                <div className="grid lg:grid-cols-4 gap-8">
                    {/* Side Nav */}
                    <aside className="lg:col-span-1">
                        <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm sticky top-32">
                            <div className="text-center mb-8">
                                <div className="w-20 h-20 bg-indigo-100 rounded-3xl mx-auto mb-4 flex items-center justify-center text-indigo-600 text-2xl font-bold">
                                    {getInitials(user?.name || "User")}
                                </div>
                                <h2 className="text-xl font-bold text-gray-900">{user?.name || "User"}</h2>
                                <p className="text-gray-500 text-sm">Customer</p>
                            </div>

                            <nav className="space-y-2">
                                {MENU.map(item => {
                                    const isActive = pathname === item.href;
                                    return (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            className={`flex items-center justify-between px-4 py-3 rounded-2xl transition-all font-bold ${isActive ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-100' : 'text-gray-400 hover:bg-gray-50 hover:text-gray-900'}`}
                                        >
                                            <div className="flex items-center gap-3">
                                                <item.icon size={20} />
                                                {item.label}
                                            </div>
                                            <ChevronRight size={14} />
                                        </Link>
                                    )
                                })}
                                <button 
                                    onClick={() => signOut({ callbackUrl: '/' })}
                                    className="flex items-center gap-3 px-4 py-3 w-full rounded-2xl text-red-500 font-bold hover:bg-red-50 transition-all mt-4"
                                >
                                    <LogOut size={20} /> Sign Out
                                </button>
                            </nav>
                        </div>
                    </aside>

                    {/* Main Content */}
                    <main className="lg:col-span-3">
                        {children}
                    </main>
                </div>
            </div>
        </div>
    );
}
