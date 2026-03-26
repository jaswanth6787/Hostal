"use client";

import { useState } from "react";
import { IndianRupee, CreditCard, CheckCircle2, Clock, Download, Bell, AlertCircle, Loader2 } from "lucide-react";
import { toast } from "react-hot-toast";
import axios from "axios";
import { format } from "date-fns";

interface PaymentsViewProps {
    initialPayments: any[];
    initialUpcoming: any[];
}

export default function PaymentsView({ initialPayments, initialUpcoming }: PaymentsViewProps) {
    const [payments, setPayments] = useState(initialPayments);
    const [upcomingPayments, setUpcomingPayments] = useState(initialUpcoming);
    const [loading, setLoading] = useState(false);
    const [filter, setFilter] = useState("ALL");

    const fetchPayments = async () => {
        try {
            setLoading(true);
            const response = await axios.get("/api/owner/payments");
            setPayments(response.data.data);
        } catch (error) {
            console.error(error);
            toast.error("Failed to refresh payments");
        } finally {
            setLoading(false);
        }
    };

    const handleConfirmCash = async (paymentId: string, name: string) => {
        try {
            await axios.post("/api/owner/payments/confirm-cash", { paymentId });
            toast.success(`Cash payment confirmed for ${name}`);
            fetchPayments();
        } catch (error: any) {
            toast.error(error.response?.data?.error || "Failed to confirm payment");
        }
    };

    const handleSendReminder = (name: string) => {
        toast.success(`Reminder sent to ${name}`);
    };

    const filteredPayments = payments.filter((payment: any) => {
        if (filter === "ALL") return true;
        if (filter === "ONLINE") return payment.method !== "CASH";
        if (filter === "CASH") return payment.method === "CASH";
        return true;
    });

    const totalCollection = payments.reduce((sum, p) => p.status === 'SUCCESS' ? sum + p.amount : sum, 0);
    const pendingCash = payments.reduce((sum, p) => (p.method === 'CASH' && p.status !== 'SUCCESS') ? sum + p.amount : sum, 0);
    const onlineCollection = payments.reduce((sum, p) => (p.method !== 'CASH' && p.status === 'SUCCESS') ? sum + p.amount : sum, 0);

    return (
        <div className="space-y-10">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm">
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Total Collection</p>
                    <h3 className="text-3xl font-extrabold text-gray-900">₹{totalCollection.toLocaleString()}</h3>
                    <p className="text-sm text-emerald-600 font-bold mt-2 flex items-center gap-1">
                        <CheckCircle2 size={14} /> Total Received
                    </p>
                </div>
                <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm">
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Pending Cash</p>
                    <h3 className="text-3xl font-extrabold text-amber-600">₹{pendingCash.toLocaleString()}</h3>
                    <p className="text-sm text-gray-500 font-bold mt-2">Requires Verification</p>
                </div>
                <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm">
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Online (Razorpay)</p>
                    <h3 className="text-3xl font-extrabold text-indigo-600">₹{onlineCollection.toLocaleString()}</h3>
                    <p className="text-sm text-gray-500 font-bold mt-2">Settled in Bank</p>
                </div>
            </div>

            {/* Upcoming Payments Section */}
            {upcomingPayments.length > 0 && (
                <div>
                    <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                        <AlertCircle className="text-indigo-600" size={20} /> Upcoming & Overdue Payments
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {upcomingPayments.map((payment: any, idx: number) => (
                            <div key={idx} className="bg-white p-6 rounded-2xl border border-indigo-100 shadow-sm flex flex-col justify-between">
                                <div>
                                    <div className="flex justify-between items-start mb-2">
                                        <div>
                                            <h4 className="font-bold text-gray-900">{payment.customerName}</h4>
                                            <p className="text-xs text-gray-500">Room {payment.roomNumber}</p>
                                        </div>
                                        <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${payment.daysRemaining < 0 ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-600'}`}>
                                            {payment.daysRemaining < 0 ? `Overdue ${Math.abs(payment.daysRemaining)} Days` : `Due in ${payment.daysRemaining} Days`}
                                        </span>
                                    </div>
                                    <p className="text-2xl font-extrabold text-gray-900 mb-1">₹{payment.amountDue.toLocaleString()}</p>
                                    <p className="text-xs text-gray-400 font-medium">Due: {format(new Date(payment.dueDate), 'MMM d, yyyy')}</p>
                                </div>
                                <button
                                    onClick={() => handleSendReminder(payment.customerName)}
                                    className="mt-4 w-full py-2 bg-indigo-50 text-indigo-600 rounded-lg text-sm font-bold hover:bg-indigo-100 transition-colors flex items-center justify-center gap-2"
                                >
                                    <Bell size={16} /> Send Reminder
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
                <div className="p-8 border-b border-gray-50 flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="flex p-1 bg-gray-50 rounded-xl font-bold text-xs uppercase tracking-wider text-gray-500">
                        <button onClick={() => setFilter("ALL")} className={`px-4 py-2 rounded-lg transition-all ${filter === 'ALL' ? 'bg-white text-indigo-600 shadow-sm' : 'hover:text-gray-900'}`}>All</button>
                        <button onClick={() => setFilter("ONLINE")} className={`px-4 py-2 rounded-lg transition-all ${filter === 'ONLINE' ? 'bg-white text-indigo-600 shadow-sm' : 'hover:text-gray-900'}`}>Online</button>
                        <button onClick={() => setFilter("CASH")} className={`px-4 py-2 rounded-lg transition-all ${filter === 'CASH' ? 'bg-white text-indigo-600 shadow-sm' : 'hover:text-gray-900'}`}>Cash</button>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-10">
                            <Loader2 className="w-8 h-8 text-indigo-600 animate-spin mb-2" />
                            <p className="text-sm text-gray-500">Refreshing...</p>
                        </div>
                    ) : (
                        <table className="w-full">
                            <thead>
                                <tr className="text-left text-xs font-bold text-gray-400 uppercase tracking-widest border-b border-gray-50">
                                    <th className="px-8 py-5">Transaction Details</th>
                                    <th className="px-8 py-5">Amount</th>
                                    <th className="px-8 py-5">Method</th>
                                    <th className="px-8 py-5">Status</th>
                                    <th className="px-8 py-5 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50 text-sm">
                                {filteredPayments.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-8 py-10 text-center text-gray-500">No payment records found.</td>
                                    </tr>
                                ) : (
                                    filteredPayments.map((payment: any) => (
                                        <tr key={payment.id} className="hover:bg-gray-50/50 transition-colors">
                                            <td className="px-8 py-5">
                                                <div className="flex items-center gap-4">
                                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${payment.method !== 'CASH' ? 'bg-indigo-50 text-indigo-600' : 'bg-orange-50 text-orange-600'}`}>
                                                        {payment.method !== 'CASH' ? <CreditCard size={20} /> : <IndianRupee size={20} />}
                                                    </div>
                                                    <div>
                                                        <p className="font-extrabold text-gray-900">
                                                            {payment.booking?.user?.profile?.fullName || payment.booking?.user?.name || 'Unknown User'}
                                                        </p>
                                                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">
                                                            REF: #{payment.id.slice(-6)}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-8 py-5">
                                                <p className="font-extrabold text-gray-900">₹{payment.amount?.toLocaleString()}</p>
                                                <p className="text-[10px] text-gray-400 font-medium">{format(new Date(payment.createdAt), 'MMM d, yyyy')}</p>
                                            </td>
                                            <td className="px-8 py-5">
                                                <span className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${payment.method !== 'CASH' ? 'bg-indigo-50 text-indigo-600' : 'bg-orange-50 text-orange-600'}`}>
                                                    {payment.method}
                                                </span>
                                            </td>
                                            <td className="px-8 py-5">
                                                {payment.status === 'SUCCESS' ? (
                                                    <div className="flex items-center gap-1.5 text-emerald-600 font-bold">
                                                        <CheckCircle2 size={14} /> Successful
                                                    </div>
                                                ) : payment.status === 'CASH_REQUESTED' ? (
                                                    <div className="flex items-center gap-1.5 text-orange-500 font-bold">
                                                        <Clock size={14} /> Cash Pending
                                                    </div>
                                                ) : (
                                                    <div className="flex items-center gap-1.5 text-amber-600 font-bold">
                                                        <Clock size={14} /> Pending
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-8 py-5 text-right">
                                                <div className="flex justify-end gap-2">
                                                    {(payment.status === 'CASH_REQUESTED' || (payment.status === 'PENDING' && payment.method === 'CASH')) && (
                                                        <button
                                                            onClick={() => handleConfirmCash(payment.id, payment.booking?.user?.profile?.fullName || payment.booking?.user?.name || "Customer")}
                                                            className="px-3 py-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-all flex items-center gap-1.5"
                                                        >
                                                            <CheckCircle2 size={14} /> Confirm Cash
                                                        </button>
                                                    )}
                                                    <button className="p-2 text-gray-400 hover:text-gray-900 transition-all">
                                                        <Download size={18} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
}
