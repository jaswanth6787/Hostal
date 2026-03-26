"use client";

import { useState, useEffect } from "react";
import { X, IndianRupee } from "lucide-react";
import { toast } from "react-hot-toast";
import axios from "axios";

interface RoomModalsProps {
    isAddModalOpen: boolean;
    setIsAddModalOpen: (open: boolean) => void;
    isAddFloorModalOpen: boolean;
    setIsAddFloorModalOpen: (open: boolean) => void;
    isEditModalOpen: boolean;
    setIsEditModalOpen: (open: boolean) => void;
    editingRoom: any;
    roomsData: any[];
    onSuccess: () => void;
}

export function RoomModals({
    isAddModalOpen, setIsAddModalOpen,
    isAddFloorModalOpen, setIsAddFloorModalOpen,
    isEditModalOpen, setIsEditModalOpen,
    editingRoom, roomsData, onSuccess
}: RoomModalsProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    // Add Floor State
    const [newFloor, setNewFloor] = useState({ name: "", number: "" });
    
    // Add Room State
    const [newRoom, setNewRoom] = useState({
        floorId: "",
        roomNumber: "",
        type: "NON_AC",
        sharing: 3,
        price: 8500
    });

    // Edit Room State
    const [editForm, setEditForm] = useState({
        type: "NON_AC",
        price: 0,
        sharing: 3
    });

    useEffect(() => {
        if (editingRoom) {
            setEditForm({
                type: editingRoom.type,
                price: editingRoom.pricePerBed,
                sharing: editingRoom.sharing
            });
        }
    }, [editingRoom]);

    const handleAddFloor = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            setIsSubmitting(true);
            await axios.post("/api/owner/floors", {
                name: newFloor.name,
                number: parseInt(newFloor.number)
            });
            toast.success("Floor added");
            setNewFloor({ name: "", number: "" });
            setIsAddFloorModalOpen(false);
            onSuccess();
        } catch (error) {
            toast.error("Failed to add floor");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleAddRoom = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            setIsSubmitting(true);
            await axios.post("/api/owner/rooms", newRoom);
            toast.success("Room added");
            setIsAddModalOpen(false);
            onSuccess();
        } catch (error: any) {
            const message = error.response?.data?.message || "Failed to add room";
            toast.error(message);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleEditRoom = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            setIsSubmitting(true);
            await axios.put("/api/owner/rooms", {
                id: editingRoom.id,
                ...editForm
            });
            toast.success("Room updated");
            setIsEditModalOpen(false);
            onSuccess();
        } catch (error) {
            toast.error("Failed to update room");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <>
            {/* Add Floor Modal */}
            {isAddFloorModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setIsAddFloorModalOpen(false)} />
                    <div className="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl p-8">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-extrabold">Add New Floor</h3>
                            <button onClick={() => setIsAddFloorModalOpen(false)}><X size={20} className="text-gray-400" /></button>
                        </div>
                        <form onSubmit={handleAddFloor} className="space-y-5">
                            <input
                                className="w-full bg-gray-50 rounded-xl px-4 py-3 outline-none"
                                placeholder="Floor Name"
                                value={newFloor.name}
                                onChange={(e) => setNewFloor({ ...newFloor, name: e.target.value })}
                                required
                            />
                            <input
                                type="number"
                                className="w-full bg-gray-50 rounded-xl px-4 py-3 outline-none"
                                placeholder="Floor Number"
                                value={newFloor.number}
                                onChange={(e) => setNewFloor({ ...newFloor, number: e.target.value })}
                                required
                            />
                            <button disabled={isSubmitting} className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold shadow-lg shadow-indigo-100">
                                {isSubmitting ? "Creating..." : "Create Floor"}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Add Room Modal */}
            {isAddModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setIsAddModalOpen(false)} />
                    <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl p-8 transition-all">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-extrabold">Add New Room</h3>
                            <button onClick={() => setIsAddModalOpen(false)}><X size={20} className="text-gray-400" /></button>
                        </div>
                        <form onSubmit={handleAddRoom} className="space-y-5">
                            <select
                                className="w-full bg-gray-50 rounded-xl px-4 py-3 outline-none"
                                value={newRoom.floorId}
                                onChange={(e) => setNewRoom({ ...newRoom, floorId: e.target.value })}
                                required
                            >
                                <option value="">Choose a Floor</option>
                                {roomsData.map(floor => (
                                    <option key={floor.id} value={floor.id}>{floor.name}</option>
                                ))}
                            </select>
                            <input
                                className="w-full bg-gray-50 rounded-xl px-4 py-3 outline-none"
                                placeholder="Room Number"
                                value={newRoom.roomNumber}
                                onChange={(e) => setNewRoom({ ...newRoom, roomNumber: e.target.value })}
                                required
                            />
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-gray-400 uppercase px-1">Room Type</label>
                                    <select className="w-full bg-gray-50 rounded-xl px-4 py-3 outline-none font-bold text-sm" value={newRoom.type} onChange={(e) => setNewRoom({ ...newRoom, type: e.target.value })}>
                                        <option value="AC">AC</option>
                                        <option value="NON_AC">Non-AC</option>
                                    </select>
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-gray-400 uppercase px-1">Price per Bed</label>
                                    <input type="number" className="w-full bg-gray-50 rounded-xl px-4 py-3 outline-none font-bold text-sm" value={newRoom.price} onChange={(e) => setNewRoom({ ...newRoom, price: parseInt(e.target.value) })} required />
                                </div>
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-gray-400 uppercase px-1">Number of Beds (Sharing)</label>
                                <input 
                                    type="number" 
                                    min="1" 
                                    max="10"
                                    className="w-full bg-gray-50 rounded-xl px-4 py-3 outline-none font-bold text-sm" 
                                    placeholder="Number of Beds (e.g. 2, 3, 4)"
                                    value={newRoom.sharing} 
                                    onChange={(e) => setNewRoom({ ...newRoom, sharing: parseInt(e.target.value) })} 
                                    required 
                                />
                            </div>
                            <button disabled={isSubmitting} className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold shadow-lg shadow-indigo-100">
                                {isSubmitting ? "Creating..." : "Create Room & Beds"}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Edit Room Modal */}
            {isEditModalOpen && editingRoom && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setIsEditModalOpen(false)} />
                    <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl p-8">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-extrabold">Edit Room {editingRoom.number}</h3>
                            <button onClick={() => setIsEditModalOpen(false)}><X size={20} className="text-gray-400" /></button>
                        </div>
                        <form onSubmit={handleEditRoom} className="space-y-5">
                            <div className="bg-indigo-50 border-2 border-indigo-200 rounded-xl p-4">
                                <label className="text-sm font-extrabold text-indigo-900 block mb-2">Price per Bed</label>
                                <input
                                    type="number"
                                    className="w-full bg-white rounded-xl px-4 py-4 font-extrabold text-lg text-indigo-900 border-2 border-indigo-200"
                                    value={editForm.price}
                                    onChange={(e) => setEditForm({ ...editForm, price: parseFloat(e.target.value) })}
                                    required
                                />
                            </div>
                            <select className="w-full bg-gray-50 rounded-xl px-4 py-3 outline-none" value={editForm.type} onChange={(e) => setEditForm({ ...editForm, type: e.target.value })}>
                                <option value="AC">AC</option>
                                <option value="NON_AC">Non-AC</option>
                            </select>
                            <button disabled={isSubmitting} className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold shadow-lg shadow-indigo-100">
                                {isSubmitting ? "Updating..." : "Save Changes"}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}
