"use client";

import { useEffect, useState } from "react";
import {
    MessageSquare, AlertCircle, CheckCircle2,
    Clock, Loader2, Filter, Search, MoreVertical,
    ChevronRight, MapPin, User, Bed, DoorOpen
} from "lucide-react";
import axios from "axios";
import { format } from "date-fns";
import { toast } from "react-hot-toast";

export default function OwnerComplaintsPage() {
    const [complaints, setComplaints] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("ALL");
    const [updatingId, setUpdatingId] = useState<string | null>(null);

    useEffect(() => {
        fetchComplaints();
    }, []);

    const fetchComplaints = async () => {
        try {
            const response = await axios.get("/api/owner/complaints");
            setComplaints(response.data.data);
        } catch (error) {
            console.error("Error fetching complaints:", error);
            toast.error("Failed to load complaints");
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (id: string, newStatus: string) => {
        setUpdatingId(id);
        try {
            await axios.patch("/api/owner/complaints", { id, status: newStatus });
            toast.success(`Status updated to ${newStatus.replace('_', ' ')}`);
            setComplaints(complaints.map(c => c.id === id ? { ...c, status: newStatus } : c));
        } catch (error) {
            console.error("Error updating status:", error);
            toast.error("Failed to update status");
        } finally {
            setUpdatingId(null);
        }
    };

    const filteredComplaints = filter === "ALL"
        ? complaints
        : complaints.filter(c => c.status === filter);

    const getStatusStyles = (status: string) => {
        switch (status) {
            case "PENDING": return "bg-red-50 text-red-600 border-red-100";
            case "IN_PROGRESS": return "bg-amber-50 text-amber-600 border-amber-100";
            case "RESOLVED": return "bg-emerald-50 text-emerald-600 border-emerald-100";
            default: return "bg-gray-50 text-gray-600 border-gray-100";
        }
    };

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Complaints Management</h1>
                    <p className="text-gray-500 text-sm mt-1">Track and resolve issues reported by your residents.</p>
                </div>
                <div className="flex items-center gap-2 bg-white p-1 rounded-2xl border border-gray-100 shadow-sm">
                    {["ALL", "PENDING", "IN_PROGRESS", "RESOLVED"].map((s) => (
                        <button
                            key={s}
                            onClick={() => setFilter(s)}
                            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${filter === s
                                    ? "bg-blue-600 text-white shadow-md shadow-blue-100"
                                    : "text-gray-400 hover:text-gray-600 hover:bg-gray-50"
                                }`}
                        >
                            {s === "ALL" ? "All Issues" : s.replace('_', ' ')}
                        </button>
                    ))}
                </div>
            </div>

            {loading ? (
                <div className="flex flex-col items-center justify-center py-20 bg-white rounded-[2rem] border border-gray-100">
                    <Loader2 className="w-10 h-10 text-blue-600 animate-spin mb-4" />
                    <p className="text-gray-400 font-medium tracking-tight">Fetching latest complaints...</p>
                </div>
            ) : filteredComplaints.length === 0 ? (
                <div className="bg-white rounded-[2rem] border border-gray-100 border-dashed p-20 flex flex-col items-center justify-center text-center">
                    <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
                        <MessageSquare className="w-10 h-10 text-gray-200" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900">No Complaints Found</h3>
                    <p className="text-gray-400 max-w-xs mx-auto mt-2">
                        {filter === "ALL"
                            ? "Great news! There are no complaints currently reported."
                            : `There are no complaints with status "${filter}".`}
                    </p>
                </div>
            ) : (
                <div className="grid gap-6">
                    {filteredComplaints.map((complaint) => {
                        const activeBooking = complaint.user.bookings?.[0];
                        const room = activeBooking?.bed?.room;

                        return (
                            <div
                                key={complaint.id}
                                className="bg-white rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-md transition-all overflow-hidden"
                            >
                                <div className="p-6 md:p-8 flex flex-col lg:flex-row gap-8">
                                    {/* Left Content: Info & Category */}
                                    <div className="flex-1 space-y-4">
                                        <div className="flex items-center gap-3">
                                            <span className="px-3 py-1 bg-blue-50 text-blue-600 text-[10px] font-bold uppercase tracking-widest rounded-lg">
                                                {complaint.category}
                                            </span>
                                            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">
                                                {format(new Date(complaint.createdAt), "MMM dd, yyyy • hh:mm a")}
                                            </span>
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-extrabold text-gray-900 mb-2">{complaint.title}</h3>
                                            <p className="text-gray-500 text-sm leading-relaxed">{complaint.description}</p>
                                        </div>
                                        <div className="flex flex-wrap items-center gap-6 pt-4 border-t border-gray-50">
                                            <div className="flex items-center gap-2">
                                                <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 overflow-hidden border border-blue-100">
                                                    {complaint.user.image ? (
                                                        <img src={complaint.user.image} alt="" className="w-full h-full object-cover" />
                                                    ) : (
                                                        <User size={14} />
                                                    )}
                                                </div>
                                                <div>
                                                    <p className="text-xs font-bold text-gray-900">{complaint.user.profile?.fullName || complaint.user.name}</p>
                                                    <p className="text-[10px] text-gray-400 font-medium">Resident</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center text-gray-400 border border-gray-100">
                                                    <DoorOpen size={14} />
                                                </div>
                                                <div>
                                                    <p className="text-xs font-bold text-gray-900">Room {room?.number || "N/A"}</p>
                                                    <p className="text-[10px] text-gray-400 font-medium">Floor {room?.floorId ? "1" : "0"}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Right Content: Status & Actions */}
                                    <div className="lg:w-64 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-gray-50 pt-6 lg:pt-0 lg:pl-8">
                                        <div className="space-y-4">
                                            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block text-center lg:text-left">
                                                Update Status
                                            </label>
                                            <div className="grid grid-cols-1 gap-2">
                                                {["PENDING", "IN_PROGRESS", "RESOLVED"].map((status) => (
                                                    <button
                                                        key={status}
                                                        disabled={updatingId === complaint.id}
                                                        onClick={() => handleStatusUpdate(complaint.id, status)}
                                                        className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between group transition-all ${complaint.status === status
                                                                ? getStatusStyles(status) + " border-2"
                                                                : "bg-gray-50 text-gray-400 hover:bg-gray-100"
                                                            }`}
                                                    >
                                                        {status.replace('_', ' ')}
                                                        {complaint.status === status && <CheckCircle2 size={14} />}
                                                        {updatingId === complaint.id && complaint.status !== status && <Loader2 size={12} className="animate-spin" />}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
