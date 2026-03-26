"use client";

import { useEffect, useState } from "react";
import {
    History, Search, Filter,
    Calendar, Loader2, User,
    CreditCard, Bed, ClipboardList,
    Bell, Info, CheckCircle2,
    AlertCircle, Clock
} from "lucide-react";
import axios from "axios";
import { format } from "date-fns";
import { toast } from "react-hot-toast";

export default function OwnerAuditLogsPage() {
    const [logs, setLogs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("ALL");

    useEffect(() => {
        fetchLogs();
    }, [filter]);

    const fetchLogs = async () => {
        try {
            const url = filter === "ALL"
                ? "/api/owner/audit-logs"
                : `/api/owner/audit-logs?type=${filter}`;
            const response = await axios.get(url);
            setLogs(response.data.data);
        } catch (error) {
            console.error("Error fetching logs:", error);
            toast.error("Failed to load audit logs");
        } finally {
            setLoading(false);
        }
    };

    const getActionIcon = (type: string) => {
        switch (type) {
            case "BOOKING": return <Bed size={18} />;
            case "PAYMENT": return <CreditCard size={18} />;
            case "COMPLAINT": return <ClipboardList size={18} />;
            case "NOTICE": return <Bell size={18} />;
            case "USER": return <User size={18} />;
            default: return <Info size={18} />;
        }
    };

    const getActionColor = (action: string) => {
        if (action.includes("APPROVED") || action.includes("SUCCESS") || action.includes("RESOLVED") || action.includes("CREATED"))
            return "bg-emerald-50 text-emerald-600 border-emerald-100";
        if (action.includes("REJECTED") || action.includes("FAILED") || action.includes("CANCELLED") || action.includes("DELETED"))
            return "bg-rose-50 text-rose-600 border-rose-100";
        if (action.includes("UPDATE") || action.includes("PATCH") || action.includes("CHANGE"))
            return "bg-amber-50 text-amber-600 border-amber-100";
        return "bg-blue-50 text-blue-600 border-blue-100";
    };

    return (
        <div className="space-y-8 pb-10">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                        <History size={28} className="text-blue-600" />
                        Audit Logs
                    </h1>
                    <p className="text-gray-500 text-sm mt-1">Chronological record of system-wide actions and events.</p>
                </div>

                <div className="flex items-center gap-3 bg-white p-1.5 rounded-2xl border border-gray-100 shadow-sm overflow-x-auto">
                    {["ALL", "BOOKING", "PAYMENT", "COMPLAINT", "NOTICE", "USER"].map((f) => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${filter === f
                                    ? "bg-blue-600 text-white shadow-md shadow-blue-100"
                                    : "text-gray-400 hover:text-gray-600 hover:bg-gray-50"
                                }`}
                        >
                            {f}
                        </button>
                    ))}
                </div>
            </div>

            {/* Logs List */}
            <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">
                {loading ? (
                    <div className="py-20 flex flex-col items-center justify-center">
                        <Loader2 size={40} className="animate-spin text-blue-600 mb-4" />
                        <p className="text-gray-400 font-medium anim-pulse">Retrieving system logs...</p>
                    </div>
                ) : logs.length === 0 ? (
                    <div className="py-20 text-center space-y-4">
                        <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-300 mx-auto">
                            <Clock size={32} />
                        </div>
                        <p className="text-gray-500 font-medium">No audit logs found for this criteria.</p>
                        <button
                            onClick={() => setFilter("ALL")}
                            className="text-blue-600 font-bold text-sm hover:underline"
                        >
                            View all activity
                        </button>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-gray-50">
                                    <th className="px-8 py-5 text-[11px] font-bold text-gray-400 uppercase tracking-widest bg-gray-50/50">Timestamp</th>
                                    <th className="px-8 py-5 text-[11px] font-bold text-gray-400 uppercase tracking-widest bg-gray-50/50">Action</th>
                                    <th className="px-8 py-5 text-[11px] font-bold text-gray-400 uppercase tracking-widest bg-gray-50/50">User</th>
                                    <th className="px-8 py-5 text-[11px] font-bold text-gray-400 uppercase tracking-widest bg-gray-50/50">EntityType</th>
                                    <th className="px-8 py-5 text-[11px] font-bold text-gray-400 uppercase tracking-widest bg-gray-50/50 text-right">Details</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {logs.map((log) => (
                                    <tr key={log.id} className="group hover:bg-blue-50/30 transition-all cursor-default">
                                        <td className="px-8 py-5">
                                            <div className="flex flex-col">
                                                <span className="text-sm font-bold text-gray-900">
                                                    {format(new Date(log.createdAt), "dd MMM yyyy")}
                                                </span>
                                                <span className="text-[10px] font-medium text-gray-400 flex items-center gap-1.5 mt-0.5">
                                                    <Clock size={10} />
                                                    {format(new Date(log.createdAt), "HH:mm:ss")}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5">
                                            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-[10px] font-black tracking-wider uppercase border ${getActionColor(log.action)}`}>
                                                {log.action.replace(/_/g, " ")}
                                            </span>
                                        </td>
                                        <td className="px-8 py-5">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 font-bold text-xs">
                                                    {log.user?.name?.charAt(0) || "S"}
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="text-xs font-bold text-gray-700">{log.user?.name || "System System"}</span>
                                                    <span className="text-[10px] text-gray-400 font-medium">{log.user?.email || "automated@palani.io"}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5">
                                            <div className="flex items-center gap-2 text-gray-500 font-bold text-xs">
                                                <div className="p-1.5 bg-gray-50 rounded-lg group-hover:scale-110 transition-transform">
                                                    {getActionIcon(log.entityType)}
                                                </div>
                                                <span className="tracking-tight">{log.entityType}</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5 text-right">
                                            <p className="text-xs text-gray-400 font-medium max-w-[200px] ml-auto line-clamp-1 group-hover:line-clamp-none transition-all duration-300">
                                                {log.details || "No additional details available"}
                                            </p>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            <div className="flex justify-between items-center text-xs text-gray-400 px-4">
                <p>Showing last 100 system events</p>
                <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-emerald-500" /> Success</span>
                    <span className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-rose-500" /> Failure/Deletion</span>
                    <span className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-amber-500" /> Modifications</span>
                </div>
            </div>
        </div>
    );
}
