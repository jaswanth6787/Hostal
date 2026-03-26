"use client";

import { useState, useEffect } from "react";
import { Thermometer, Users, IndianRupee, Search, Filter } from "lucide-react";
import Link from "next/link";
import { toast } from "react-hot-toast";

export default function RoomsClient() {
    const [allRooms, setAllRooms] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("ALL");
    const [sharing, setSharing] = useState("ALL");
    const [searchQuery, setSearchQuery] = useState("");

    const fetchRooms = async () => {
        try {
            console.log("Client: fetchRooms started");
            setLoading(true);
            const response = await fetch("/api/rooms");

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            console.log("Client: Data received", data.length, "rooms");
            setAllRooms(data);
        } catch (error) {
            console.error("Client: Error fetching rooms:", error);
            toast.error("Failed to load rooms");
        } finally {
            console.log("Client: fetchRooms finished");
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRooms();
    }, []);

    // Compute filtered rooms during render
    const rooms = allRooms.filter((room) => {
        if (searchQuery.trim() && !room.number.toLowerCase().includes(searchQuery.toLowerCase().trim())) {
            return false;
        }
        if (filter !== "ALL" && room.type !== filter) {
            return false;
        }
        if (sharing !== "ALL" && room.sharing !== parseInt(sharing)) {
            return false;
        }
        return true;
    });

    return (
        <div className="pt-32 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
                <div>
                    <h1 className="text-4xl font-bold text-gray-900 mb-2">Available Rooms</h1>
                    <p className="text-gray-600">Find the perfect room for your stay in Palani Grand.</p>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                    {/* Search Bar */}
                    <div className="relative w-full md:w-auto">
                        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input
                            type="text"
                            placeholder="Search room number..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="bg-white border border-gray-200 rounded-2xl pl-12 pr-4 py-2.5 text-sm font-semibold text-gray-700 outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-300 w-full md:w-64 transition-all"
                        />
                        {searchQuery && (
                            <button
                                onClick={() => setSearchQuery("")}
                                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        )}
                    </div>
                    <div className="bg-white p-1 rounded-2xl border border-gray-200 flex">
                        <button
                            onClick={() => setFilter("ALL")}
                            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${filter === 'ALL' ? 'bg-indigo-600 text-white' : 'text-gray-600 hover:bg-gray-50'}`}
                        >
                            All
                        </button>
                        <button
                            onClick={() => setFilter("AC")}
                            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${filter === 'AC' ? 'bg-indigo-600 text-white' : 'text-gray-600 hover:bg-gray-50'}`}
                        >
                            AC
                        </button>
                        <button
                            onClick={() => setFilter("NON_AC")}
                            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${filter === 'NON_AC' ? 'bg-indigo-600 text-white' : 'text-gray-600 hover:bg-gray-50'}`}
                        >
                            Non-AC
                        </button>
                    </div>

                    <select
                        className="bg-white border border-gray-200 rounded-2xl px-4 py-2 text-sm font-semibold text-gray-700 outline-none focus:ring-2 focus:ring-indigo-100"
                        value={sharing}
                        onChange={(e) => setSharing(e.target.value)}
                    >
                        <option value="ALL">Sharing Type</option>
                        <option value="1">1 Sharing</option>
                        <option value="2">2 Sharing</option>
                        <option value="3">3 Sharing</option>
                        <option value="4">4 Sharing</option>
                        <option value="5">5 Sharing</option>
                    </select>
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center py-20">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                </div>
            ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {rooms.length === 0 ? (
                        <div className="col-span-full text-center py-20 text-gray-500">
                            No rooms match your criteria.
                        </div>
                    ) : (
                        rooms.map((room) => (
                            <div key={room.id} className="bg-white rounded-[2rem] overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl transition-all group">
                                <div className="relative h-48 bg-gray-200 overflow-hidden">
                                    <img
                                        src={`https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?q=80&w=800&auto=format&fit=crop`}
                                        alt="Room"
                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                    />
                                    <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-xs font-bold text-gray-900">
                                        {room.type}
                                    </div>
                                </div>

                                <div className="p-8">
                                    <div className="flex justify-between items-start mb-6">
                                        <div>
                                            <h3 className="text-2xl font-bold text-gray-900 mb-1">Room {room.number}</h3>
                                            <div className="flex items-center gap-4 text-gray-500 text-sm">
                                                <span className="flex items-center gap-1.5"><Users size={16} /> {room.sharing} Sharing</span>
                                                <span className="flex items-center gap-1.5"><Thermometer size={16} /> {room.type}</span>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-2xl font-bold text-indigo-600">₹{room.price.toLocaleString()}</div>
                                            <div className="text-xs text-gray-400 font-medium tracking-wide uppercase">per month</div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 mb-8 p-3 bg-gray-50 rounded-2xl">
                                        <div className={`w-2 h-2 rounded-full ${room.available > 0 ? 'bg-green-500' : 'bg-red-500'}`} />
                                        <span className="text-sm font-medium text-gray-600">
                                            {room.available > 0 ? `${room.available} Bed${room.available > 1 ? 's' : ''} available` : 'Full Occupancy'}
                                        </span>
                                    </div>

                                    <button
                                        onClick={() => {
                                            toast.loading("Navigating to booking page...");
                                            window.location.href = `/book-room?roomId=${room.id}`;
                                        }}
                                        className={`w-full flex items-center justify-center py-4 rounded-2xl font-bold transition-all ${room.available > 0
                                            ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-100 hover:translate-y-px active:scale-[0.98]'
                                            : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                            }`}
                                        disabled={room.available === 0}
                                    >
                                        {room.available > 0 ? 'Book a Bed' : 'Waitlist Now'}
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}
        </div>
    );
}
