import Link from "next/link";
import Image from "next/image";
import { Search, Shield, Coffee, Wifi, Thermometer, ArrowRight, Star, Flame, Droplets } from "lucide-react";
import Navbar from "@/components/layout/Navbar";

export default function HomePage() {
    return (
        <div className="min-h-screen">
            <Navbar />

            {/* Hero Section */}
            <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-[900px] z-0">
                    <Image
                        src="/hero-bg.png"
                        alt="Palani Grand Hostel Interior"
                        fill
                        className="object-cover"
                        priority
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-white/95 via-white/40 to-white/95" />
                </div>
                {/* <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[600px] bg-gradient-to-b from-indigo-50/50 to-transparent -z-10" /> */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-50 text-indigo-600 text-sm font-semibold mb-8 animate-fade-in">
                        <Star size={16} className="fill-current" />
                        <span>Premium Co-Living in Madhapur</span>
                    </div>
                    <h1 className="text-4xl md:text-5xl lg:text-7xl font-extrabold text-gray-900 tracking-tight mb-8">
                        Experience the <span className="text-indigo-600">Grand</span> Way <br className="hidden md:block" /> of Living Together
                    </h1>
                    <p className="max-w-2xl mx-auto text-xl text-gray-600 mb-10 leading-relaxed">
                        Premium amenities, delicious food included, and a vibrant community.
                        Located in the heart of Hyderabad's tech hub.
                    </p>
                    <div className="flex flex-col sm:flex-row justify-center gap-4 w-full sm:w-auto px-6 sm:px-0">
                        <Link
                            href="/rooms"
                            className="bg-indigo-600 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-200 hover:scale-105 active:scale-95 flex items-center justify-center gap-2 w-full sm:w-auto"
                        >
                            Book Your Bed <ArrowRight size={20} />
                        </Link>
                        <Link
                            href="/about"
                            className="bg-white text-gray-900 border-2 border-gray-100 px-8 py-4 rounded-xl font-bold text-lg hover:border-indigo-100 hover:bg-indigo-50/30 transition-all flex items-center justify-center gap-2 w-full sm:w-auto active:scale-95"
                        >
                            Explore PG Rooms
                        </Link>
                    </div>

                    <div className="mt-20 grid grid-cols-2 lg:grid-cols-4 gap-8 max-w-4xl mx-auto">
                        <div className="flex flex-col items-center gap-2">
                            <span className="text-3xl font-bold text-gray-900">5+</span>
                            <span className="text-gray-500 font-medium">Floors</span>
                        </div>
                        <div className="flex flex-col items-center gap-2">
                            <span className="text-3xl font-bold text-gray-900">100+</span>
                            <span className="text-gray-500 font-medium">Beds</span>
                        </div>
                        <div className="flex flex-col items-center gap-2">
                            <span className="text-3xl font-bold text-gray-900">4.8</span>
                            <span className="text-gray-500 font-medium">Rating</span>
                        </div>
                        <div className="flex flex-col items-center gap-2">
                            <span className="text-3xl font-bold text-gray-900">24/7</span>
                            <span className="text-gray-500 font-medium">Support</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Amenities Section */}
            <section className="py-24 bg-gray-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">Why Choose Palani Grand?</h2>
                        <p className="text-gray-600 max-w-2xl mx-auto">Everything you need for a comfortable stay in Hyderabad.</p>
                    </div>
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                        <div className="p-8 bg-white rounded-3xl shadow-sm hover:shadow-xl transition-all border border-gray-100 hover:-translate-y-1">
                            <div className="w-14 h-14 bg-orange-50 text-orange-600 rounded-2xl flex items-center justify-center mb-6">
                                <Coffee size={28} />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-3">Delicious Food Included</h3>
                            <p className="text-gray-600 leading-relaxed">Three nutritious meals served daily. Home-style cooking to make you feel at home.</p>
                        </div>
                        <div className="p-8 bg-white rounded-3xl shadow-sm hover:shadow-xl transition-all border border-gray-100 hover:-translate-y-1">
                            <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-6">
                                <Wifi size={28} />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-3">High-Speed Wi-Fi</h3>
                            <p className="text-gray-600 leading-relaxed">Dedicated bandwidth for your WFH or study needs. Uninterrupted connectivity.</p>
                        </div>
                        <div className="p-8 bg-white rounded-3xl shadow-sm hover:shadow-xl transition-all border border-gray-100 hover:-translate-y-1">
                            <div className="w-14 h-14 bg-green-50 text-green-600 rounded-2xl flex items-center justify-center mb-6">
                                <Shield size={28} />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-3">24/7 Security</h3>
                            <p className="text-gray-600 leading-relaxed">CCTV surveillance, and 24/7 security personnel for your safety.</p>
                        </div>
                        <div className="p-8 bg-white rounded-3xl shadow-sm hover:shadow-xl transition-all border border-gray-100 hover:-translate-y-1">
                            <div className="w-14 h-14 bg-cyan-50 text-cyan-600 rounded-2xl flex items-center justify-center mb-6">
                                <Thermometer size={28} />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-3">AC & Non-AC Rooms</h3>
                            <p className="text-gray-600 leading-relaxed">Choose your comfort. Fully ventilated rooms with modern interior design.</p>
                        </div>
                        <div className="p-8 bg-white rounded-3xl shadow-sm hover:shadow-xl transition-all border border-gray-100 hover:-translate-y-1">
                            <div className="w-14 h-14 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center mb-6">
                                <Flame size={28} />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-3">Hot Water Facility</h3>
                            <p className="text-gray-600 leading-relaxed">24/7 hot water supply available in all washrooms for your convenience.</p>
                        </div>
                        <div className="p-8 bg-white rounded-3xl shadow-sm hover:shadow-xl transition-all border border-gray-100 hover:-translate-y-1">
                            <div className="w-14 h-14 bg-sky-50 text-sky-600 rounded-2xl flex items-center justify-center mb-6">
                                <Droplets size={28} />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-3">24/7 Water Facility</h3>
                            <p className="text-gray-600 leading-relaxed">Uninterrupted fresh water supply ensures you never run dry.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Pricing Teaser */}
            <section className="py-24">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="bg-gray-900 rounded-[2.5rem] p-12 lg:p-20 relative overflow-hidden">
                        <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-12">
                            <div className="text-center lg:text-left">
                                <h2 className="text-4xl font-bold text-white mb-6 leading-tight">Living shouldn't be <br /> expensive.</h2>
                                <p className="text-gray-400 text-lg mb-8 max-w-md">Our pricing starts from just ₹8,000 per month including all facilities.</p>
                                <Link
                                    href="/rooms"
                                    className="inline-flex items-center gap-2 bg-indigo-600 text-white px-8 py-4 rounded-2xl font-bold hover:bg-indigo-700 transition-all hover:gap-4"
                                >
                                    View Full Price List <ArrowRight size={20} />
                                </Link>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 w-full max-w-4xl">
                                <div className="bg-white/10 backdrop-blur-md p-6 rounded-3xl border border-white/10">
                                    <span className="text-gray-400 text-xs font-semibold uppercase tracking-wider">Budget Friendly</span>
                                    <div className="flex items-baseline gap-1 mt-2">
                                        <span className="text-3xl font-bold text-white">₹7,500</span>
                                        <span className="text-gray-400 text-sm">/mo</span>
                                    </div>
                                    <p className="text-indigo-400 font-medium mt-4 text-sm">3 Sharing (Non-AC)</p>
                                </div>
                                <div className="bg-white/10 backdrop-blur-md p-6 rounded-3xl border border-white/10">
                                    <span className="text-gray-400 text-xs font-semibold uppercase tracking-wider">Starting from</span>
                                    <div className="flex items-baseline gap-1 mt-2">
                                        <span className="text-3xl font-bold text-white">₹8,000</span>
                                        <span className="text-gray-400 text-sm">/mo</span>
                                    </div>
                                    <p className="text-indigo-400 font-medium mt-4 text-sm">4 Sharing (Non-AC)</p>
                                </div>
                                <div className="bg-indigo-600 p-6 rounded-3xl border border-indigo-500 shadow-2xl">
                                    <span className="text-indigo-200 text-xs font-semibold uppercase tracking-wider">Most Popular</span>
                                    <div className="flex items-baseline gap-1 mt-2">
                                        <span className="text-3xl font-bold text-white">₹12,000</span>
                                        <span className="text-gray-400 text-sm">/mo</span>
                                    </div>
                                    <p className="text-white font-medium mt-4 text-sm">2 Sharing (AC Room)</p>
                                </div>
                            </div>
                        </div>
                        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 blur-[100px] -z-0 rounded-full" />
                        <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-500/10 blur-[100px] -z-0 rounded-full" />
                    </div>
                </div>
            </section>
        </div>
    );
}
