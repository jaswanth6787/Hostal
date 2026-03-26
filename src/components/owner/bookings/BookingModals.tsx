"use client";

import { useState, useEffect } from "react";
import { XCircle, User, Phone, MapPin, Briefcase, Fingerprint, Users, Calendar, Clock, CreditCard, IndianRupee, Bed, Home, Loader2, CheckCircle2 } from "lucide-react";
import { format } from "date-fns";
import axios from "axios";
import { toast } from "react-hot-toast";

interface BookingModalsProps {
    detailsBooking: any;
    setDetailsBooking: (b: any) => void;
    isAssignModalOpen: boolean;
    setIsAssignModalOpen: (open: boolean) => void;
    selectedBooking: any;
    infrastructure: any[];
    onSuccess: () => void;
    handleApprove: (b: any) => void;
}

export function BookingModals({
    detailsBooking,
    setDetailsBooking,
    isAssignModalOpen,
    setIsAssignModalOpen,
    selectedBooking,
    infrastructure,
    onSuccess,
    handleApprove
}: BookingModalsProps) {
    const [customerPayments, setCustomerPayments] = useState<any[]>([]);
    const [isLoadingPayments, setIsLoadingPayments] = useState(false);

    // Assignment state
    const [selectedFloor, setSelectedFloor] = useState<any>(null);
    const [selectedRoom, setSelectedRoom] = useState<any>(null);
    const [selectedBed, setSelectedBed] = useState<any>(null);
    const [customRent, setCustomRent] = useState<number>(0);
    const [isAssigning, setIsAssigning] = useState(false);

    useEffect(() => {
        if (detailsBooking) {
            fetchCustomerPayments(detailsBooking.id);
        } else {
            setCustomerPayments([]);
        }
    }, [detailsBooking]);

    useEffect(() => {
        if (isAssignModalOpen && selectedBooking) {
            setCustomRent(selectedBooking.rentAmount || 0);
            
            // Try to pre-select requested room if it exists
            const requestedRoomId = selectedBooking.bed?.room?.id;
            if (requestedRoomId && infrastructure.length > 0) {
                const floor = infrastructure.find(f => f.rooms.some((r: any) => r.id === requestedRoomId));
                if (floor) {
                    setSelectedFloor(floor);
                    const room = floor.rooms.find((r: any) => r.id === requestedRoomId);
                    setSelectedRoom(room);
                    setSelectedBed(null);
                    return;
                }
            }
            setSelectedFloor(null);
            setSelectedRoom(null);
            setSelectedBed(null);
        }
    }, [isAssignModalOpen, selectedBooking, infrastructure]);

    const fetchCustomerPayments = async (bookingId: string) => {
        try {
            setIsLoadingPayments(true);
            const response = await axios.get(`/api/owner/customers/${bookingId}/payments`);
            setCustomerPayments(response.data.data);
        } catch (error) {
            console.error("Error fetching payments:", error);
        } finally {
            setIsLoadingPayments(false);
        }
    };

    const handleConfirmAssignment = async () => {
        if (!selectedBed) { toast.error("Please select a bed"); return; }
        try {
            setIsAssigning(true);
            await axios.post("/api/owner/bookings/assign", {
                bookingId: selectedBooking.id,
                bedId: selectedBed.id,
                rentAmount: customRent
            });
            toast.success("Room assigned and customer notified!");
            setIsAssignModalOpen(false);
            onSuccess();
        } catch (error: any) {
            console.error("Assignment error:", error);
            toast.error(error.response?.data?.error || "Failed to assign room");
        } finally {
            setIsAssigning(false);
        }
    };

    const profile = detailsBooking?.user?.profile;

    return (
        <>
            {/* ─── Customer Details Slide-out ─── */}
            {detailsBooking && (
                <div className="fixed inset-0 z-[100] flex justify-end">
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setDetailsBooking(null)} />
                    <div className="relative w-full max-w-md bg-white h-full shadow-2xl animate-in slide-in-from-right duration-300 overflow-y-auto">
                        <div className="p-8">
                            <div className="flex justify-between items-center mb-8 pb-6 border-b border-gray-100">
                                <div>
                                    <h2 className="text-2xl font-extrabold text-gray-900">Customer Details</h2>
                                    <p className="text-sm text-gray-400 font-medium mt-0.5">Full profile information</p>
                                </div>
                                <button onClick={() => setDetailsBooking(null)} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
                                    <XCircle size={22} className="text-gray-400" />
                                </button>
                            </div>

                            <div className="flex items-center gap-4 mb-8 p-5 bg-indigo-50 rounded-2xl">
                                <div className="w-16 h-16 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-extrabold text-2xl uppercase">
                                    {profile?.fullName?.[0] || detailsBooking.user.name?.[0] || 'U'}
                                </div>
                                <div>
                                    <p className="text-lg font-extrabold text-gray-900">{profile?.fullName || detailsBooking.user.name}</p>
                                    <p className="text-sm text-indigo-600 font-bold">{detailsBooking.user.email}</p>
                                </div>
                            </div>

                            <div className="space-y-6">
                                <Section title="Personal Information">
                                    <DetailRow icon={Calendar} label="Date of Birth" value={profile?.dob ? format(new Date(profile.dob), "dd MMM yyyy") : "—"} />
                                    <DetailRow icon={User} label="Gender" value={profile?.gender || "—"} />
                                    <DetailRow icon={Phone} label="Mobile" value={profile?.mobileNumber || "—"} />
                                    <DetailRow icon={Phone} label="Alternate Mobile" value={profile?.alternateNumber || "—"} />
                                    <DetailRow icon={MapPin} label="Address" value={profile?.permanentAddress || "—"} />
                                </Section>

                                <Section title="Identity">
                                    <DetailRow icon={Fingerprint} label="ID Type" value={profile?.idType || "—"} />
                                    <DetailRow icon={Fingerprint} label="ID Number" value={profile?.idNumber || "—"} />
                                </Section>

                                <Section title="Occupation">
                                    <DetailRow icon={Briefcase} label="Type" value={profile?.occupation || "—"} />
                                    <DetailRow icon={Briefcase} label="Organisation" value={profile?.collegeOrCompany || "—"} />
                                    <DetailRow icon={Briefcase} label="Role / Course" value={profile?.roleOrCourse || "—"} />
                                    <DetailRow icon={MapPin} label="Work Address" value={profile?.workAddress || "—"} />
                                </Section>

                                <Section title="Emergency Contact">
                                    <DetailRow icon={Users} label="Name" value={profile?.emergencyContactName || "—"} />
                                    <DetailRow icon={Phone} label="Phone" value={profile?.emergencyContactNumber || "—"} />
                                </Section>

                                <div className="pt-6">
                                    <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                                        <CreditCard size={14} /> Payment History
                                    </h4>
                                    
                                    {isLoadingPayments ? (
                                        <div className="flex items-center justify-center p-6 bg-gray-50 rounded-2xl">
                                            <Loader2 size={20} className="text-indigo-600 animate-spin" />
                                        </div>
                                    ) : customerPayments.length === 0 ? (
                                        <div className="p-6 bg-gray-50 rounded-2xl text-center">
                                            <p className="text-xs font-bold text-gray-400">No payment records found.</p>
                                        </div>
                                    ) : (
                                        <div className="space-y-3">
                                            {customerPayments.map(payment => (
                                                <div key={payment.id} className="bg-gray-50 p-4 rounded-2xl flex items-center justify-between border border-gray-100/50">
                                                    <div className="flex items-center gap-3">
                                                        <div className={`p-2 rounded-xl text-white ${
                                                            payment.status === 'SUCCESS' ? 'bg-emerald-500' :
                                                            payment.status === 'PENDING' ? 'bg-amber-500' :
                                                            payment.status === 'CASH_REQUESTED' ? 'bg-blue-500' : 'bg-red-500'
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
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {detailsBooking.status === 'PENDING' && (
                                <div className="mt-8 pt-6 border-t border-gray-100 flex gap-3">
                                    <button
                                        onClick={() => { setDetailsBooking(null); handleApprove(detailsBooking); }}
                                        className="flex-1 bg-emerald-600 text-white py-3 rounded-xl font-bold text-sm hover:bg-emerald-700 transition-all flex items-center justify-center gap-2"
                                    >
                                        <CheckCircle2 size={16} /> Approve Booking
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* ─── Room Assignment Modal ─── */}
            {isAssignModalOpen && (
                <div className="fixed inset-0 z-[100] flex justify-end">
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setIsAssignModalOpen(false)} />
                    <div className="relative w-full max-w-lg bg-white h-full shadow-2xl animate-in slide-in-from-right duration-300 overflow-y-auto">
                        <div className="p-8 pb-32">
                            <div className="flex justify-between items-center mb-8 pb-6 border-b border-gray-100">
                                <div>
                                    <h2 className="text-2xl font-extrabold text-gray-900">Assign Room</h2>
                                    <p className="text-sm text-gray-500 font-medium">Approve booking for {selectedBooking?.user?.profile?.fullName || selectedBooking?.user?.name}</p>
                                </div>
                                <button onClick={() => setIsAssignModalOpen(false)} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                                    <XCircle size={24} className="text-gray-400" />
                                </button>
                            </div>

                            <div className="space-y-8">
                                {selectedBooking?.bed?.room && (
                                    <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-4">
                                        <h3 className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                                            <CheckCircle2 size={12} /> Customer Preference
                                        </h3>
                                        <div className="flex items-center gap-3">
                                            <div className="p-2.5 bg-white text-indigo-600 rounded-xl shadow-sm border border-indigo-50"><Home size={20} /></div>
                                            <div>
                                                <p className="font-extrabold text-indigo-900">Room {selectedBooking.bed.room.number}</p>
                                                <p className="text-xs text-indigo-600 font-bold">{selectedBooking.bed.room.floor?.name || "Unknown Floor"}</p>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <div className="space-y-4">
                                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2"><Home size={14} /> Room Selection</h3>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <label className="text-xs font-bold text-gray-700">Floor</label>
                                            <select className="w-full bg-gray-50 rounded-xl px-4 py-3 text-sm font-bold text-gray-900 border-none outline-none focus:ring-2 focus:ring-indigo-100"
                                                onChange={(e) => { const floor = infrastructure.find(f => f.id === e.target.value); setSelectedFloor(floor); setSelectedRoom(null); setSelectedBed(null); }}
                                                value={selectedFloor?.id || ""}>
                                                <option value="">Select Floor</option>
                                                {infrastructure.map((floor) => (<option key={floor.id} value={floor.id}>{floor.name}</option>))}
                                            </select>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-xs font-bold text-gray-700">Room</label>
                                            <select className="w-full bg-gray-50 rounded-xl px-4 py-3 text-sm font-bold text-gray-900 border-none outline-none focus:ring-2 focus:ring-indigo-100"
                                                disabled={!selectedFloor}
                                                onChange={(e) => { const room = selectedFloor.rooms.find((r: any) => r.id === e.target.value); setSelectedRoom(room); setSelectedBed(null); }}
                                                value={selectedRoom?.id || ""}>
                                                <option value="">Select Room</option>
                                                {selectedFloor?.rooms.map((room: any) => (<option key={room.id} value={room.id}>Room {room.number} ({room.type})</option>))}
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                {selectedRoom && (
                                    <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                                        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2"><Bed size={14} /> Available Beds in {selectedRoom.number}</h3>
                                        <div className="grid grid-cols-4 gap-3">
                                            {selectedRoom.beds.map((bed: any) => (
                                                <button key={bed.id} disabled={bed.isOccupied} onClick={() => setSelectedBed(bed)}
                                                    className={`aspect-square rounded-2xl flex flex-col items-center justify-center gap-1 border-2 transition-all ${bed.isOccupied ? 'bg-gray-100 border-transparent text-gray-300 cursor-not-allowed' : selectedBed?.id === bed.id ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-100' : 'bg-white border-gray-100 text-gray-600 hover:border-indigo-100'}`}>
                                                    <Bed size={18} />
                                                    <span className="text-[10px] font-bold">Bed {bed.number.split('-')[1]}</span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                <div className="space-y-4 pt-6 border-t border-gray-100">
                                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2"><IndianRupee size={14} /> Final Rent</h3>
                                    <div className="relative">
                                        <IndianRupee size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                                        <input type="number" value={customRent} onChange={(e) => setCustomRent(parseFloat(e.target.value))}
                                            className="w-full bg-gray-50 rounded-xl pl-12 pr-4 py-4 text-xl font-extrabold text-indigo-600 outline-none focus:ring-2 focus:ring-indigo-100" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="absolute bottom-0 left-0 right-0 p-8 bg-white border-t border-gray-100 flex gap-4">
                            <button onClick={() => setIsAssignModalOpen(false)} className="flex-1 py-4 font-bold text-gray-500 hover:text-gray-900 transition-colors">Cancel</button>
                            <button onClick={handleConfirmAssignment} disabled={!selectedBed || isAssigning}
                                className="flex-[2] bg-indigo-600 text-white py-4 rounded-2xl font-extrabold hover:bg-indigo-700 shadow-xl shadow-indigo-100 transition-all hover:scale-[1.02] disabled:opacity-50 disabled:scale-100 flex items-center justify-center gap-2">
                                {isAssigning ? <Loader2 size={18} className="animate-spin" /> : <CheckCircle2 size={18} />}
                                {isAssigning ? "Confirming..." : "Confirm & Notify"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <div>
            <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">{title}</h4>
            <div className="bg-gray-50 rounded-2xl divide-y divide-gray-100 overflow-hidden">
                {children}
            </div>
        </div>
    );
}

function DetailRow({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
    return (
        <div className="flex items-center gap-3 px-4 py-3">
            <Icon size={15} className="text-gray-400 shrink-0" />
            <span className="text-xs font-bold text-gray-400 w-28 shrink-0">{label}</span>
            <span className="text-sm font-bold text-gray-900 flex-1 text-right">{value}</span>
        </div>
    );
}
