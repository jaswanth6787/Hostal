"use client";

import { useEffect, useState } from "react";
import {
    BarChart3, TrendingUp, Users, Bed,
    MessageSquare, Download, Loader2,
    ArrowUpRight, ArrowDownRight, PieChart as PieIcon,
    Calendar, Filter
} from "lucide-react";
import axios from "axios";
import { toast } from "react-hot-toast";
import { exportToExcel } from "@/lib/export";

export default function OwnerReportsPage() {
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchReports();
    }, []);

    const fetchReports = async () => {
        try {
            const response = await axios.get("/api/owner/reports");
            setData(response.data.data);
        } catch (error) {
            console.error("Error fetching reports:", error);
            toast.error("Failed to load analytics");
        } finally {
            setLoading(false);
        }
    };

    const handleExport = () => {
        if (!data) return;

        try {
            const sheets = [
                {
                    name: "Financials",
                    data: data.financials.trends.map((t: any) => ({
                        Month: t.month,
                        Revenue: t.revenue
                    }))
                },
                {
                    name: "Occupancy",
                    data: data.occupancy.byFloor.map((f: any) => ({
                        Floor: f.name,
                        Total_Beds: f.total,
                        Occupied_Beds: f.occupied,
                        Occupancy_Rate: `${f.rate}%`
                    }))
                },
                {
                    name: "Demographics",
                    data: [
                        ...data.demographics.gender.map((g: any) => ({
                            Category: "Gender",
                            Label: g.name,
                            Count: g.value
                        })),
                        ...data.demographics.occupation.map((o: any) => ({
                            Category: "Occupation",
                            Label: o.name,
                            Count: o.value
                        }))
                    ]
                }
            ];

            exportToExcel(sheets, "Palani_Grand_Reports");
            toast.success("Excel report downloaded!");
        } catch (error) {
            console.error("Export Error:", error);
            toast.error("Failed to generate Excel file");
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh]">
                <Loader2 size={40} className="animate-spin text-blue-600 mb-4" />
                <p className="text-gray-500 font-medium anim-pulse">Generating your reports...</p>
            </div>
        );
    }

    return (
        <div className="space-y-8 pb-10">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Hostel Analytics</h1>
                    <p className="text-gray-500 text-sm mt-1">Deep dive into your operations, revenue, and growth.</p>
                </div>
                <div className="flex items-center gap-3">
                    <button className="flex items-center gap-2 px-4 py-2 bg-gray-50 text-gray-600 rounded-xl text-sm font-bold border border-gray-100 hover:bg-white transition-all">
                        <Calendar size={18} />
                        Last 6 Months
                    </button>
                    <button
                        onClick={handleExport}
                        className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all"
                    >
                        <Download size={18} />
                        Export to Excel
                    </button>
                </div>
            </div>

            {/* Quick KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: "Total Revenue", value: `₹${data.financials.totalRevenue.toLocaleString()}`, sub: "Last 6 months", icon: <TrendingUp />, color: "bg-blue-50 text-blue-600" },
                    { label: "Avg. Occupancy", value: `${data.occupancy.rate}%`, sub: `${data.occupancy.occupied}/${data.occupancy.total} Beds`, icon: <Bed />, color: "bg-emerald-50 text-emerald-600" },
                    { label: "Active Residents", value: data.occupancy.occupied, sub: "Currently staying", icon: <Users />, color: "bg-purple-50 text-purple-600" },
                    { label: "Service Score", value: `${data.service.resolutionRate}%`, sub: `${data.service.resolvedComplaints} Issues Fixed`, icon: <MessageSquare />, color: "bg-amber-50 text-amber-600" },
                ].map((kpi, idx) => (
                    <div key={idx} className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-md transition-all group">
                        <div className="flex justify-between items-start mb-4">
                            <div className={`p-3 rounded-2xl ${kpi.color} transition-transform group-hover:scale-110`}>
                                {kpi.icon}
                            </div>
                            <span className="p-1 px-2 rounded-lg bg-gray-50 text-emerald-600 text-[10px] font-bold flex items-center gap-1">
                                <ArrowUpRight size={12} /> +12%
                            </span>
                        </div>
                        <p className="text-gray-400 text-[11px] font-bold uppercase tracking-widest">{kpi.label}</p>
                        <h3 className="text-2xl font-extrabold text-gray-900 mt-1">{kpi.value}</h3>
                        <p className="text-gray-400 text-xs mt-2 font-medium">{kpi.sub}</p>
                    </div>
                ))}
            </div>

            {/* Main Charts Area */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Revenue Trend - Simplified Visualization */}
                <div className="lg:col-span-8 bg-white rounded-[2.5rem] border border-gray-100 shadow-sm p-8">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h3 className="text-lg font-bold text-gray-900">Revenue Trends</h3>
                            <p className="text-xs text-gray-400 mt-0.5">Monthly earnings growth (last 6 months)</p>
                        </div>
                        <div className="flex gap-2">
                            <div className="w-3 h-3 rounded-full bg-blue-600" />
                            <span className="text-[10px] font-bold text-gray-400 uppercase">Revenue</span>
                        </div>
                    </div>

                    <div className="h-64 flex items-end justify-between gap-4 px-2">
                        {data.financials.trends.map((trend: any, idx: number) => {
                            const maxRev = Math.max(...data.financials.trends.map((t: any) => t.revenue), 1);
                            const height = Math.max((trend.revenue / maxRev) * 100, 5); // min 5% height
                            return (
                                <div key={idx} className="flex-1 flex flex-col items-center group relative">
                                    <div
                                        style={{ height: `${height}%` }}
                                        className="w-full bg-blue-500 rounded-t-xl transition-all duration-500 group-hover:bg-blue-600 cursor-help"
                                    >
                                        <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[10px] font-bold py-1 px-2 rounded hidden group-hover:block whitespace-nowrap z-10 transition-all">
                                            ₹{trend.revenue.toLocaleString()}
                                        </div>
                                    </div>
                                    <span className="mt-4 text-[10px] font-bold text-gray-400 uppercase tracking-tighter">
                                        {trend.month}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Floor Occupancy Breakdown */}
                <div className="lg:col-span-4 bg-white rounded-[2.5rem] border border-gray-100 shadow-sm p-8 flex flex-col">
                    <h3 className="text-lg font-bold text-gray-900 mb-6">Floor Occupancy</h3>
                    <div className="space-y-6 flex-1">
                        {data.occupancy.byFloor.map((floor: any, idx: number) => (
                            <div key={idx} className="space-y-2">
                                <div className="flex justify-between items-center text-xs font-bold uppercase tracking-tight">
                                    <span className="text-gray-900">{floor.name}</span>
                                    <span className="text-blue-600">{floor.rate}%</span>
                                </div>
                                <div className="h-2 w-full bg-gray-50 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-blue-600 rounded-full transition-all duration-1000"
                                        style={{ width: `${floor.rate}%` }}
                                    />
                                </div>
                                <p className="text-[10px] text-gray-400 font-medium">
                                    {floor.occupied} beds taken out of {floor.total}
                                </p>
                            </div>
                        ))}
                    </div>
                    <div className="mt-8 pt-8 border-t border-gray-50">
                        <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100 flex items-center gap-4">
                            <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-blue-600 shadow-sm border border-blue-100">
                                <BarChart3 size={20} />
                            </div>
                            <div>
                                <p className="text-[11px] font-bold text-blue-800 uppercase leading-none mb-1">Growth Tip</p>
                                <p className="text-[10px] text-blue-600 font-medium leading-tight">Floor 2 has {data.occupancy.byFloor.find((f: any) => f.name === 'Floor 2')?.total - data.occupancy.byFloor.find((f: any) => f.name === 'Floor 2')?.occupied || 2} vacancies. Post ads to fill them!</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom Row Distributions */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm p-8">
                    <div className="flex items-center gap-3 mb-8">
                        <div className="p-2 bg-purple-50 text-purple-600 rounded-xl">
                            <PieIcon size={20} />
                        </div>
                        <h3 className="text-lg font-bold text-gray-900">Gender Distribution</h3>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        {data.demographics.gender.map((item: any, idx: number) => (
                            <div key={idx} className="p-6 bg-gray-50 rounded-[2rem] border border-white shadow-sm flex flex-col items-center text-center">
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">{item.name}</p>
                                <span className="text-3xl font-black text-gray-900">{item.value}</span>
                                <div className="mt-2 text-[10px] font-bold px-2 py-0.5 bg-white border border-gray-100 rounded-lg text-gray-500">
                                    {Math.round((item.value / data.occupancy.occupied) * 100) || 0}%
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm p-8">
                    <div className="flex items-center gap-3 mb-8">
                        <div className="p-2 bg-amber-50 text-amber-600 rounded-xl">
                            <Users size={20} />
                        </div>
                        <h3 className="text-lg font-bold text-gray-900">Top Occupations</h3>
                    </div>
                    <div className="space-y-4">
                        {data.demographics.occupation.map((item: any, idx: number) => (
                            <div key={idx} className="flex items-center justify-between p-4 px-6 bg-gray-50 rounded-2xl border border-white shadow-sm transition-all hover:translate-x-1">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-xs font-bold text-gray-400 border border-gray-100">
                                        {idx + 1}
                                    </div>
                                    <span className="text-sm font-bold text-gray-700">{item.name}</span>
                                </div>
                                <span className="text-xs font-black text-blue-600 bg-blue-50 px-3 py-1 rounded-lg">
                                    {item.value} Residents
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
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
