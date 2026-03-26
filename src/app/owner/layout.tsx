"use client";

import OwnerLayout from "@/components/owner/OwnerLayout";
import { usePathname } from "next/navigation";

const TITLE_MAP: Record<string, string> = {
    "dashboard": "Dashboard",
    "bookings": "Booking Requests",
    "rooms": "Rooms & Beds Management",
    "customers": "Customer Management",
    "payments": "Payment History",
    "reports": "Reports & Analytics",
    "settings": "Settings",
};

export default function Layout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const segment = pathname.split("/").pop() || "dashboard";
    const title = TITLE_MAP[segment] || "PG Manager";

    return (
        <OwnerLayout title={title}>
            {children}
        </OwnerLayout>
    );
}
