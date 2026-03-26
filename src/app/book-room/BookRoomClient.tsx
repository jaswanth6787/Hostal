"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { User, Phone, MapPin, Building, Briefcase, Users, Fingerprint, Calendar, ArrowRight, ArrowLeft, CheckCircle2 } from "lucide-react";
import { toast } from "react-hot-toast";
import axios from "axios";

const STEPS = ["PersonalInfo", "IDWork", "Emergency", "Confirm"];

export default function BookRoomClient() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const roomId = searchParams.get("roomId");

    const [step, setStep] = useState(0);
    const [formData, setFormData] = useState({
        fullName: "", dob: "", gender: "Male",
        mobile: "", alternateMobile: "", email: "",
        address: "",
        idType: "Aadhar", idNumber: "",
        emergencyName: "", emergencyNumber: "",
        occupation: "Student", company: "",
        role: "", workAddress: ""
    });

    const validateStep = (currentStep: number) => {
        if (currentStep === 0) {
            if (!formData.fullName) return "Full Name is required";
            if (!formData.dob) return "Date of Birth is required";
            if (!formData.mobile) return "Mobile Number is required";
            if (!formData.address) return "Your Address is required";
        }
        if (currentStep === 1) {
            if (!formData.idNumber) return "ID Number is required";
        }
        if (currentStep === 2) {
            if (!formData.emergencyName) return "Emergency Contact Name is required";
            if (!formData.emergencyNumber) return "Emergency Contact Number is required";
        }
        return null;
    };

    const nextStep = () => {
        const error = validateStep(step);
        if (error) {
            toast.error(error);
            return;
        }
        setStep(s => s + 1);
    };
    const prevStep = () => setStep(s => s - 1);

    const handleSubmit = async () => {
        try {
            if (!roomId) {
                toast.error("Room ID is missing");
                return;
            }

            toast.loading("Submitting booking request...");

            await axios.post("/api/bookings", {
                roomId,
                ...formData
            });

            toast.dismiss();
            toast.success("Booking request submitted! Waiting for owner approval.");
            router.push("/booking-status");
        } catch (error: any) {
            toast.dismiss();
            console.error(error);
            const msg = error?.response?.data?.error || "Failed to submit booking. Please try again.";
            toast.error(msg);
        }
    };

    const Progress = () => (
        <div className="flex justify-between items-center mb-12 max-w-2xl mx-auto">
            {STEPS.map((s, i) => (
                <div key={s} className="flex flex-col items-center gap-2 group cursor-pointer" onClick={() => i < step && setStep(i)}>
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${i <= step ? 'bg-indigo-600 text-white border-4 border-indigo-100' : 'bg-gray-100 text-gray-400'
                        }`}>
                        {i < step ? <CheckCircle2 size={24} /> : <span>{i + 1}</span>}
                    </div>
                    <span className={`text-xs font-bold uppercase tracking-wider ${i <= step ? 'text-indigo-600' : 'text-gray-400'}`}>
                        {s}
                    </span>
                </div>
            ))}
        </div>
    );

    return (
        <div className="pt-32 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-white rounded-[2.5rem] p-8 lg:p-12 shadow-xl shadow-indigo-100/20 border border-gray-100">
                <div className="text-center mb-12">
                    <h1 className="text-3xl font-extrabold text-gray-900">Complete Your Booking</h1>
                    <p className="text-gray-500 mt-2 font-medium">Please fill the form accurately as per your Government ID.</p>
                    {roomId && <p className="text-indigo-600 font-bold mt-2">Booking for Room ID: {roomId}</p>}
                </div>

                <Progress />

                {step === 0 && (
                    <div className="grid md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <Input icon={User} label="Full Name" placeholder="As per ID" name="fullName" value={formData.fullName} onChange={v => setFormData({ ...formData, fullName: v })} />
                        <Input icon={Calendar} label="Date of Birth" type="date" name="dob" value={formData.dob} onChange={v => setFormData({ ...formData, dob: v })} />
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-700 uppercase tracking-wide">Gender</label>
                            <div className="flex gap-4">
                                {['Male', 'Female', 'Other'].map(g => (
                                    <button
                                        key={g}
                                        onClick={() => setFormData({ ...formData, gender: g })}
                                        className={`flex-1 py-3 px-4 rounded-xl font-bold transition-all border-2 ${formData.gender === g ? 'bg-indigo-50 border-indigo-600 text-indigo-600' : 'bg-white border-gray-100 text-gray-500 hover:border-gray-200'}`}
                                    >
                                        {g}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <Input icon={Phone} label="Mobile Number" placeholder="10-digit number" name="mobile" value={formData.mobile} onChange={v => setFormData({ ...formData, mobile: v })} />
                        <Input icon={Phone} label="Alternate Number" placeholder="Optional" name="alternateMobile" value={formData.alternateMobile} onChange={v => setFormData({ ...formData, alternateMobile: v })} />
                        <Input icon={MapPin} label="Your Address" placeholder="Detailed address" name="address" full value={formData.address} onChange={v => setFormData({ ...formData, address: v })} />
                    </div>
                )}

                {step === 1 && (
                    <div className="grid md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-right-4 duration-500">
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-700 uppercase tracking-wide">ID Type</label>
                            <select
                                className="w-full bg-gray-50 border-none rounded-xl px-4 py-4 text-gray-900 focus:bg-white focus:ring-2 focus:ring-indigo-100 outline-none transition-all"
                                value={formData.idType}
                                onChange={e => setFormData({ ...formData, idType: e.target.value })}
                            >
                                <option>Aadhar</option>
                                <option>PAN Card</option>
                                <option>Driving License</option>
                                <option>Passport</option>
                            </select>
                        </div>
                        <Input icon={Fingerprint} label="ID Number" placeholder="Enter ID number" value={formData.idNumber} onChange={v => setFormData({ ...formData, idNumber: v })} />
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-700 uppercase tracking-wide">Occupation</label>
                            <div className="flex gap-4">
                                {['Student', 'Employee', 'Others'].map(o => (
                                    <button
                                        key={o}
                                        onClick={() => setFormData({ ...formData, occupation: o })}
                                        className={`flex-1 py-3 px-4 rounded-xl font-bold transition-all border-2 ${formData.occupation === o ? 'bg-indigo-50 border-indigo-600 text-indigo-600' : 'bg-white border-gray-100 text-gray-500 hover:border-gray-200'}`}
                                    >
                                        {o}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <Input icon={Building} label={formData.occupation === 'Student' ? 'College Name' : formData.occupation === 'Employee' ? 'Company Name' : 'Organisation / Institute'} placeholder="Full name" value={formData.company} onChange={v => setFormData({ ...formData, company: v })} />
                        <Input icon={Briefcase} label={formData.occupation === 'Student' ? 'Course' : formData.occupation === 'Employee' ? 'Job Role' : 'Designation / Role'} placeholder="e.g. B.Tech / Developer" value={formData.role} onChange={v => setFormData({ ...formData, role: v })} />
                        <Input icon={MapPin} label="Office/College Address" placeholder="Full address" full value={formData.workAddress} onChange={v => setFormData({ ...formData, workAddress: v })} />
                    </div>
                )}

                {step === 2 && (
                    <div className="grid md:grid-cols-1 gap-6 max-w-xl mx-auto animate-in fade-in slide-in-from-right-4 duration-500">
                        <div className="bg-amber-50 p-6 rounded-2xl mb-4">
                            <p className="text-amber-800 text-sm font-medium leading-relaxed italic">
                                Note: We will only contact this person in case of an medical emergency or if you are unreachable for more than 48 hours.
                            </p>
                        </div>
                        <Input icon={Users} label="Emergency Contact Name" placeholder="Parent / Sibling / Friend" value={formData.emergencyName} onChange={v => setFormData({ ...formData, emergencyName: v })} />
                        <Input icon={Phone} label="Emergency Contact Number" placeholder="10-digit number" value={formData.emergencyNumber} onChange={v => setFormData({ ...formData, emergencyNumber: v })} />
                    </div>
                )}

                {step === 3 && (
                    <div className="text-center py-10 animate-in zoom-in duration-500">
                        <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                            <CheckCircle2 size={40} />
                        </div>
                        <h3 className="text-2xl font-bold text-gray-900 mb-4">Ready to Submit?</h3>
                        <p className="text-gray-500 max-w-md mx-auto mb-10 leading-relaxed font-medium">
                            By clicking submit, you agree to our PG rules and regulations. Our manager will review your request and assign a room within 24 hours.
                        </p>
                        <div className="bg-gray-50 p-6 rounded-[2rem] text-left border border-gray-100 mb-10">
                            <h4 className="font-bold text-gray-700 mb-4 uppercase text-xs tracking-widest">Summary</h4>
                            <div className="space-y-3">
                                <SummaryRow label="Name" value={formData.fullName} />
                                <SummaryRow label="Phone" value={formData.mobile} />
                                <SummaryRow label="Occupation" value={`${formData.occupation} at ${formData.company}`} />
                            </div>
                        </div>
                    </div>
                )}

                <div className="mt-12 pt-8 border-t border-gray-100 flex justify-between">
                    {step > 0 && (
                        <button
                            onClick={prevStep}
                            className="flex items-center gap-2 px-8 py-4 font-bold text-gray-600 hover:text-indigo-600 transition-colors"
                        >
                            <ArrowLeft size={20} /> Previous
                        </button>
                    )}
                    <div className="flex-1" />
                    {step < STEPS.length - 1 ? (
                        <button
                            onClick={nextStep}
                            className="bg-indigo-600 text-white px-10 py-4 rounded-2xl font-bold flex items-center gap-2 hover:bg-indigo-700 shadow-xl shadow-indigo-100 hover:scale-105 active:scale-95 transition-all"
                        >
                            Continue <ArrowRight size={20} />
                        </button>
                    ) : (
                        <button
                            onClick={handleSubmit}
                            className="bg-green-600 text-white px-12 py-4 rounded-2xl font-bold hover:bg-green-700 shadow-xl shadow-green-100 hover:scale-105 active:scale-95 transition-all"
                        >
                            Submit Request
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}

function Input({ icon: Icon, label, placeholder, name, value, onChange, type = "text", full = false }: any) {
    const requiredLabels = [
        "Full Name", "Date of Birth", "Mobile Number", "Your Address", // Step 0
        "ID Number", // Step 1
        "Emergency Contact Name", "Emergency Contact Number" // Step 2
    ];
    const isRequired = requiredLabels.includes(label);

    return (
        <div className={`space-y-2 ${full ? 'md:col-span-2' : ''}`}>
            <label className="text-sm font-bold text-gray-700 uppercase tracking-wide">
                {label} {isRequired && <span className="text-red-500">*</span>}
            </label>
            <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-600 transition-colors">
                    <Icon size={18} />
                </div>
                <input
                    type={type}
                    placeholder={placeholder}
                    className="w-full bg-gray-50 border-none rounded-xl pl-12 pr-4 py-4 text-gray-900 placeholder:text-gray-400 focus:bg-white focus:ring-2 focus:ring-indigo-100 outline-none transition-all font-medium"
                    value={value}
                    onChange={e => onChange(e.target.value)}
                />
            </div>
        </div>
    );
}

function SummaryRow({ label, value }: any) {
    return (
        <div className="flex justify-between items-center bg-white/50 p-2 rounded-lg">
            <span className="text-gray-400 text-sm font-medium">{label}</span>
            <span className="text-gray-900 font-bold">{value || 'N/A'}</span>
        </div>
    );
}
