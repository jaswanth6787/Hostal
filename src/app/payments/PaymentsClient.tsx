"use client";

import { useEffect, useState } from "react";
import { CreditCard, CheckCircle2, Download, Clock, ClipboardX, Loader2, Banknote, X, Home, SplitSquareHorizontal } from "lucide-react";
import { toast } from "react-hot-toast";
import axios from "axios";
import { format } from "date-fns";
import Script from "next/script";

// Add Razorpay window type
declare global {
    interface Window {
        Razorpay: any;
    }
}

export default function PaymentsClient() {
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [showMethodModal, setShowMethodModal] = useState(false);
    const [payMode, setPayMode] = useState<"full-cash" | "full-online" | "split" | null>(null);
    const [cashAmount, setCashAmount] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [selectedReceipt, setSelectedReceipt] = useState<any>(null);

    const fetchPayments = async () => {
        try {
            const response = await axios.get("/api/user/payments");
            setData(response.data.data);
        } catch (error) {
            console.error("Error fetching payments:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPayments();
        const params = new URLSearchParams(window.location.search);
        const status = params.get("status");
        if (status === "success") {
            toast.success("Online Payment Successful!");
            window.history.replaceState({}, document.title, window.location.pathname);
            fetchPayments();
        } else if (status === "failure") {
            toast.error("Payment Failed. Please try again.");
            window.history.replaceState({}, document.title, window.location.pathname);
        }
    }, []);

    const initiateOnline = async (amount: number) => {
        if (!pendingDue) return;
        try {
            toast.loading("Initiating secure checkout...", { id: "checkout" });

            // 1. Create order
            const orderRes = await axios.post("/api/payments/razorpay/create-order", {
                amount,
                paymentId: pendingDue.id
            });

            const { orderId } = orderRes.data;

            // 2. Initialize Razorpay options
            const options = {
                key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID, 
                amount: amount * 100, 
                currency: "INR",
                name: "Palani Grand",
                description: "Booking Payment",
                order_id: orderId,
                handler: async function (response: any) {
                    try {
                        toast.loading("Verifying payment...", { id: "verify" });
                        const verifyRes = await axios.post("/api/payments/razorpay/verify", {
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature,
                        });

                        if (verifyRes.data.success) {
                            toast.success("Payment successful!", { id: "verify" });
                            fetchPayments();
                        } else {
                            toast.error("Payment verification failed", { id: "verify" });
                        }
                    } catch (err) {
                        toast.error("Payment verification error", { id: "verify" });
                    }
                },
                prefill: {
                    name: "Customer", // Ideally map from user profile
                    email: "customer@example.com",
                    contact: "9999999999"
                },
                theme: {
                    color: "#4f46e5" // indigo-600
                }
            };

            const rzp = new window.Razorpay(options);
            
            rzp.on('payment.failed', function (response: any){
                toast.error("Payment failed or cancelled", { id: "checkout" });
            });

            toast.dismiss("checkout");
            rzp.open();

        } catch (error: any) {
            toast.dismiss("checkout");
            console.error(error);
            toast.error(error.response?.data?.error || "Payment Initiation Failed");
        }
    };

    const handleConfirm = async () => {
        if (!pendingDue || !payMode) return;
        setIsSubmitting(true);

        const totalAmount = parseFloat(pendingDue.amount);

        try {
            if (payMode === "full-cash") {
                // Mark entire payment as cash-requested
                await axios.post("/api/payments/cash-request", {
                    paymentId: pendingDue.id,
                    cashAmount: totalAmount,
                    onlineAmount: 0
                });
                toast.success("Full cash payment request sent to admin!");
                setShowMethodModal(false);
                fetchPayments();

            } else if (payMode === "full-online") {
                setShowMethodModal(false);
                await initiateOnline(totalAmount);

            } else if (payMode === "split") {
                const cash = parseFloat(cashAmount);
                if (!cashAmount || isNaN(cash) || cash <= 0 || cash >= totalAmount) {
                    toast.error(`Enter a valid cash amount between ₹1 and ₹${totalAmount - 1}`);
                    setIsSubmitting(false);
                    return;
                }
                const online = totalAmount - cash;

                // Split: Create a new cash-request record and reduce the existing payment
                await axios.post("/api/payments/cash-request", {
                    paymentId: pendingDue.id,
                    cashAmount: cash,
                    onlineAmount: online
                });
                toast.success(`₹${cash} cash request sent to admin. Pay ₹${online} online now.`);
                setShowMethodModal(false);
                fetchPayments();
                // Proceed immediately to online payment for the remaining amount
                await initiateOnline(online);
            }
        } catch (error: any) {
            toast.error(error.response?.data?.error || "Failed to process payment");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-20">
                <Loader2 className="w-10 h-10 text-indigo-600 animate-spin mb-4" />
                <p className="text-gray-500 font-medium">Loading your financial history...</p>
            </div>
        );
    }

    const { payments, pendingDue, metadata } = data || { payments: [], metadata: null };
    const successPayments = payments.filter((p: any) => p.status === "SUCCESS");
    const latestSuccess = successPayments[0];
    
    // Sum all successful payments from the same day as the latest one
    const lastPaidTotal = latestSuccess 
        ? successPayments
            .filter((p: any) => new Date(p.createdAt).toDateString() === new Date(latestSuccess.createdAt).toDateString())
            .reduce((sum: number, p: any) => sum + (p.amount || 0), 0)
        : 0;

    const totalDue = pendingDue ? parseFloat(pendingDue.amount) : 0;
    const cashVal = parseFloat(cashAmount) || 0;
    const onlineVal = payMode === "split" && cashVal > 0 ? Math.max(0, totalDue - cashVal) : 0;

    return (
        <div className="space-y-8">
            <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
            
            {/* Due Card */}
            <div className={`bg-white rounded-[2.5rem] p-8 lg:p-12 border shadow-xl relative overflow-hidden ${pendingDue ? 'border-amber-100 shadow-amber-100/20' : 'border-blue-100 shadow-blue-100/20'}`}>
                <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-10">
                    <div>
                        <p className={`text-xs font-bold uppercase tracking-widest mb-2 px-3 py-1 inline-block rounded-lg ${pendingDue ? 'bg-amber-50 text-amber-600' : 'bg-blue-50 text-blue-600'}`}>
                            {pendingDue ? "Due Now" : "Current Status"}
                        </p>
                        <h1 className="text-4xl font-extrabold text-gray-900 mb-4">
                            {pendingDue ? `₹${pendingDue.amount} Pending` : "No Pending Dues."}
                        </h1>
                        <p className="text-gray-500 font-medium">
                            {pendingDue ? `${pendingDue.type} - Please pay to confirm your stay.` : "You're all caught up for this month!"}
                        </p>
                        {pendingDue && (
                            <button
                                onClick={() => { setPayMode(null); setCashAmount(""); setShowMethodModal(true); }}
                                className="mt-6 px-8 py-3 bg-indigo-600 text-white rounded-xl font-bold text-sm shadow-xl shadow-indigo-100 hover:scale-[1.02] transition-all flex items-center gap-2"
                            >
                                <CreditCard size={18} /> Pay Now
                            </button>
                        )}
                    </div>
                    <div className="bg-emerald-50 p-8 rounded-3xl border border-emerald-100 text-center min-w-[200px]">
                        <p className="text-xs font-bold text-emerald-600 uppercase tracking-widest mb-1">Last Paid</p>
                        <div className="text-2xl font-extrabold text-gray-900">
                            {latestSuccess ? `₹${lastPaidTotal}` : "₹0"}
                        </div>
                        <p className="text-[10px] text-gray-400 font-bold mt-1">
                            {latestSuccess ? `Paid on ${format(new Date(latestSuccess.createdAt), "MMM dd")}` : "No payments yet"}
                        </p>
                    </div>
                </div>
                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 blur-3xl -z-0" />
            </div>

            {/* Transaction History */}
            <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
                <div className="p-8 border-b border-gray-50">
                    <h3 className="text-lg font-bold text-gray-900">Transaction History</h3>
                </div>
                <div className="overflow-x-auto">
                    {payments.length === 0 ? (
                        <div className="text-center py-20">
                            <ClipboardX className="mx-auto text-gray-200 mb-4" size={48} />
                            <p className="text-gray-400 font-medium">No transactions found</p>
                        </div>
                    ) : (
                        <table className="w-full">
                            <thead>
                                <tr className="text-left text-[10px] font-bold text-gray-400 uppercase tracking-widest border-b border-gray-50">
                                    <th className="px-8 py-5">Summary</th>
                                    <th className="px-8 py-5">Amount</th>
                                    <th className="px-8 py-5">Method</th>
                                    <th className="px-8 py-5">Status</th>
                                    <th className="px-8 py-5 text-right">Receipt</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50 text-sm">
                                {payments.map((payment: any) => (
                                    <tr key={payment.id} className="group hover:bg-gray-50/50 transition-colors">
                                        <td className="px-8 py-5">
                                            <p className="font-extrabold text-gray-900">
                                                {payment.bookingId ? "PG Rent & Deposit" : "Miscellaneous"}
                                            </p>
                                            {payment.rentAmount && payment.depositAmount && (
                                                <p className="text-xs text-gray-400 font-medium mt-0.5">
                                                    Rent ₹{payment.rentAmount} + Deposit ₹{payment.depositAmount}
                                                </p>
                                            )}
                                            <p className="text-xs text-gray-500 font-medium tracking-tight mt-0.5">
                                                {format(new Date(payment.createdAt), "MMM dd, yyyy • hh:mm a")}
                                            </p>
                                        </td>
                                        <td className="px-8 py-5">
                                            <span className="font-extrabold text-gray-900">₹{payment.amount}</span>
                                        </td>
                                        <td className="px-8 py-5">
                                            <div className={`inline-flex items-center gap-1.5 p-1 px-2 rounded font-bold text-[10px] uppercase ${payment.method === 'CASH' ? 'bg-orange-50 text-orange-600' : 'bg-indigo-50 text-indigo-600'}`}>
                                                {payment.method === 'CASH' ? <Banknote size={12} /> : <CreditCard size={12} />}
                                                {payment.method}
                                            </div>
                                        </td>
                                        <td className="px-8 py-5">
                                            <div className={`flex items-center gap-1.5 font-bold text-sm ${
                                                payment.status === 'SUCCESS' ? 'text-emerald-600' :
                                                payment.status === 'CASH_REQUESTED' ? 'text-orange-500' :
                                                'text-amber-600'
                                            }`}>
                                                {payment.status === 'SUCCESS' ? <CheckCircle2 size={14} /> : <Clock size={14} />}
                                                {payment.status === 'SUCCESS' ? 'Paid' :
                                                 payment.status === 'CASH_REQUESTED' ? 'Cash – Awaiting Admin' : 'Pending'}
                                            </div>
                                        </td>
                                        <td className="px-8 py-5 text-right">
                                            {payment.status === 'SUCCESS' && (
                                                <button 
                                                    onClick={() => setSelectedReceipt(payment)}
                                                    className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                                                >
                                                    <Download size={18} />
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            {/* ─── Receipt Modal ─── */}
            {selectedReceipt && (
                <div className="fixed inset-0 z-[500] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm print:bg-white print:p-0">
                    <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl relative overflow-hidden print:shadow-none print:w-full print:max-w-none flex flex-col max-h-[95vh]">
                        {/* Close button - more prominent */}
                        <button 
                            onClick={() => setSelectedReceipt(null)}
                            className="absolute top-4 right-4 z-[600] p-3 bg-gray-50 hover:bg-red-50 hover:text-red-500 rounded-full transition-all shadow-sm border border-gray-100 active:scale-90 print:hidden"
                        >
                            <X size={20} />
                        </button>

                        <div className="flex-1 overflow-y-auto print:overflow-visible">
                            <div className="p-10 relative" id="receipt-content">
                                {/* Watermark / PAID Stamp */}
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-12 opacity-[0.03] pointer-events-none select-none print:hidden">
                                    <CheckCircle2 size={400} className="text-emerald-600" />
                                </div>

                                {/* PAID Stamp - Visual */}
                                <div className="absolute top-40 right-10 -rotate-12 border-4 border-emerald-500/20 rounded-2xl px-4 py-1 text-emerald-500/30 font-black text-2xl tracking-tighter uppercase pointer-events-none select-none">
                                    PAID
                                </div>

                                {/* Receipt Header */}
                                <div className="text-center mb-10 pb-8 border-b-2 border-gray-100">
                                    <div className="inline-flex items-center gap-3 mb-4">
                                        <div className="bg-gray-900 p-2.5 rounded-2xl text-white shadow-xl">
                                            <Home size={28} />
                                        </div>
                                        <h2 className="text-3xl font-black text-gray-900 tracking-tighter uppercase leading-none">PALANI <span className="text-indigo-600">GRAND</span></h2>
                                    </div>
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.4em] mb-1">Accommodation Service Receipt</p>
                                    <p className="text-xs font-bold text-gray-400">Palani, Tamil Nadu, India</p>
                                </div>

                                {/* Bill Details Grid */}
                                <div className="grid grid-cols-2 gap-x-12 gap-y-8 mb-10 text-left">
                                    <div className="space-y-6">
                                        <div>
                                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 font-mono">Bill To</p>
                                            <p className="font-black text-gray-900 text-lg leading-tight">{metadata?.fullName}</p>
                                            <p className="text-xs font-bold text-gray-400 mt-1 uppercase tracking-tighter">Room {metadata?.roomNumber} • Bed {metadata?.bedNumber?.split('-').pop()}</p>
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 font-mono">Merchant</p>
                                            <p className="font-black text-gray-900">Palani Grand Management</p>
                                        </div>
                                    </div>
                                    <div className="text-right space-y-6">
                                        <div>
                                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 font-mono">Receipt No</p>
                                            <p className="font-extrabold text-gray-900 font-mono tracking-tighter">#{selectedReceipt.id.slice(-6).toUpperCase()}</p>
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 font-mono">Date Issued</p>
                                            <p className="font-extrabold text-gray-900">{format(new Date(selectedReceipt.createdAt), "dd MMM yyyy, hh:mm a")}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Main Bill Table */}
                                <div className="mb-10 text-left">
                                    <div className="border border-gray-100 rounded-2xl overflow-hidden shadow-sm">
                                        <div className="bg-gray-50 border-b border-gray-100 px-6 py-4 grid grid-cols-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                            <div className="col-span-2">Description</div>
                                            <div className="text-center">Method</div>
                                            <div className="text-right">Amount</div>
                                        </div>
                                        <div className="px-6 py-6 grid grid-cols-4 items-center gap-y-4">
                                            <div className="col-span-2">
                                                <p className="font-black text-gray-900 text-sm">
                                                    {selectedReceipt.bookingId ? "PG Monthly Rent & Deposit" : "Miscellaneous Charge"}
                                                </p>
                                                <p className="text-[10px] font-bold text-gray-400 uppercase mt-1">FOR STAY: {format(new Date(), "MMMM yyyy")}</p>
                                            </div>
                                            <div className="text-center">
                                                <span className="text-[10px] font-black text-indigo-600 bg-indigo-50 px-2 py-1 rounded-lg uppercase tracking-wider border border-indigo-100/50">
                                                    {selectedReceipt.method}
                                                </span>
                                            </div>
                                            <div className="text-right font-black text-gray-900 text-sm">₹{selectedReceipt.amount}</div>
                                        </div>
                                        <div className="px-6 py-5 bg-indigo-600 grid grid-cols-4 items-center">
                                            <div className="col-span-3 text-white text-[10px] font-black uppercase tracking-[0.2em] text-left">Total Amount Collected</div>
                                            <div className="text-right text-white font-black text-xl tracking-tighter">₹{selectedReceipt.amount}</div>
                                        </div>
                                    </div>
                                </div>

                                {/* Reference Information */}
                                <div className="grid grid-cols-2 items-center gap-8 text-xs text-left">
                                    <div className="space-y-1">
                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest font-mono">Digital ID</p>
                                        <p className="font-mono text-gray-500 break-all leading-tight">
                                            {selectedReceipt.razorpayPaymentId || selectedReceipt.id}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <div className="inline-block border-2 border-emerald-500/20 bg-emerald-50/30 px-4 py-2 rounded-xl text-emerald-600 font-black uppercase tracking-widest text-[10px]">
                                            Transaction Successful
                                        </div>
                                    </div>
                                </div>

                                {/* Final Note */}
                                <div className="mt-12 text-center">
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em] mb-2 px-10 leading-relaxed">
                                        This receipt is an electronic record of your payment. No physical signature is required.
                                    </p>
                                    <div className="h-1 w-20 bg-gray-100 mx-auto rounded-full" />
                                </div>
                            </div>

                            {/* Print Action - hidden on print */}
                            <div className="p-10 pt-0 print:hidden text-center sticky bottom-0 bg-white border-t border-gray-50">
                                <button 
                                    onClick={() => window.print()}
                                    className="w-full bg-gray-900 text-white py-4 rounded-2xl font-black text-sm hover:bg-gray-800 transition-all flex items-center justify-center gap-3 shadow-2xl shadow-gray-200 border-2 border-transparent active:scale-95 duration-200"
                                >
                                    <Download size={18} /> Download / Print Official Receipt
                                </button>
                                <p className="mt-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center justify-center gap-2">
                                    <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" /> Official Computer-Generated Document
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Payment Method Modal */}
            {showMethodModal && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowMethodModal(false)} />
                    <div className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl p-8 animate-in zoom-in-95 duration-200">
                        <div className="flex justify-between items-center mb-2">
                            <h3 className="text-xl font-extrabold text-gray-900">Choose Payment Method</h3>
                            <button onClick={() => setShowMethodModal(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                                <X size={20} className="text-gray-400" />
                            </button>
                        </div>
                        <p className="text-sm text-gray-500 mb-6">
                            Total due: <span className="font-extrabold text-gray-900">₹{pendingDue?.amount}</span>
                        </p>

                        <div className="space-y-3 mb-6">
                            {/* Full Online */}
                            <button
                                onClick={() => setPayMode("full-online")}
                                className={`w-full flex items-center gap-4 p-4 border-2 rounded-2xl transition-all text-left ${payMode === "full-online" ? "border-indigo-500 bg-indigo-50" : "border-gray-100 bg-gray-50 hover:border-indigo-200"}`}
                            >
                                <div className="w-10 h-10 bg-indigo-600 text-white rounded-xl flex items-center justify-center shadow-lg shadow-indigo-100">
                                    <CreditCard size={18} />
                                </div>
                                <div>
                                    <p className="font-extrabold text-gray-900 text-sm">Full Online Payment</p>
                                    <p className="text-xs text-gray-500">Pay ₹{pendingDue?.amount} via UPI / Card</p>
                                </div>
                            </button>

                            {/* Full Cash */}
                            <button
                                onClick={() => setPayMode("full-cash")}
                                className={`w-full flex items-center gap-4 p-4 border-2 rounded-2xl transition-all text-left ${payMode === "full-cash" ? "border-orange-500 bg-orange-50" : "border-gray-100 bg-gray-50 hover:border-orange-200"}`}
                            >
                                <div className="w-10 h-10 bg-orange-500 text-white rounded-xl flex items-center justify-center shadow-lg shadow-orange-100">
                                    <Banknote size={18} />
                                </div>
                                <div>
                                    <p className="font-extrabold text-gray-900 text-sm">Full Cash Payment</p>
                                    <p className="text-xs text-gray-500">Pay ₹{pendingDue?.amount} in cash to admin</p>
                                </div>
                            </button>

                            {/* Split */}
                            <button
                                onClick={() => setPayMode("split")}
                                className={`w-full flex items-center gap-4 p-4 border-2 rounded-2xl transition-all text-left ${payMode === "split" ? "border-violet-500 bg-violet-50" : "border-gray-100 bg-gray-50 hover:border-violet-200"}`}
                            >
                                <div className="w-10 h-10 bg-violet-600 text-white rounded-xl flex items-center justify-center shadow-lg shadow-violet-100">
                                    <SplitSquareHorizontal size={18} />
                                </div>
                                <div>
                                    <p className="font-extrabold text-gray-900 text-sm">Split: Cash + Online</p>
                                    <p className="text-xs text-gray-500">Pay part in cash, rest via UPI / Card</p>
                                </div>
                            </button>
                        </div>

                        {/* Cash amount input for split */}
                        {payMode === "split" && (
                            <div className="mb-5 p-4 bg-violet-50 rounded-2xl border border-violet-100 space-y-3">
                                <div>
                                    <label className="text-xs font-bold text-violet-700 uppercase tracking-widest block mb-1.5">Cash Amount (₹)</label>
                                    <input
                                        type="number"
                                        min={1}
                                        max={totalDue - 1}
                                        value={cashAmount}
                                        onChange={e => setCashAmount(e.target.value)}
                                        placeholder={`Enter 1 – ₹${totalDue - 1}`}
                                        className="w-full bg-white rounded-xl px-4 py-3 font-bold text-sm outline-none focus:ring-2 focus:ring-violet-200 border border-violet-100"
                                    />
                                </div>
                                {cashVal > 0 && cashVal < totalDue && (
                                    <div className="flex justify-between text-xs font-bold text-violet-700">
                                        <span>🏦 Cash to Admin: ₹{cashVal}</span>
                                        <span>💳 Online Now: ₹{onlineVal}</span>
                                    </div>
                                )}
                            </div>
                        )}

                        <button
                            onClick={handleConfirm}
                            disabled={!payMode || isSubmitting}
                            className="w-full py-4 bg-indigo-600 text-white rounded-xl font-bold text-sm hover:bg-indigo-700 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            {isSubmitting ? "Processing..." :
                             payMode === "full-online" ? "Continue to Online Payment →" :
                             payMode === "full-cash" ? "Send Cash Request to Admin" :
                             payMode === "split" ? "Confirm Split Payment" :
                             "Select a Payment Method"}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
