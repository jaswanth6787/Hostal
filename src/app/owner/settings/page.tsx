"use client";

import { useEffect, useState } from "react";
import {
    User, Lock, Building, Save,
    Loader2, ShieldCheck, Mail, Phone,
    MapPin, Globe, Palette
} from "lucide-react";
import axios from "axios";
import { toast } from "react-hot-toast";
import { useSession } from "next-auth/react";

export default function OwnerSettingsPage() {
    const { data: session, update } = useSession();
    const [activeTab, setActiveTab] = useState("profile");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [profileForm, setProfileForm] = useState({
        fullName: "",
        mobileNumber: "",
        permanentAddress: "",
    });

    const [passwordForm, setPasswordForm] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
    });

    useEffect(() => {
        if (session?.user) {
            fetchProfile();
        }
    }, [session]);

    const fetchProfile = async () => {
        try {
            const response = await axios.get("/api/profile"); // Assuming this returns current user's profile
            const profile = response.data.data;
            setProfileForm({
                fullName: profile?.fullName || session?.user?.name || "",
                mobileNumber: profile?.mobileNumber || "",
                permanentAddress: profile?.permanentAddress || "",
            });
        } catch (error) {
            console.error("Error fetching profile:", error);
            // Don't toast error here as it might just be that profile doesn't exist yet
        } finally {
            setLoading(false);
        }
    };

    const handleProfileUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            await axios.put("/api/profile", profileForm);
            await update({ name: profileForm.fullName }); // Update session
            toast.success("Profile updated successfully!");
        } catch (error) {
            console.error("Profile Update Error:", error);
            toast.error("Failed to update profile");
        } finally {
            setSaving(false);
        }
    };

    const handlePasswordUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            return toast.error("New passwords do not match");
        }
        setSaving(true);
        try {
            await axios.post("/api/owner/settings/password", {
                currentPassword: passwordForm.currentPassword,
                newPassword: passwordForm.newPassword
            });
            toast.success("Password updated successfully!");
            setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
        } catch (error: any) {
            toast.error(error.response?.data?.error || "Failed to update password");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh]">
                <Loader2 size={40} className="animate-spin text-blue-600 mb-4" />
                <p className="text-gray-500 font-medium anim-pulse">Loading settings...</p>
            </div>
        );
    }

    const tabs = [
        { id: "profile", label: "Profile Settings", icon: User },
        { id: "security", label: "Security", icon: Lock },
        { id: "hostel", label: "Hostel Branding", icon: Building },
    ];

    return (
        <div className="max-w-4xl space-y-8 pb-10">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
                <p className="text-gray-500 text-sm mt-1">Manage your account preferences and security.</p>
            </div>

            {/* Tabs Navigation */}
            <div className="flex flex-wrap gap-2 p-1.5 bg-gray-50 rounded-2xl border border-gray-100 w-fit">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === tab.id
                                ? "bg-white text-blue-600 shadow-sm border border-gray-100"
                                : "text-gray-400 hover:text-gray-600"
                            }`}
                    >
                        <tab.icon size={18} />
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Content Area */}
            <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">
                {activeTab === "profile" && (
                    <form onSubmit={handleProfileUpdate} className="p-8 md:p-12 space-y-8">
                        <div className="flex items-center gap-4 pb-6 border-b border-gray-50">
                            <div className="w-16 h-16 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600">
                                <User size={32} />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-gray-900">Personal Information</h3>
                                <p className="text-xs text-gray-400">This information will be displayed in your profile.</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest px-1">Full Name</label>
                                <div className="relative">
                                    <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                                    <input
                                        type="text"
                                        placeholder="John Doe"
                                        value={profileForm.fullName}
                                        onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                                        className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:border-blue-500 outline-none transition-all text-sm font-medium"
                                        required
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest px-1">Mobile Number</label>
                                <div className="relative">
                                    <Phone size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                                    <input
                                        type="tel"
                                        placeholder="+91 98765 43210"
                                        value={profileForm.mobileNumber}
                                        onChange={(e) => setProfileForm({ ...profileForm, mobileNumber: e.target.value })}
                                        className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:border-blue-500 outline-none transition-all text-sm font-medium"
                                        required
                                    />
                                </div>
                            </div>
                            <div className="md:col-span-2 space-y-2">
                                <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest px-1">Address</label>
                                <div className="relative">
                                    <MapPin size={18} className="absolute left-4 top-4 text-gray-400" />
                                    <textarea
                                        placeholder="Enter your permanent address..."
                                        rows={3}
                                        value={profileForm.permanentAddress}
                                        onChange={(e) => setProfileForm({ ...profileForm, permanentAddress: e.target.value })}
                                        className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:border-blue-500 outline-none transition-all text-sm font-medium resize-none"
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end pt-4">
                            <button
                                type="submit"
                                disabled={saving}
                                className="flex items-center gap-2 px-8 py-3.5 bg-blue-600 text-white rounded-2xl text-sm font-bold shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all disabled:opacity-50"
                            >
                                {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                                Save Changes
                            </button>
                        </div>
                    </form>
                )}

                {activeTab === "security" && (
                    <form onSubmit={handlePasswordUpdate} className="p-8 md:p-12 space-y-8">
                        <div className="flex items-center gap-4 pb-6 border-b border-gray-50">
                            <div className="w-16 h-16 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-600">
                                <ShieldCheck size={32} />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-gray-900">Account Security</h3>
                                <p className="text-xs text-gray-400">Change your password to keep your account safe.</p>
                            </div>
                        </div>

                        <div className="space-y-6 max-w-md">
                            <div className="space-y-2">
                                <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest px-1">Current Password</label>
                                <div className="relative">
                                    <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                                    <input
                                        type="password"
                                        placeholder="••••••••"
                                        value={passwordForm.currentPassword}
                                        onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                                        className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:border-blue-500 outline-none transition-all text-sm font-medium"
                                        required
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest px-1">New Password</label>
                                <div className="relative">
                                    <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                                    <input
                                        type="password"
                                        placeholder="Min. 8 characters"
                                        value={passwordForm.newPassword}
                                        onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                                        className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:border-blue-500 outline-none transition-all text-sm font-medium"
                                        required
                                        minLength={8}
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest px-1">Confirm New Password</label>
                                <div className="relative">
                                    <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                                    <input
                                        type="password"
                                        placeholder="Repeat new password"
                                        value={passwordForm.confirmPassword}
                                        onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                                        className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:border-blue-500 outline-none transition-all text-sm font-medium"
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-start pt-4">
                            <button
                                type="submit"
                                disabled={saving}
                                className="flex items-center gap-2 px-8 py-3.5 bg-gray-900 text-white rounded-2xl text-sm font-bold shadow-lg hover:bg-gray-800 transition-all disabled:opacity-50"
                            >
                                {saving ? <Loader2 size={18} className="animate-spin" /> : <ShieldCheck size={18} />}
                                Update Password
                            </button>
                        </div>
                    </form>
                )}

                {activeTab === "hostel" && (
                    <div className="p-8 md:p-12 space-y-8">
                        <div className="flex items-center gap-4 pb-6 border-b border-gray-50">
                            <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                                <Building size={32} />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-gray-900">Hostel Branding</h3>
                                <p className="text-xs text-gray-400">Customize how your hostel appears to residents.</p>
                            </div>
                        </div>

                        <div className="bg-gray-50 rounded-3xl p-8 border border-gray-100 flex flex-col items-center justify-center text-center space-y-4">
                            <div className="p-4 bg-white rounded-2xl shadow-sm">
                                <Palette size={40} className="text-gray-300" />
                            </div>
                            <div>
                                <h4 className="font-bold text-gray-900">Advanced Customization Coming Soon</h4>
                                <p className="text-xs text-gray-400 max-w-xs mx-auto mt-1">Soon you'll be able to change themes, upload logos, and customize automated messages.</p>
                            </div>
                            <button disabled className="px-6 py-2 bg-white border border-gray-200 rounded-xl text-[11px] font-bold text-gray-400 uppercase tracking-widest cursor-not-allowed">
                                Unlock Beta
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

const animPulse = `
    @keyframes pulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.5; }
    }
    .anim-pulse { animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite; }
`;
