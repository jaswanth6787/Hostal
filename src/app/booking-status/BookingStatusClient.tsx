"use client";

import { useEffect, useState } from "react";
import CustomerLayout from "@/app/components/customer/CustomerLayout";
import { Clock, CheckCircle2, Bed, Home, IndianRupee, ShieldAlert, Loader2, CreditCard } from "lucide-react";
import axios from "axios";
import Link from "next/link";

export default function BookingStatusClient() {
    const [booking, setBooking] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStatus = async () => {
            try {
                const response = await axios.get("/api/user/booking-status");
                setBooking(response.data.data);
            } catch (error) {
                console.error("Error fetching booking status:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchStatus();
    }, []);

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-20">
                <Loader2 className="w-10 h-10 text-indigo-600 animate-spin mb-4" />
                <p className="text-gray-500 font-medium tracking-tight">Updating your booking status...</p>
            </div>
        );
    }

    if (!booking) {
        return (
            <div className="bg-white rounded-[2rem] p-12 text-center border border-gray-100 shadow-sm">
                <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Home className="text-gray-300" size={32} />
                </div>
                <h2 className="text-2xl font-extrabold text-gray-900 mb-2">No Active Bookings</h2>
                <p className="text-gray-500 max-w-sm mx-auto mb-8 font-medium">You haven't requested a room yet. Start your journey with Palani Grand today!</p>
                <Link href="/rooms" className="px-8 py-4 bg-indigo-600 text-white rounded-2xl font-extrabold shadow-xl shadow-indigo-100 hover:scale-105 transition-all">
                    Browse Rooms
                </Link>
            </div>
        );
    }

    const isPending = booking.status === "PENDING";
    const isApproved = booking.status === "APPROVED";
    const isConfirmed = booking.status === "CONFIRMED";

    return (
        <div className="space-y-8">
            <div className="bg-white rounded-[2.5rem] p-8 lg:p-12 border border-gray-100 shadow-sm relative overflow-hidden">
                <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-10">
                    <div className="text-center md:text-left">
                        <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold mb-6 ${isConfirmed ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                            }`}>
                            {isConfirmed ? <CheckCircle2 size={14} /> : <Clock size={14} />}
                            <span>{isConfirmed ? "Booking Confirmed" : isApproved ? "Ready for Payment" : "Request Under Review"}</span>
                        </div>
                        <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight leading-tight mb-4">
                            {isConfirmed ? "Welcome Home! \n Your stay is confirmed." :
                                isApproved ? "Great News! \n We've assigned your room." :
                                    "Everything looks good! \n We're processing it."}
                        </h1>
                        <p className="text-gray-500 max-w-md font-medium leading-relaxed">
                            {isConfirmed ? "Your room is ready for check-in. Please contact the front desk on arrival." :
                                isApproved ? "Please complete the security deposit payment to secure your bed." :
                                    "Our manager is currently verifying your details. You will receive an email once a room is assigned to you."}
                        </p>
                    </div>
                    <div className="w-64 aspect-square bg-gray-50 rounded-3xl border-4 border-white shadow-xl flex flex-col items-center justify-center gap-4 relative overflow-hidden">
                        {isApproved || isConfirmed ? (
                            <>
                                <div className="w-20 h-20 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center">
                                    <Bed size={40} />
                                </div>
                                <div className="text-center">
                                    <p className="text-xs font-bold text-gray-400 tracking-widest uppercase mb-1">Assigned Room</p>
                                    <p className="text-2xl font-extrabold text-gray-900">{booking.bed?.room?.number}-{booking.bed?.number.split('-')[1]}</p>
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="w-20 h-20 bg-amber-100 text-amber-600 rounded-2xl flex items-center justify-center animate-pulse">
                                    <Clock size={40} />
                                </div>
                                <p className="font-extrabold text-gray-900">Checking Availability</p>
                            </>
                        )}
                    </div>
                </div>
                <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/5 blur-[100px] -z-0" />
            </div>

            <div className="grid md:grid-cols-2 gap-8">
                <div className="bg-white rounded-[2rem] p-8 border border-gray-100 shadow-sm">
                    <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                        <ShieldAlert size={20} className="text-indigo-600" />
                        Booking Step-by-Step
                    </h3>
                    <div className="space-y-6">
                        <StepItem active checked title="Form Submission" desc="Your booking request has been received." />
                        <StepItem active={!isPending} checked={isApproved || isConfirmed} title="Owner Approval" desc="Manager is verifying your ID and occupation." />
                        <StepItem active={isApproved || isConfirmed} checked={isConfirmed} title="Payment & Check-in" desc="Pay the first month's rent to confirm your stay." />
                    </div>
                </div>

                <div className="bg-gray-900 text-white rounded-[2rem] p-8 shadow-2xl relative overflow-hidden">
                    <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                        <IndianRupee size={20} className="text-indigo-400" />
                        Payment Summary
                    </h3>
                    <div className="space-y-4 mb-10">
                        <div className="flex justify-between items-center text-gray-400 text-sm font-medium">
                            <span>Monthly Rent</span>
                            <span className="text-white font-bold">{isPending ? "TBD" : `₹${booking.rentAmount}`}</span>
                        </div>
                        <div className="flex justify-between items-center text-gray-400 text-sm font-medium">
                            <span>Security Deposit</span>
                            <span className="text-white font-bold">₹2,000</span>
                        </div>
                        <div className="pt-4 border-t border-white/10 flex justify-between items-center">
                            <span className="font-bold">Total {isConfirmed ? "Paid" : "Payable"}</span>
                            <span className="text-2xl font-extrabold text-indigo-400">
                                {isPending ? "---" : `₹${booking.rentAmount + 2000}`}
                            </span>
                        </div>
                    </div>

                    {isApproved ? (
                        <Link
                            href="/payments"
                            className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-extrabold flex items-center justify-center gap-2 hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-500/20"
                        >
                            <CreditCard size={18} /> Pay Now to Confirm
                        </Link>
                    ) : isConfirmed ? (
                        <button disabled className="w-full bg-emerald-600/20 text-emerald-400 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 cursor-default border border-emerald-500/20">
                            <CheckCircle2 size={18} /> Payment Completed
                        </button>
                    ) : (
                        <button disabled className="w-full bg-white/10 text-gray-500 py-4 rounded-2xl font-bold cursor-not-allowed">
                            Awaiting Approval
                        </button>
                    )}
                    <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-indigo-500/20 blur-3xl" />
                </div>
            </div>
        </div>
    );
}

function StepItem({ active, checked, title, desc }: any) {
    return (
        <div className={`flex gap-4 ${active ? 'opacity-100' : 'opacity-40'}`}>
            <div className={`w-8 h-8 rounded-full border-4 flex items-center justify-center flex-shrink-0 ${checked ? 'bg-green-600 border-green-100 text-white' : 'border-gray-100 bg-white text-gray-300'}`}>
                {checked ? <CheckCircle2 size={16} /> : <div className="w-2 h-2 rounded-full bg-current" />}
            </div>
            <div>
                <h4 className={`text-sm font-extrabold ${checked ? 'text-gray-900' : 'text-gray-500'}`}>{title}</h4>
                <p className="text-xs text-gray-400 font-medium mt-0.5">{desc}</p>
            </div>
        </div>
    );
}
