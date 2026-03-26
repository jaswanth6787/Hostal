"use client";

import { useState } from "react";
import { User, Phone, MapPin, Building, Briefcase, Fingerprint, Calendar, Save, X, Edit2 } from "lucide-react";
import { toast } from "react-hot-toast";
import axios from "axios";
import { format } from "date-fns";
import { useRouter } from "next/navigation";

export default function ProfileClient({ profile, user }: any) {
    const router = useRouter();
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        fullName: profile?.fullName || user.name || "",
        dob: profile?.dob ? new Date(profile.dob).toISOString().split('T')[0] : "",
        mobileNumber: profile?.mobileNumber || "",
        idType: profile?.idType || "Aadhar",
        idNumber: profile?.idNumber || "",
        occupation: profile?.occupation || "Student",
        collegeOrCompany: profile?.collegeOrCompany || "",
        roleOrCourse: profile?.roleOrCourse || "",
        permanentAddress: profile?.permanentAddress || "",
        workAddress: profile?.workAddress || ""
    });

    const handleSave = async () => {
        try {
            if (!formData.fullName) { toast.error("Full Name is required"); return; }
            if (!formData.dob) { toast.error("Date of Birth is required"); return; }
            if (!formData.mobileNumber) { toast.error("Mobile Number is required"); return; }
            if (!formData.idNumber) { toast.error("ID Number is required"); return; }
            if (!formData.permanentAddress) { toast.error("Your Address is required"); return; }

            toast.loading("Updating profile...");
            await axios.put("/api/profile", formData);
            toast.dismiss();
            toast.success("Profile updated successfully!");
            setIsEditing(false);
            router.refresh();
        } catch (error) {
            toast.dismiss();
            toast.error("Failed to update profile");
            console.error(error);
        }
    };

    return (
        <div className="bg-white rounded-[2.5rem] p-8 lg:p-12 border border-gray-100 shadow-sm transition-all hover:shadow-xl">
            <div className="flex justify-between items-center mb-10 pb-6 border-b border-gray-50">
                <div>
                    <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Personal Profile</h1>
                    <p className="text-gray-500 font-medium">Verified information as per your Government ID.</p>
                </div>
                {isEditing ? (
                    <div className="flex gap-2">
                        <button
                            onClick={() => setIsEditing(false)}
                            className="bg-gray-100 text-gray-600 px-6 py-2.5 rounded-xl font-bold text-sm hover:bg-gray-200 transition-all flex items-center gap-2"
                        >
                            <X size={16} /> Cancel
                        </button>
                        <button
                            onClick={handleSave}
                            className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-bold text-sm hover:bg-indigo-700 transition-all flex items-center gap-2 shadow-lg shadow-indigo-100"
                        >
                            <Save size={16} /> Save Changes
                        </button>
                    </div>
                ) : (
                    <button
                        onClick={() => setIsEditing(true)}
                        className="bg-indigo-50 text-indigo-600 px-6 py-2.5 rounded-xl font-bold text-sm hover:bg-indigo-100 transition-all flex items-center gap-2"
                    >
                        <Edit2 size={16} /> Edit Info
                    </button>
                )}
            </div>

            <div className="grid md:grid-cols-2 gap-10">
                <ProfileSection title="Basic Details">
                    <EditableRow
                        icon={User}
                        label="Full Name"
                        value={formData.fullName}
                        isEditing={isEditing}
                        onChange={(v: string) => setFormData({ ...formData, fullName: v })}
                    />
                    <EditableRow
                        icon={Calendar}
                        label="Date of Birth"
                        value={formData.dob}
                        displayValue={formData.dob ? format(new Date(formData.dob), "dd MMM yyyy") : "N/A"}
                        type="date"
                        isEditing={isEditing}
                        onChange={(v: string) => setFormData({ ...formData, dob: v })}
                    />
                    <EditableRow
                        icon={Phone}
                        label="Mobile Number"
                        value={formData.mobileNumber}
                        isEditing={isEditing}
                        onChange={(v: string) => setFormData({ ...formData, mobileNumber: v })}
                    />
                </ProfileSection>

                <ProfileSection title="Identity & Work">
                    <div className="space-y-6">
                        {isEditing ? (
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1">ID Type</label>
                                <select
                                    className="w-full bg-gray-50 border-none rounded-xl px-4 py-3 text-gray-900 font-bold focus:ring-2 focus:ring-indigo-100 outline-none"
                                    value={formData.idType}
                                    onChange={(e) => setFormData({ ...formData, idType: e.target.value })}
                                >
                                    <option>Aadhar</option>
                                    <option>PAN Card</option>
                                    <option>Driving License</option>
                                    <option>Passport</option>
                                </select>
                            </div>
                        ) : null}

                        <EditableRow
                            icon={Fingerprint}
                            label={`${formData.idType} Number`}
                            value={formData.idNumber}
                            isEditing={isEditing}
                            onChange={(v: string) => setFormData({ ...formData, idNumber: v })}
                        />

                        {isEditing ? (
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1">Occupation</label>
                                <div className="flex gap-2">
                                    {['Student', 'Employee'].map(o => (
                                        <button
                                            key={o}
                                            onClick={() => setFormData({ ...formData, occupation: o })}
                                            className={`flex-1 py-2 px-3 rounded-lg font-bold text-sm transition-all border ${formData.occupation === o ? 'bg-indigo-50 border-indigo-600 text-indigo-600' : 'bg-white border-gray-200 text-gray-500'}`}
                                        >
                                            {o}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ) : null}

                        <EditableRow
                            icon={Building}
                            label={formData.occupation === 'Student' ? 'College Name' : 'Company Name'}
                            value={formData.collegeOrCompany}
                            isEditing={isEditing}
                            onChange={(v: string) => setFormData({ ...formData, collegeOrCompany: v })}
                        />
                        <EditableRow
                            icon={Briefcase}
                            label={formData.occupation === 'Student' ? 'Course' : 'Job Role'}
                            value={formData.roleOrCourse}
                            isEditing={isEditing}
                            onChange={(v: string) => setFormData({ ...formData, roleOrCourse: v })}
                        />
                    </div>
                </ProfileSection>

                <ProfileSection title="Addresses" full>
                    <div className="grid md:grid-cols-2 gap-10">
                        <EditableRow
                            icon={MapPin}
                            label="Your Address"
                            value={formData.permanentAddress}
                            isEditing={isEditing}
                            onChange={(v: string) => setFormData({ ...formData, permanentAddress: v })}
                            multiline
                        />
                        <EditableRow
                            icon={MapPin}
                            label={formData.occupation === 'Student' ? 'College Address' : 'Work Address'}
                            value={formData.workAddress}
                            isEditing={isEditing}
                            onChange={(v: string) => setFormData({ ...formData, workAddress: v })}
                            multiline
                        />
                    </div>
                </ProfileSection>
            </div>
        </div>
    );
}

function ProfileSection({ title, children, full = false }: any) {
    return (
        <div className={`space-y-6 ${full ? 'md:col-span-2' : ''}`}>
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">{title}</h3>
            <div className="space-y-4">
                {children}
            </div>
        </div>
    );
}

function EditableRow({ icon: Icon, label, value, displayValue, onChange, isEditing, type = "text", multiline = false }: any) {
    return (
        <div className={`flex items-start gap-4 p-4 rounded-2xl border transition-all group ${isEditing ? 'bg-white border-indigo-100 shadow-sm' : 'bg-gray-50/50 border-transparent hover:border-indigo-100 hover:bg-white'}`}>
            <div className={`p-3 rounded-xl transition-all ${isEditing ? 'bg-indigo-50 text-indigo-600' : 'bg-white text-gray-400 group-hover:text-indigo-600 group-hover:shadow-sm'}`}>
                <Icon size={18} />
            </div>
            <div className="flex-1">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter mb-1">
                    {label} {['Full Name', 'Date of Birth', 'Mobile Number', 'Your Address', 'ID Number'].some(l => label.includes(l)) && <span className="text-red-500">*</span>}
                </p>
                {isEditing ? (
                    multiline ? (
                        <textarea
                            value={value}
                            onChange={e => onChange(e.target.value)}
                            className="w-full bg-gray-50 border-none rounded-lg p-2 text-gray-900 font-bold text-sm focus:ring-2 focus:ring-indigo-100 outline-none resize-none"
                            rows={2}
                        />
                    ) : (
                        <input
                            type={type}
                            value={value}
                            onChange={e => onChange(e.target.value)}
                            className="w-full bg-gray-50 border-none rounded-lg p-2 text-gray-900 font-bold text-sm focus:ring-2 focus:ring-indigo-100 outline-none"
                        />
                    )
                ) : (
                    <p className="font-extrabold text-gray-900 break-words">{displayValue || value || "N/A"}</p>
                )}
            </div>
        </div>
    );
}
