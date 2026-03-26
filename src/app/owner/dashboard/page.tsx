"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { DoorOpen, Users, IndianRupee, Clock, ArrowUpRight, Loader2, ClipboardList } from "lucide-react";
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    BarChart, Bar
} from 'recharts';
import { exportToExcel } from "@/lib/export";
import { toast } from "react-hot-toast";

const defaultRevenueData = [
    { name: 'Jan', value: 45000 },
    { name: 'Feb', value: 52000 },
    { name: 'Mar', value: 48000 },
    { name: 'Apr', value: 61000 },
    { name: 'May', value: 55000 },
    { name: 'Jun', value: 67000 },
];

const defaultOccupancyData = [
    { name: 'Floor 1', occupied: 12, total: 16 },
    { name: 'Floor 2', occupied: 10, total: 16 },
    { name: 'Floor 3', occupied: 14, total: 16 },
    { name: 'Floor 4', occupied: 8, total: 16 },
];

export default function OwnerDashboard() {
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [isGenerating, setIsGenerating] = useState(false);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await axios.get("/api/owner/stats");
                setData(response.data.data);
            } catch (error) {
                console.error("Error fetching stats:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    const handleGenerateReport = async () => {
        setIsGenerating(true);
        try {
            const response = await axios.get("/api/owner/reports");
            const reportData = response.data.data;

            const sheets = [
                {
                    name: "Financials",
                    data: reportData.financials.trends.map((t: any) => ({
                        Month: t.month,
                        Revenue: t.revenue
                    }))
                },
                {
                    name: "Occupancy",
                    data: reportData.occupancy.byFloor.map((f: any) => ({
                        Floor: f.name,
                        Total_Beds: f.total,
                        Occupied_Beds: f.occupied,
                        Occupancy_Rate: `${f.rate}%`
                    }))
                },
                {
                    name: "Demographics",
                    data: [
                        ...reportData.demographics.gender.map((g: any) => ({
                            Category: "Gender",
                            Label: g.name,
                            Count: g.value
                        })),
                        ...reportData.demographics.occupation.map((o: any) => ({
                            Category: "Occupation",
                            Label: o.name,
                            Count: o.value
                        }))
                    ]
                }
            ];

            exportToExcel(sheets, "Palani_Grand_Dashboard_Report");
            toast.success("Excel report generated successfully!");
        } catch (error) {
            console.error("Error generating report:", error);
            toast.error("Failed to generate report");
        } finally {
            setIsGenerating(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center p-20">
                <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
            </div>
        );
    }

    const { 
        stats = {},
        revenueData: apiRevenueData,
        occupancyData: apiOccupancyData 
    } = data || {};

    const revenueData = apiRevenueData && apiRevenueData.length > 0 ? apiRevenueData : defaultRevenueData;
    const occupancyData = apiOccupancyData && apiOccupancyData.length > 0 ? apiOccupancyData : defaultOccupancyData;

    return (
        <div className="p-4 md:p-8 space-y-8 bg-gray-50/50 min-h-screen">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Dashboard Overview</h1>
                    <p className="text-gray-400 text-sm mt-1">Welcome back, <span className="text-gray-500 font-medium">here's what's happening today.</span></p>
                </div>
                <button
                    onClick={handleGenerateReport}
                    disabled={isGenerating}
                    className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 disabled:opacity-50"
                >
                    {isGenerating ? (
                        <Loader2 size={18} className="animate-spin" />
                    ) : (
                        <ArrowUpRight size={18} />
                    )}
                    {isGenerating ? "Generating..." : "Generate Report"}
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
                <StatCard label="TOTAL ROOMS" value={stats?.totalRooms ?? 0} trend="+2" trendColor="emerald" icon={DoorOpen} iconColor="blue" />
                <StatCard label="OCCUPIED" value={stats?.occupiedBeds ?? 0} trend="+5" trendColor="emerald" icon={Users} iconColor="emerald" />
                <StatCard label="VACANT" value={stats?.vacantBeds ?? 0} trend="-3" trendColor="red" icon={Clock} iconColor="amber" />
                <StatCard label="ACTIVE CUSTOMERS" value={0} trend="+12" trendColor="emerald" icon={Users} iconColor="indigo" />
                <StatCard label="MONTHLY REVENUE" value={`₹${stats?.revenue || 0}`} trend="+15%" trendColor="emerald" icon={IndianRupee} iconColor="emerald" />
                <StatCard label="PENDING DUES" value="₹0" trend="-8%" trendColor="red" icon={ClipboardList} iconColor="red" />
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
                {/* Revenue Trends */}
                <div className="lg:col-span-2 bg-white p-6 md:p-8 rounded-3xl border border-gray-100 shadow-sm">
                    <div className="flex justify-between items-center mb-8">
                        <h3 className="text-lg font-bold text-gray-900">Revenue Trends</h3>
                        <select className="bg-gray-50 border-none text-xs font-bold text-gray-500 py-1.5 px-3 rounded-lg outline-none">
                            <option>Last 6 Months</option>
                        </select>
                    </div>
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={revenueData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                <XAxis
                                    dataKey="name"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: '#9ca3af', fontSize: 12 }}
                                    dy={10}
                                />
                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: '#9ca3af', fontSize: 12 }}
                                />
                                <Tooltip
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                />
                                <Line
                                    type="monotone"
                                    dataKey="value"
                                    stroke="#2563eb"
                                    strokeWidth={3}
                                    dot={{ fill: '#2563eb', strokeWidth: 2, r: 4, stroke: '#fff' }}
                                    activeDot={{ r: 6, strokeWidth: 0 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Occupancy by Floor */}
                <div className="bg-white p-6 md:p-8 rounded-3xl border border-gray-100 shadow-sm">
                    <h3 className="text-lg font-bold text-gray-900 mb-8">Occupancy by Floor</h3>
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={occupancyData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                <XAxis
                                    dataKey="name"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: '#9ca3af', fontSize: 10 }}
                                    dy={10}
                                />
                                <YAxis hide />
                                <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                                <Bar dataKey="occupied" fill="#2563eb" radius={[4, 4, 0, 0]} barSize={32} />
                                <Bar dataKey="total" fill="#e5e7eb" radius={[4, 4, 0, 0]} barSize={32} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
}

function StatCard({ label, value, trend, trendColor, icon: Icon, iconColor }: any) {
    const iconStyles: any = {
        blue: "bg-blue-50 text-blue-600",
        emerald: "bg-emerald-50 text-emerald-600",
        amber: "bg-amber-50 text-amber-600",
        indigo: "bg-indigo-50 text-indigo-600",
        red: "bg-red-50 text-red-600",
    };

    const trendStyles: any = {
        emerald: "bg-emerald-50 text-emerald-600",
        red: "bg-red-50 text-red-500",
    };

    return (
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-4">
                <div className={`p-2 rounded-xl ${iconStyles[iconColor]}`}>
                    <Icon size={20} />
                </div>
                <div className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md flex items-center gap-0.5 ${trendStyles[trendColor]}`}>
                    {trend.startsWith('+') ? '↗' : '↘'} {trend.substring(1)}
                </div>
            </div>
            <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">{label}</h3>
            <p className="text-xl font-bold text-gray-900 leading-none">{value}</p>
        </div>
    );
}

