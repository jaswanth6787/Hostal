"use client";

import { useEffect, useState } from "react";
import { Phone, Mail, User, Calendar, MapPin, Users } from "lucide-react";

export default function CustomersMobilePage() {
    const [customers, setCustomers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCustomers = async () => {
            try {
                const response = await fetch("/api/owner/customers");
                const data = await response.json();
                setCustomers(data);
            } catch (error) {
                console.error("Error fetching customers:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchCustomers();
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center p-4">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-200 border-t-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-700 font-medium text-lg">Loading customers...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 pb-8">
            {/* Header Section */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg sticky top-0 z-10">
                <div className="px-5 py-6">
                    <div className="max-w-2xl mx-auto">
                        <h1 className="text-2xl font-bold mb-1 text-center">Customer Directory</h1>
                        <p className="text-blue-100 text-sm text-center">Tap phone number to call</p>
                    </div>
                </div>
            </div>

            {/* Content Section */}
            <div className="px-4 pt-6">
                <div className="max-w-2xl mx-auto">
                    {/* Summary Card */}
                    {customers.length > 0 && (
                        <div className="bg-white rounded-2xl shadow-md p-4 mb-6 border border-gray-100">
                            <div className="flex items-center justify-center gap-2">
                                <Users className="w-5 h-5 text-blue-600" />
                                <span className="text-gray-700 font-semibold text-base">
                                    Total: <span className="text-blue-600 font-bold">{customers.length}</span> {customers.length === 1 ? 'Customer' : 'Customers'}
                                </span>
                            </div>
                        </div>
                    )}

                    {/* Customer Cards */}
                    {customers.length === 0 ? (
                        <div className="bg-white rounded-2xl shadow-md p-8 text-center border border-gray-100">
                            <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                            <p className="text-gray-600 text-lg font-medium">No customers found.</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {customers.map((customer, index) => (
                                <div
                                    key={customer.id}
                                    className="bg-white rounded-2xl shadow-lg p-5 border-l-4 border-blue-500 hover:shadow-xl transition-shadow duration-200"
                                >
                                    {/* Customer Header */}
                                    <div className="flex items-start justify-between mb-4 pb-4 border-b border-gray-100">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className="bg-blue-100 text-blue-700 text-xs font-bold px-2.5 py-1 rounded-full">
                                                    #{index + 1}
                                                </span>
                                            </div>
                                            <h2 className="text-xl font-bold text-gray-900 mt-2 leading-tight">
                                                {customer.profile?.fullName || customer.name || "N/A"}
                                            </h2>
                                        </div>
                                    </div>

                                    {/* Contact Information */}
                                    <div className="space-y-3">
                                        {/* Mobile Number - Most Prominent */}
                                        <div className="bg-green-50 rounded-xl p-3 border border-green-200">
                                            <div className="flex items-center gap-3">
                                                <div className="bg-green-500 rounded-full p-2">
                                                    <Phone className="w-5 h-5 text-white" />
                                                </div>
                                                <div className="flex-1">
                                                    <p className="text-xs text-gray-500 mb-1 font-medium">Mobile Number</p>
                                                    <a
                                                        href={`tel:${customer.profile?.mobileNumber || ""}`}
                                                        className="text-green-700 font-bold text-lg hover:text-green-800 active:text-green-900 transition-colors"
                                                    >
                                                        {customer.profile?.mobileNumber || "No Number"}
                                                    </a>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Alternate Number */}
                                        {customer.profile?.alternateNumber && (
                                            <div className="bg-gray-50 rounded-xl p-3 border border-gray-200">
                                                <div className="flex items-center gap-3">
                                                    <div className="bg-gray-400 rounded-full p-2">
                                                        <Phone className="w-4 h-4 text-white" />
                                                    </div>
                                                    <div className="flex-1">
                                                        <p className="text-xs text-gray-500 mb-1 font-medium">Alternate Number</p>
                                                        <a
                                                            href={`tel:${customer.profile.alternateNumber}`}
                                                            className="text-gray-700 font-semibold text-base hover:text-gray-900 active:text-gray-900 transition-colors"
                                                        >
                                                            {customer.profile.alternateNumber}
                                                        </a>
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        {/* Email */}
                                        <div className="flex items-center gap-3 py-2">
                                            <div className="bg-blue-100 rounded-full p-2">
                                                <Mail className="w-4 h-4 text-blue-600" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-xs text-gray-500 mb-1 font-medium">Email</p>
                                                <p className="text-gray-700 font-medium text-sm break-all">
                                                    {customer.email || "N/A"}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Address */}
                                        {customer.profile?.permanentAddress && (
                                            <div className="flex items-start gap-3 py-2 pt-3 border-t border-gray-100">
                                                <div className="bg-purple-100 rounded-full p-2 mt-0.5">
                                                    <MapPin className="w-4 h-4 text-purple-600" />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-xs text-gray-500 mb-1 font-medium">Address</p>
                                                    <p className="text-gray-700 font-medium text-sm leading-relaxed">
                                                        {customer.profile.permanentAddress}
                                                    </p>
                                                </div>
                                            </div>
                                        )}

                                        {/* Additional Info */}
                                        <div className="flex items-center gap-3 pt-2 border-t border-gray-100">
                                            <div className="bg-gray-100 rounded-full p-2">
                                                <Calendar className="w-4 h-4 text-gray-600" />
                                            </div>
                                            <div className="flex-1">
                                                <p className="text-xs text-gray-500 mb-0.5 font-medium">Joined Date</p>
                                                <p className="text-gray-600 font-medium text-sm">
                                                    {new Date(customer.createdAt).toLocaleDateString('en-US', {
                                                        year: 'numeric',
                                                        month: 'long',
                                                        day: 'numeric'
                                                    })}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Footer Spacing */}
                    <div className="h-6"></div>
                </div>
            </div>
        </div>
    );
}
