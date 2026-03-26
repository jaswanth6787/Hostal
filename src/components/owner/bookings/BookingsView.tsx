"use client";

import { useState, useEffect } from "react";
import { Filter, Search, CheckCircle2, XCircle, Eye, Loader2, ClipboardX } from "lucide-react";
import { format } from "date-fns";
import { BookingModals } from "@/components/owner/bookings/BookingModals";
import axios from "axios";
import { toast } from "react-hot-toast";

interface BookingsViewProps {
    initialBookings: any[];
    infrastructure: any[];
}

export default function BookingsView({ initialBookings, infrastructure }: BookingsViewProps) {
    const [bookings, setBookings] = useState(initialBookings);
    const [loading, setLoading] = useState(false);
    const [filterStatus, setFilterStatus] = useState("PENDING");
    const [searchTerm, setSearchTerm] = useState("");
    
    const [detailsBooking, setDetailsBooking] = useState<any>(null);
    const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
    const [selectedBooking, setSelectedBooking] = useState<any>(null);

    const fetchBookings = async (status: string) => {
        try {
            setLoading(true);
            const response = await axios.get(`/api/owner/bookings?status=${status}`);
            setBookings(response.data.data);
        } catch (error) {
            console.error("Error fetching bookings:", error);
            toast.error("Failed to load bookings");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBookings(filterStatus);
    }, [filterStatus]);

    const filteredBookings = bookings.filter((b: any) => 
        (b.user?.profile?.fullName || b.user?.name || "").toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleApprove = (booking: any) => {
        setSelectedBooking(booking);
        setIsAssignModalOpen(true);
    };

    return (
        <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
            <div className="p-4 md:p-8 border-b border-gray-50 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-center gap-4 bg-gray-50 px-4 py-2 rounded-xl">
                    <Search size={18} className="text-gray-400" />
                    <input 
                        type="text" 
                        placeholder="Search customer name..." 
                        className="bg-transparent border-none outline-none text-sm font-medium w-full md:w-64"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
                    <div className="flex p-1 bg-gray-50 rounded-xl font-bold text-xs uppercase tracking-wider text-gray-500 w-full md:w-auto overflow-x-auto">
                        {["PENDING", "CONFIRMED", "REJECTED"].map(s => (
                            <button 
                                key={s} 
                                onClick={() => setFilterStatus(s)} 
                                className={`flex-1 md:flex-none px-4 py-2 rounded-lg shadow-sm transition-all whitespace-nowrap ${filterStatus === s ? 'bg-white text-indigo-600' : 'hover:text-gray-900'}`}
                            >
                                {s.charAt(0) + s.slice(1).toLowerCase()}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="overflow-x-auto">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20">
                        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin mb-4" />
                        <p className="text-gray-500 font-medium">Loading bookings...</p>
                    </div>
                ) : filteredBookings.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-center">
                        <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                            <ClipboardX className="w-10 h-10 text-gray-300" />
                        </div>
                        <h3 className="text-lg font-bold text-gray-900">No {filterStatus} Bookings</h3>
                        <p className="text-gray-500 max-w-xs mx-auto mt-2">There are no current booking requests with this status.</p>
                    </div>
                ) : (
                    <table className="w-full">
                        <thead>
                            <tr className="text-left text-xs font-bold text-gray-400 uppercase tracking-widest border-b border-gray-50">
                                <th className="px-8 py-5 min-w-[200px]">Customer Info</th>
                                <th className="px-8 py-5 min-w-[150px]">Requested On</th>
                                <th className="px-8 py-5 min-w-[150px]">Occupation</th>
                                <th className="px-8 py-5 text-right min-w-[200px]">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 text-sm">
                            {filteredBookings.map((booking: any) => (
                                <tr key={booking.id} className="hover:bg-gray-50/50 transition-colors group">
                                    <td className="px-8 py-5">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-lg uppercase shrink-0">
                                                {booking.user.profile?.fullName?.[0] || booking.user.name?.[0] || 'U'}
                                            </div>
                                            <div>
                                                <p className="font-extrabold text-gray-900 whitespace-nowrap">{booking.user.profile?.fullName || booking.user.name}</p>
                                                <p className="text-xs text-gray-500 font-medium">{booking.user.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-5">
                                        <p className="font-bold text-gray-700 whitespace-nowrap">{format(new Date(booking.createdAt), "MMM dd, yyyy")}</p>
                                        <p className="text-xs text-gray-400 font-medium">{format(new Date(booking.createdAt), "hh:mm p")}</p>
                                    </td>
                                    <td className="px-8 py-5">
                                        <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-lg text-[10px] font-bold uppercase tracking-wider whitespace-nowrap">
                                            {booking.user.profile?.occupation || "Customer"}
                                        </span>
                                        <p className="text-xs text-gray-400 mt-1 font-medium whitespace-nowrap">{booking.user.profile?.collegeOrCompany || "N/A"}</p>
                                    </td>
                                    <td className="px-8 py-5">
                                        <div className="flex justify-end gap-2">
                                            <button
                                                onClick={() => setDetailsBooking(booking)}
                                                className="bg-gray-50 text-gray-600 px-3 py-2 rounded-xl text-xs font-bold hover:bg-indigo-50 hover:text-indigo-600 transition-all flex items-center gap-1.5 whitespace-nowrap"
                                            >
                                                <Eye size={13} /> Details
                                            </button>
                                            {booking.status === 'PENDING' && (
                                                <>
                                                    <button
                                                        onClick={() => handleApprove(booking)}
                                                        className="bg-emerald-50 text-emerald-600 px-4 py-2 rounded-xl text-xs font-bold hover:bg-emerald-600 hover:text-white transition-all flex items-center gap-2 whitespace-nowrap"
                                                    >
                                                        <CheckCircle2 size={14} /> Approve
                                                    </button>
                                                    <button className="bg-red-50 text-red-600 px-3 py-2 rounded-xl text-xs font-bold hover:bg-red-600 hover:text-white transition-all">
                                                        <XCircle size={14} />
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            <BookingModals 
                detailsBooking={detailsBooking}
                setDetailsBooking={setDetailsBooking}
                isAssignModalOpen={isAssignModalOpen}
                setIsAssignModalOpen={setIsAssignModalOpen}
                selectedBooking={selectedBooking}
                infrastructure={infrastructure}
                onSuccess={() => fetchBookings(filterStatus)}
                handleApprove={handleApprove}
            />
        </div>
    );
}
