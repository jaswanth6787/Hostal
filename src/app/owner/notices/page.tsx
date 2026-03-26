"use client";

import { useEffect, useState } from "react";
import {
    Bell, Megaphone, Clock, Calendar,
    MessageSquare, CheckCircle2, AlertCircle,
    Send, Loader2, ChevronRight, User,
    ClipboardList, DoorOpen
} from "lucide-react";
import axios from "axios";
import { format } from "date-fns";
import { toast } from "react-hot-toast";

export default function OwnerNoticesPage() {
    const [notices, setNotices] = useState<any[]>([]);
    const [activity, setActivity] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [postLoading, setPostLoading] = useState(false);
    const [newNotice, setNewNotice] = useState({ title: "", content: "", type: "INFO" });

    useEffect(() => {
        fetchNotices();
    }, []);

    const fetchNotices = async () => {
        try {
            const response = await axios.get("/api/owner/notices");
            setNotices(response.data.data.notices);
            setActivity(response.data.data.activity);
        } catch (error) {
            console.error("Error fetching notices:", error);
            toast.error("Failed to load news feed");
        } finally {
            setLoading(false);
        }
    };

    const handleCreateNotice = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newNotice.title || !newNotice.content) return;

        setPostLoading(true);
        try {
            const response = await axios.post("/api/owner/notices", newNotice);
            setNotices([response.data.data, ...notices]);
            setNewNotice({ title: "", content: "", type: "INFO" });
            toast.success("Announcement posted!");
        } catch (error) {
            console.error("Error creating notice:", error);
            toast.error("Failed to post announcement");
        } finally {
            setPostLoading(false);
        }
    };

    const getActivityIcon = (type: string) => {
        switch (type) {
            case "COMPLAINT": return <MessageSquare size={16} className="text-amber-600" />;
            case "BOOKING": return <DoorOpen size={16} className="text-emerald-600" />;
            default: return <Bell size={16} className="text-blue-600" />;
        }
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-[calc(100vh-140px)]">
            {/* Left Column: Post & Recent Announcements */}
            <div className="lg:col-span-12 flex flex-col items-center">
                <div className="w-full max-w-7xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Notices & Activity</h1>
                        <p className="text-gray-500 text-sm mt-1">Manage announcements and track recent customer requests.</p>
                    </div>
                </div>
            </div>

            <div className="lg:col-span-7 space-y-8 overflow-y-auto pr-2 custom-scrollbar">
                {/* Post New Announcement */}
                <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-8">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
                            <Megaphone size={20} />
                        </div>
                        <h2 className="text-lg font-bold text-gray-900">Post Announcement</h2>
                    </div>

                    <form onSubmit={handleCreateNotice} className="space-y-4">
                        <input
                            type="text"
                            placeholder="Announcement Title (e.g., Maintaince Update)"
                            className="w-full bg-gray-50 border-none rounded-2xl px-6 py-4 text-sm font-medium focus:bg-white focus:ring-4 focus:ring-blue-50 outline-none transition-all"
                            value={newNotice.title}
                            onChange={(e) => setNewNotice({ ...newNotice, title: e.target.value })}
                        />
                        <textarea
                            placeholder="Share some details with your residents..."
                            rows={3}
                            className="w-full bg-gray-50 border-none rounded-2xl px-6 py-4 text-sm font-medium focus:bg-white focus:ring-4 focus:ring-blue-50 outline-none transition-all resize-none"
                            value={newNotice.content}
                            onChange={(e) => setNewNotice({ ...newNotice, content: e.target.value })}
                        />
                        <div className="flex items-center justify-between pt-2">
                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    onClick={() => setNewNotice({ ...newNotice, type: "INFO" })}
                                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${newNotice.type === "INFO" ? "bg-blue-50 text-blue-600" : "text-gray-400 hover:bg-gray-50"
                                        }`}
                                >
                                    Info
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setNewNotice({ ...newNotice, type: "ALERT" })}
                                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${newNotice.type === "ALERT" ? "bg-red-50 text-red-600" : "text-gray-400 hover:bg-gray-50"
                                        }`}
                                >
                                    Urgent
                                </button>
                            </div>
                            <button
                                type="submit"
                                disabled={postLoading || !newNotice.title}
                                className="bg-blue-600 text-white px-8 py-3 rounded-2xl font-bold text-sm shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all flex items-center gap-2 disabled:opacity-50"
                            >
                                {postLoading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                                Post Notice
                            </button>
                        </div>
                    </form>
                </div>

                {/* Notices List */}
                <div className="space-y-6">
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest px-4">Active Announcements</h3>
                    {loading ? (
                        <div className="flex justify-center py-10"><Loader2 className="animate-spin text-blue-600" /></div>
                    ) : notices.length === 0 ? (
                        <div className="text-center py-10 text-gray-400">No announcements posted yet.</div>
                    ) : (
                        notices.map((notice) => (
                            <div key={notice.id} className="bg-white rounded-[2rem] border border-gray-100 p-6 md:p-8 shadow-sm hover:shadow-md transition-all">
                                <div className="flex items-start justify-between gap-4 mb-4">
                                    <div className={`p-2 rounded-xl ${notice.type === "ALERT" ? "bg-red-50 text-red-600" : "bg-blue-50 text-blue-600"}`}>
                                        <Megaphone size={18} />
                                    </div>
                                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tight mt-1">
                                        {format(new Date(notice.createdAt), "MMM dd, yyyy • hh:mm a")}
                                    </span>
                                </div>
                                <h4 className="text-lg font-extrabold text-gray-900 mb-2">{notice.title}</h4>
                                <p className="text-gray-500 text-sm leading-relaxed">{notice.content}</p>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Right Column: Customer Activity Feed */}
            <div className="lg:col-span-5 flex flex-col h-full overflow-hidden">
                <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-8 flex flex-col h-full overflow-hidden">
                    <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
                                <Clock size={20} />
                            </div>
                            <h2 className="text-lg font-bold text-gray-900">Resident Activity</h2>
                        </div>
                        <span className="px-3 py-1 bg-gray-50 text-gray-400 text-[10px] font-bold rounded-lg tracking-tight">LIVE FEED</span>
                    </div>

                    <div className="flex-1 overflow-y-auto space-y-6 pr-2 custom-scrollbar">
                        {loading ? (
                            <div className="flex justify-center py-10"><Loader2 className="animate-spin text-emerald-600" /></div>
                        ) : activity.length === 0 ? (
                            <div className="text-center py-10 text-gray-400">No recent activity detected.</div>
                        ) : (
                            activity.map((item, idx) => (
                                <div key={idx} className="flex gap-4 group cursor-default">
                                    <div className="flex flex-col items-center">
                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center border transition-colors ${item.type === "COMPLAINT" ? "bg-amber-50 border-amber-100" : "bg-emerald-50 border-emerald-100"
                                            }`}>
                                            {getActivityIcon(item.type)}
                                        </div>
                                        {idx !== activity.length - 1 && <div className="w-[2px] h-full bg-gray-50 my-2" />}
                                    </div>
                                    <div className="flex-1 pt-1 pb-4 border-b border-gray-50 group-last:border-none">
                                        <div className="flex justify-between items-start mb-1">
                                            <p className="text-sm font-extrabold text-gray-900">
                                                {item.type === "COMPLAINT" ? `Complaint: ${item.title}` : `Booking Received`}
                                            </p>
                                            <span className="text-[10px] text-gray-400 font-medium">
                                                {format(new Date(item.createdAt), "hh:mm a")}
                                            </span>
                                        </div>
                                        <p className="text-xs text-gray-500 mb-3">by <span className="text-blue-600 font-bold">{item.user}</span></p>
                                        <div className="flex items-center gap-2">
                                            <span className={`px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase ${item.status === "PENDING" ? "bg-red-50 text-red-600" : "bg-blue-50 text-blue-600"
                                                }`}>
                                                {item.status}
                                            </span>
                                            <ChevronRight size={14} className="text-gray-300 group-hover:text-blue-600 transition-colors" />
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
