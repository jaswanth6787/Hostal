"use client";

import { useState, useEffect } from "react";
import { X, ShieldCheck, Loader2, CreditCard, IndianRupee } from "lucide-react";
import { format } from "date-fns";
import axios from "axios";

interface CustomerModalsProps {
    isOpen: boolean;
    setIsOpen: (open: boolean) => void;
    customer: any;
}

export function CustomerModals({ isOpen, setIsOpen, customer }: CustomerModalsProps) {
    const [payments, setPayments] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isOpen && customer?.bookings?.[0]?.id) {
            fetchPayments(customer.bookings[0].id);
        } else {
            setPayments([]);
        }
    }, [isOpen, customer]);

    const fetchPayments = async (bookingId: string) => {
        try {
            setLoading(true);
            const response = await axios.get(`/api/owner/customers/${bookingId}/payments`);
            setPayments(response.data.data);
        } catch (error) {
            console.error("Error fetching payments:", error);
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen || !customer) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="bg-white rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200">
                {/* Header */}
                <div className="bg-indigo-600 px-8 py-6 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-md border-2 border-white/30 flex items-center justify-center text-xl font-bold text-white shadow-inner">
                            {customer.image ? (
                                <img src={customer.image} alt={customer.name} className="w-full h-full rounded-full object-cover" />
                            ) : (
                                customer.name?.[0]?.toUpperCase() || "U"
                            )}
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-white tracking-tight">{customer.profile?.fullName || customer.name}</h2>
                            <p className="text-indigo-100 text-sm font-medium">{customer.email}</p>
                        </div>
                    </div>
                    <button
                        onClick={() => setIsOpen(false)}
                        className="p-2 bg-white/10 hover:bg-white/20 rounded-xl text-white transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Body */}
                <div className="p-8 max-h-[70vh] overflow-y-auto">
                    <div className="grid grid-cols-2 gap-x-8 gap-y-6">
                        {/* Personal Details */}
                        <div className="col-span-2">
                            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                                <span className="w-1 h-4 bg-indigo-600 rounded-full"></span>
                                Personal Details
                            </h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-gray-50 rounded-xl p-4">
                                    <p className="text-xs font-medium text-gray-400 uppercase mb-1">Mobile Number</p>
                                    <p className="font-bold text-gray-800">{customer.profile?.mobileNumber || "N/A"}</p>
                                </div>
                                <div className="bg-gray-50 rounded-xl p-4">
                                    <p className="text-xs font-medium text-gray-400 uppercase mb-1">Date of Birth</p>
                                    <p className="font-bold text-gray-800">
                                        {customer.profile?.dob ? format(new Date(customer.profile.dob), "dd MMM yyyy") : "N/A"}
                                    </p>
                                </div>
                                <div className="bg-gray-50 rounded-xl p-4">
                                    <p className="text-xs font-medium text-gray-400 uppercase mb-1">Gender</p>
                                    <p className="font-bold text-gray-800 capitalize">{customer.profile?.gender || "N/A"}</p>
                                </div>
                                <div className="bg-gray-50 rounded-xl p-4">
                                    <p className="text-xs font-medium text-gray-400 uppercase mb-1">Occupation</p>
                                    <p className="font-bold text-gray-800 capitalize">{customer.profile?.occupation || "N/A"}</p>
                                </div>
                            </div>
                        </div>

                        {/* Stay Details */}
                        <div className="col-span-2">
                            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                                <span className="w-1 h-4 bg-amber-500 rounded-full"></span>
                                Stay Details
                            </h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-amber-50/50 border border-amber-100 rounded-xl p-4">
                                    <p className="text-xs font-bold text-amber-600 uppercase mb-1">Room Assignment</p>
                                    <p className="font-extrabold text-gray-900">
                                        {customer.bookings?.[0]?.bed?.room?.number || "Not Assigned"}
                                    </p>
                                </div>
                                <div className="bg-amber-50/50 border border-amber-100 rounded-xl p-4">
                                    <p className="text-xs font-bold text-amber-600 uppercase mb-1">Bed Assignment</p>
                                    <p className="font-extrabold text-gray-900">
                                        {customer.bookings?.[0]?.bed?.number ? `Bed ${customer.bookings[0].bed.number.split('-').pop()}` : "Not Assigned"}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Address & ID */}
                        <div className="col-span-2 md:col-span-1">
                            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                                <span className="w-1 h-4 bg-emerald-500 rounded-full"></span>
                                Address & ID
                            </h3>
                            <div className="space-y-4">
                                <div className="bg-gray-50 rounded-xl p-4">
                                    <p className="text-xs font-medium text-gray-400 uppercase mb-1">Address</p>
                                    <p className="font-bold text-gray-800 text-sm">{customer.profile?.permanentAddress || "N/A"}</p>
                                </div>
                                <div className="bg-gray-50 rounded-xl p-4">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <p className="text-xs font-medium text-gray-400 uppercase mb-1">ID Proof ({customer.profile?.idType})</p>
                                            <p className="font-bold text-gray-800 font-mono tracking-wide">{customer.profile?.idNumber || "N/A"}</p>
                                        </div>
                                        <ShieldCheck size={20} className="text-emerald-500" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Payment History Section */}
                        <div className="col-span-2 mt-4 border-t border-gray-100 pt-6">
                            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                                <span className="w-1 h-4 bg-blue-500 rounded-full"></span>
                                Recent Payments
                            </h3>
                            
                            {loading ? (
                                <div className="flex items-center justify-center p-6 bg-gray-50 rounded-2xl">
                                    <Loader2 size={20} className="text-indigo-600 animate-spin" />
                                </div>
                            ) : payments.length === 0 ? (
                                <div className="p-6 bg-gray-50 rounded-2xl text-center">
                                    <p className="text-xs font-bold text-gray-400">No payment records found.</p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {payments.slice(0, 5).map((payment) => (
                                        <div key={payment.id} className="bg-gray-50 p-4 rounded-2xl flex items-center justify-between border border-gray-100/50">
                                            <div className="flex items-center gap-3">
                                                <div className={`p-2 rounded-xl text-white ${
                                                    payment.status === 'SUCCESS' ? 'bg-emerald-500' :
                                                    payment.status === 'PENDING' ? 'bg-amber-500' :
                                                    'bg-red-500'
                                                }`}>
                                                    {payment.method === 'CASH' ? <IndianRupee size={16} /> : <CreditCard size={16} />}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-extrabold text-gray-900">₹{payment.amount}</p>
                                                    <div className="flex items-center gap-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-0.5">
                                                        <span>{format(new Date(payment.createdAt), "dd MMM yy")}</span>
                                                        <span>•</span>
                                                        <span>{payment.method || 'Online'}</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <span className={`text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-lg ${
                                                payment.status === 'SUCCESS' ? 'bg-emerald-100 text-emerald-700' :
                                                'bg-amber-100 text-amber-700'
                                            }`}>
                                                {payment.status}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="p-6 border-t border-gray-100 bg-gray-50 flex justify-end">
                    <button
                        onClick={() => setIsOpen(false)}
                        className="px-6 py-2.5 bg-gray-900 text-white rounded-xl font-bold text-sm shadow-lg hover:bg-gray-800 transition-all"
                    >
                        Close Profile
                    </button>
                </div>
            </div>
        </div>
    );
}
