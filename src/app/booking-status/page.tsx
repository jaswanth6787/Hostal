import BookingStatusClient from "./BookingStatusClient";
import CustomerLayout from "@/app/components/customer/CustomerLayout";
import Navbar from "@/components/layout/Navbar";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function BookingStatusPage() {
    const session = await getServerSession(authOptions);

    if (!session) {
        redirect("/login");
    }

    return (
        <CustomerLayout navbar={<Navbar />} user={session.user}>
            <BookingStatusClient />
        </CustomerLayout>
    );
}
