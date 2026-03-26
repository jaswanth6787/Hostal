"use client";

import { useState, useEffect } from "react";
import { Search, Filter, Phone, ShieldCheck, UserMinus, Trash2, Loader2, UserX } from "lucide-react";
import { CustomerModals } from "@/components/owner/customers/CustomerModals";
import axios from "axios";
import { toast } from "react-hot-toast";

interface CustomersViewProps {
    initialCustomers: any[];
}

export default function CustomersView({ initialCustomers }: CustomersViewProps) {
    const [customers, setCustomers] = useState(initialCustomers);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [filterActive, setFilterActive] = useState(false);
    
    const [selectedCustomer, setSelectedCustomer] = useState<any>(null);
    const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

    const fetchCustomers = async (search: string) => {
        try {
            setLoading(true);
            const response = await axios.get(`/api/owner/customers?search=${search}`);
            setCustomers(response.data.data);
        } catch (error) {
            console.error("Error fetching customers:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const delaySearch = setTimeout(() => {
            fetchCustomers(searchTerm);
        }, 500);
        return () => clearTimeout(delaySearch);
    }, [searchTerm]);

    const filteredCustomers = customers.filter((c: any) => {
        if (filterActive) {
            return c.bookings?.[0]?.status === "CONFIRMED";
        }
        return true;
    });

    const handleDelete = async (customer: any) => {
        if (confirm(`Are you sure you want to permanently delete ${customer.profile?.fullName || customer.name}? This action cannot be undone.`)) {
            try {
                await axios.delete(`/api/owner/customers/${customer.id}`);
                toast.success("Customer deleted successfully");
                setCustomers(customers.filter((c: any) => c.id !== customer.id));
            } catch (error) {
                console.error("Delete error:", error);
                toast.error("Failed to delete customer");
            }
        }
    };

    return (
        <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
            <div className="p-8 border-b border-gray-50 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-center gap-4 bg-gray-50 px-4 py-2 rounded-xl">
                    <Search size={18} className="text-gray-400" />
                    <input 
                        type="text" 
                        placeholder="Search customer name..." 
                        className="bg-transparent border-none outline-none text-sm font-medium w-64"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="flex items-center gap-4">
                    <button 
                        onClick={() => setFilterActive(false)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${!filterActive ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'}`}
                    >
                        <Filter size={16} /> All Customers
                    </button>
                    <button 
                        onClick={() => setFilterActive(true)}
                        className={`px-6 py-2 rounded-xl font-bold text-sm transition-all ${filterActive ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'}`}
                    >
                        Active Only
                    </button>
                </div>
            </div>

            <div className="overflow-x-auto">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20">
                        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin mb-4" />
                        <p className="text-gray-500 font-medium">Loading customers...</p>
                    </div>
                ) : filteredCustomers.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-center">
                        <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                            <UserX className="w-10 h-10 text-gray-300" />
                        </div>
                        <h3 className="text-lg font-bold text-gray-900">No Customers Found</h3>
                        <p className="text-gray-500 max-w-xs mx-auto mt-2">There are no customers matching your criteria.</p>
                    </div>
                ) : (
                    <table className="w-full">
                        <thead>
                            <tr className="text-left text-xs font-bold text-gray-400 uppercase tracking-widest border-b border-gray-50">
                                <th className="px-8 py-5">Customer Profile</th>
                                <th className="px-8 py-5">Address Details</th>
                                <th className="px-8 py-5">Room Information</th>
                                <th className="px-8 py-5">Status</th>
                                <th className="px-8 py-5 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 text-sm">
                            {filteredCustomers.map((customer: any) => {
                                const activeBooking = customer.bookings?.[0];
                                const bed = activeBooking?.bed;
                                const room = bed?.room;

                                return (
                                    <tr key={customer.id} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="px-8 py-5">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-indigo-50 bg-indigo-100 flex items-center justify-center">
                                                    {customer.image ? (
                                                        <img src={customer.image} alt={customer.profile?.fullName || customer.name} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <span className="text-indigo-600 font-bold uppercase">{customer.name?.[0] || "U"}</span>
                                                    )}
                                                </div>
                                                <div>
                                                    <p className="font-extrabold text-gray-900">{customer.profile?.fullName || customer.name}</p>
                                                    <div className="flex items-center gap-3 mt-1">
                                                        <span className="text-gray-400 text-xs flex items-center gap-1">
                                                            <Phone size={12} /> {customer.profile?.mobileNumber || "No Number"}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5">
                                            <p className="font-bold text-gray-700 truncate max-w-[200px]">{customer.profile?.permanentAddress || "N/A"}</p>
                                            <p className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">
                                                {customer.profile?.idType || "ID"}: {customer.profile?.idNumber || "XXXX XXXX XXXX"}
                                            </p>
                                        </td>
                                        <td className="px-8 py-5">
                                            {bed ? (
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-sm shadow-sm border border-indigo-100/50">
                                                        {room?.number}
                                                    </div>
                                                    <div>
                                                        <p className="font-extrabold text-gray-900">Bed {bed.number.split('-').pop()}</p>
                                                        <p className="text-[10px] text-indigo-500 font-bold uppercase tracking-wider">
                                                            {room?.type || "Standard"}
                                                        </p>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="flex items-center gap-2 text-gray-400">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-gray-300"></span>
                                                    <span className="italic font-medium text-xs">Not Assigned</span>
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-8 py-5">
                                            <span className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${activeBooking?.status === "CONFIRMED"
                                                ? "bg-emerald-50 text-emerald-600"
                                                : "bg-amber-50 text-amber-600"
                                                }`}>
                                                {activeBooking?.status || "NO ACTIVE STAY"}
                                            </span>
                                        </td>
                                        <td className="px-8 py-5 text-right">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                                                    title="View Profile"
                                                    onClick={() => {
                                                        setSelectedCustomer(customer);
                                                        setIsProfileModalOpen(true);
                                                    }}
                                                >
                                                    <ShieldCheck size={18} />
                                                </button>
                                                <button className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all" title="Mark Vacated">
                                                    <UserMinus size={18} />
                                                </button>
                                                <button
                                                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                                                    title="Delete Customer"
                                                    onClick={() => handleDelete(customer)}
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}
            </div>

            <CustomerModals 
                isOpen={isProfileModalOpen}
                setIsOpen={setIsProfileModalOpen}
                customer={selectedCustomer}
            />
        </div>
    );
}
