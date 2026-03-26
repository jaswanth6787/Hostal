"use client";

import { useEffect, useState } from "react";
import {
    Search, Calendar, User, Download, Printer,
    FileText, Loader2, Filter, ChevronRight,
    CheckCircle2, AlertCircle, IndianRupee
} from "lucide-react";
import axios from "axios";
import { format } from "date-fns";
import { toast } from "react-hot-toast";

export default function InvoicesPage() {
    const [customers, setCustomers] = useState<any[]>([]);
    const [selectedCustomerId, setSelectedCustomerId] = useState("");
    const [startDate, setStartDate] = useState(format(new Date(), "yyyy-MM-01"));
    const [endDate, setEndDate] = useState(format(new Date(), "yyyy-MM-dd"));
    const [invoiceData, setInvoiceData] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [customersLoading, setCustomersLoading] = useState(true);

    // Fetch customers list for dropdown
    useEffect(() => {
        const fetchCustomers = async () => {
            try {
                const response = await axios.get("/api/owner/customers");
                const customerData = response.data.data;
                setCustomers(customerData);
                if (customerData.length > 0) {
                    setSelectedCustomerId(customerData[0].id);
                }
            } catch (error) {
                console.error("Error fetching customers:", error);
                toast.error("Failed to load customers list");
            } finally {
                setCustomersLoading(false);
            }
        };
        fetchCustomers();
    }, []);

    const handleGenerateInvoice = async () => {
        if (!selectedCustomerId) {
            toast.error("Please select a customer");
            return;
        }

        setLoading(true);
        try {
            const response = await axios.get("/api/owner/invoices", {
                params: {
                    customerId: selectedCustomerId,
                    startDate,
                    endDate
                }
            });
            setInvoiceData(response.data.data);
            toast.success("Invoice generated successfully");
        } catch (error) {
            console.error("Error generating invoice:", error);
            toast.error("Failed to generate invoice");
        } finally {
            setLoading(false);
        }
    };

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="space-y-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Generate Invoices</h1>
                    <p className="text-gray-500 text-sm mt-1">Select customer and date range to create a detailed bill.</p>
                </div>
            </div>

            {/* Selection Controls */}
            <div className="bg-white p-6 md:p-8 rounded-[2rem] border border-gray-100 shadow-sm">
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6 items-end">
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-400 uppercase tracking-wider px-1">Customer</label>
                        <div className="relative">
                            <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                            <select
                                value={selectedCustomerId}
                                onChange={(e) => setSelectedCustomerId(e.target.value)}
                                className="w-full bg-gray-50 border-none rounded-2xl pl-11 pr-4 py-3 text-sm font-medium focus:ring-4 focus:ring-blue-50 outline-none transition-all appearance-none"
                            >
                                {customersLoading ? (
                                    <option>Loading...</option>
                                ) : (
                                    customers.map(c => (
                                        <option key={c.id} value={c.id}>
                                            {c.profile?.fullName || c.name}
                                        </option>
                                    ))
                                )}
                            </select>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-400 uppercase tracking-wider px-1">Start Date</label>
                        <div className="relative">
                            <Calendar size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                className="w-full bg-gray-50 border-none rounded-2xl pl-11 pr-4 py-3 text-sm font-medium focus:ring-4 focus:ring-blue-50 outline-none transition-all"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-400 uppercase tracking-wider px-1">End Date</label>
                        <div className="relative">
                            <Calendar size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                                type="date"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                className="w-full bg-gray-50 border-none rounded-2xl pl-11 pr-4 py-3 text-sm font-medium focus:ring-4 focus:ring-blue-50 outline-none transition-all"
                            />
                        </div>
                    </div>

                    <button
                        onClick={handleGenerateInvoice}
                        disabled={loading}
                        className="bg-blue-600 text-white px-6 py-3.5 rounded-2xl font-bold text-sm hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                        {loading ? <Loader2 size={18} className="animate-spin" /> : <FileText size={18} />}
                        Generate Invoice
                    </button>
                </div>
            </div>

            {/* Invoice Preview */}
            {invoiceData ? (
                <div id="invoice-bill" className="bg-white rounded-[2rem] border border-gray-100 shadow-xl overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
                    {/* Invoice Header */}
                    <div className="bg-blue-600 p-8 md:p-12 text-white flex flex-col md:flex-row justify-between gap-8">
                        <div>
                            <div className="flex items-center gap-3 mb-6">
                                <div className="p-2 bg-white/20 rounded-xl">
                                    <IndianRupee size={24} />
                                </div>
                                <h2 className="text-2xl font-black tracking-tight">PALANI GRAND</h2>
                            </div>
                            <div className="space-y-1 text-blue-50/80 text-sm">
                                <p>Opposite DLF Cyber City</p>
                                <p>Madhapur, Hyderabad - 500081</p>
                                <p>Phone: +91 99887 76655</p>
                            </div>
                        </div>
                        <div className="text-right flex flex-col justify-end">
                            <h3 className="text-4xl font-extrabold mb-2 text-white/90">INVOICE</h3>
                            <p className="text-blue-100/60 font-medium">#{Math.random().toString(36).substr(2, 9).toUpperCase()}</p>
                            <p className="text-blue-100/60 font-medium mt-1">Generated: {format(new Date(), "MMM dd, yyyy")}</p>
                        </div>
                    </div>

                    <div className="p-8 md:p-12 space-y-10">
                        {/* Customer & Range Info */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 border-b border-gray-50 pb-10">
                            <div>
                                <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">BILL TO</h4>
                                <p className="text-xl font-bold text-gray-900">{invoiceData.customer.profile?.fullName || invoiceData.customer.name}</p>
                                <p className="text-gray-500 text-sm mt-1">{invoiceData.customer.email}</p>
                                <p className="text-gray-500 text-sm">{invoiceData.customer.profile?.mobileNumber}</p>
                            </div>
                            <div className="md:text-right">
                                <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">INVOICE PERIOD</h4>
                                <div className="flex md:justify-end items-center gap-2 text-gray-900 font-bold">
                                    <span>{format(new Date(invoiceData.range.start), "MMM dd, yyyy")}</span>
                                    <ChevronRight size={16} className="text-gray-300" />
                                    <span>{format(new Date(invoiceData.range.end), "MMM dd, yyyy")}</span>
                                </div>
                                <p className="text-blue-600 text-xs font-bold mt-2 uppercase">Palani Grand Madhapur</p>
                            </div>
                        </div>

                        {/* Items Table */}
                        <div>
                            <table className="w-full">
                                <thead>
                                    <tr className="text-left text-[10px] font-bold text-gray-400 uppercase tracking-widest border-b border-gray-100">
                                        <th className="pb-4">Description</th>
                                        <th className="pb-4 text-center">Duration</th>
                                        <th className="pb-4 text-right">Amount</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {invoiceData.bookings.map((booking: any) => (
                                        <tr key={booking.id}>
                                            <td className="py-6">
                                                <p className="font-bold text-gray-900">Hostel Rent - Room {booking.bed?.room?.number}</p>
                                                <p className="text-xs text-gray-500 mt-1">
                                                    Bed {booking.bed?.number.split('-').pop()} • {booking.bed?.room?.type}
                                                </p>
                                            </td>
                                            <td className="py-6 text-center">
                                                <span className="bg-gray-50 px-3 py-1 rounded-lg text-xs font-bold text-gray-600">
                                                    {booking.daysInRange} Days
                                                </span>
                                            </td>
                                            <td className="py-6 text-right font-bold text-gray-900">
                                                ₹{booking.estimatedRent.toLocaleString()}
                                            </td>
                                        </tr>
                                    ))}
                                    {invoiceData.payments.map((payment: any) => (
                                        <tr key={payment.id} className="text-emerald-600">
                                            <td className="py-6">
                                                <p className="font-bold">Payment Received (Success)</p>
                                                <p className="text-xs opacity-70 mt-1">
                                                    via {payment.method} • {format(new Date(payment.createdAt), "MMM dd")}
                                                </p>
                                            </td>
                                            <td className="py-6 text-center">
                                                <CheckCircle2 size={16} className="mx-auto" />
                                            </td>
                                            <td className="py-6 text-right font-bold">
                                                - ₹{payment.amount.toLocaleString()}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Final Calculation */}
                        <div className="flex justify-end pt-6 border-t border-gray-100">
                            <div className="w-full md:w-80 space-y-4">
                                <div className="flex justify-between text-sm text-gray-500 px-4">
                                    <span>Subtotal</span>
                                    <span className="font-bold">₹{invoiceData.summary.totalEstimatedRent.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between text-sm text-emerald-600 px-4">
                                    <span>Total Payments</span>
                                    <span className="font-bold">- ₹{invoiceData.summary.totalPaid.toLocaleString()}</span>
                                </div>
                                <div className="bg-blue-50 p-6 rounded-2xl flex justify-between items-center text-blue-900">
                                    <span className="text-xs font-bold uppercase tracking-widest">Balance Due</span>
                                    <span className="text-2xl font-black">₹{invoiceData.summary.balance.toLocaleString()}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="bg-gray-50 p-8 flex justify-between items-center no-print">
                        <div className="flex items-center gap-2 text-gray-400 text-xs font-medium uppercase tracking-tighter">
                            <AlertCircle size={14} />
                            * Balance calculated based on daily pro-rata rent.
                        </div>
                        <div className="flex gap-4">
                            <button className="flex items-center gap-2 px-6 py-2.5 bg-white border border-gray-200 text-gray-600 rounded-xl font-bold text-sm hover:bg-gray-100 transition-all">
                                <Download size={18} /> Download
                            </button>
                            <button
                                onClick={handlePrint}
                                className="flex items-center gap-2 px-8 py-2.5 bg-blue-600 text-white rounded-xl font-bold text-sm hover:bg-blue-700 transition-all shadow-lg shadow-blue-100"
                            >
                                <Printer size={18} /> Print
                            </button>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="bg-white rounded-[2rem] border border-gray-100 border-dashed p-20 flex flex-col items-center justify-center text-center">
                    <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
                        <FileText className="w-10 h-10 text-gray-200" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900">No Invoice Generated</h3>
                    <p className="text-gray-400 max-w-xs mx-auto mt-2">
                        Select a customer and date range to preview the invoice here.
                    </p>
                </div>
            )}

            <style jsx global>{`
                @media print {
                    .no-print {
                        display: none !important;
                    }
                    body {
                        background: white !important;
                    }
                    #invoice-bill {
                        box-shadow: none !important;
                        border: none !important;
                        width: 100% !important;
                        position: absolute;
                        left: 0;
                        top: 0;
                    }
                    nav, header {
                        display: none !important;
                    }
                }
            `}</style>
        </div>
    );
}
