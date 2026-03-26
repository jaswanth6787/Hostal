"use client";

import { useState } from "react";
import Link from "next/link";
import { signOut } from "next-auth/react";
import { Home, User, Menu, X, LogOut, ChevronRight } from "lucide-react";
import { Session } from "next-auth";

interface NavbarClientProps {
    session: any; // Using any to avoid strict type issues with augmented role
}

export default function NavbarClient({ session }: NavbarClientProps) {
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const handleSignOut = () => {
        signOut({ callbackUrl: '/' });
    };

    return (
        <nav className="fixed w-full z-50 bg-white/80 backdrop-blur-md border-b border-gray-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16 md:h-20">
                    {/* Logo Section */}
                    <div className="flex items-center">
                        <Link href="/home" className="flex items-center gap-2" onClick={() => setIsMenuOpen(false)}>
                            <div className="bg-indigo-600 p-1.5 md:p-2 rounded-xl text-white">
                                <Home className="w-5 h-5 md:w-6 md:h-6" />
                            </div>
                            <span className="text-lg md:text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">
                                Palani Grand
                            </span>
                        </Link>
                    </div>

                    {/* Desktop Navigation */}
                    <div className="hidden md:flex items-center gap-8">
                        <Link href="/home" className="text-gray-600 hover:text-indigo-600 font-medium transition-colors">Home</Link>
                        <Link href="/rooms" className="text-gray-600 hover:text-indigo-600 font-medium transition-colors">Rooms</Link>
                        <Link href="/about" className="text-gray-600 hover:text-indigo-600 font-medium transition-colors">About</Link>
                    </div>

                    {/* Desktop Auth Actions */}
                    <div className="hidden md:flex items-center gap-4">
                        {session ? (
                            <div className="flex items-center gap-4">
                                <Link
                                    href={session.user.role === 'OWNER' ? '/owner/dashboard' : '/profile'}
                                    className="p-2 rounded-full bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
                                    title="Profile"
                                >
                                    <User size={20} />
                                </Link>
                                <button
                                    onClick={handleSignOut}
                                    className="bg-gray-900 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-gray-800 transition-all shadow-sm"
                                >
                                    Logout
                                </button>
                            </div>
                        ) : (
                            <div className="flex items-center gap-4">
                                <Link href="/login" className="text-gray-700 font-medium hover:text-indigo-600 transition-colors">Sign In</Link>
                                <Link
                                    href="/signup"
                                    className="bg-indigo-600 text-white px-6 py-2 rounded-xl font-medium hover:bg-indigo-700 transition-all shadow-md shadow-indigo-100"
                                >
                                    Join Us
                                </Link>
                            </div>
                        )}
                    </div>

                    {/* Mobile Controls */}
                    <div className="flex md:hidden items-center gap-3">
                        {/* Show "Join" button on mobile if not logged in */}
                        {!session && (
                            <Link
                                href="/signup"
                                className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-bold shadow-sm"
                            >
                                Join
                            </Link>
                        )}

                        {/* Hamburger Button */}
                        <button
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                            className="p-2 -mr-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors active:scale-95"
                            aria-label="Toggle Menu"
                        >
                            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu Overlay */}
            {isMenuOpen && (
                <div className="md:hidden absolute top-[64px] left-0 w-full h-[calc(100vh-64px)] bg-white border-t border-gray-100 shadow-xl overflow-y-auto animate-in slide-in-from-top-5 duration-200 flex flex-col">
                    <div className="p-4 space-y-2">
                        <Link
                            href="/home"
                            onClick={() => setIsMenuOpen(false)}
                            className="flex items-center justify-between p-4 rounded-xl hover:bg-gray-50 text-gray-900 font-bold text-lg border border-transparent hover:border-gray-100 transition-all"
                        >
                            Home <ChevronRight size={18} className="text-gray-400" />
                        </Link>
                        <Link
                            href="/rooms"
                            onClick={() => setIsMenuOpen(false)}
                            className="flex items-center justify-between p-4 rounded-xl hover:bg-gray-50 text-gray-900 font-bold text-lg border border-transparent hover:border-gray-100 transition-all"
                        >
                            Rooms <ChevronRight size={18} className="text-gray-400" />
                        </Link>
                        <Link
                            href="/about"
                            onClick={() => setIsMenuOpen(false)}
                            className="flex items-center justify-between p-4 rounded-xl hover:bg-gray-50 text-gray-900 font-bold text-lg border border-transparent hover:border-gray-100 transition-all"
                        >
                            About <ChevronRight size={18} className="text-gray-400" />
                        </Link>
                    </div>

                    <div className="mt-auto p-4 border-t border-gray-100 bg-gray-50">
                        {session ? (
                            <div className="space-y-3">
                                <Link
                                    href={session.user.role === 'OWNER' ? '/owner/dashboard' : '/profile'}
                                    onClick={() => setIsMenuOpen(false)}
                                    className="flex items-center justify-center gap-2 w-full p-4 bg-white border border-gray-200 rounded-xl text-gray-900 font-bold hover:bg-gray-50"
                                >
                                    <User size={20} /> My Profile (Dashboard)
                                </Link>
                                <button
                                    onClick={() => {
                                        handleSignOut();
                                        setIsMenuOpen(false);
                                    }}
                                    className="flex items-center justify-center gap-2 w-full p-4 bg-gray-900 text-white rounded-xl font-bold hover:bg-gray-800 shadow-lg"
                                >
                                    <LogOut size={20} /> Logout
                                </button>
                            </div>
                        ) : (
                            <Link
                                href="/login"
                                onClick={() => setIsMenuOpen(false)}
                                className="flex items-center justify-center gap-2 w-full p-4 bg-white border-2 border-indigo-100 text-indigo-600 rounded-xl font-bold hover:bg-indigo-50"
                            >
                                Already have an account? Sign In
                            </Link>
                        )}
                    </div>
                </div>
            )}
        </nav>
    );
}
