import Navbar from "@/components/layout/Navbar";
import PaymentsClient from "./PaymentsClient";
import CustomerLayout from "@/app/components/customer/CustomerLayout";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function PaymentsPage() {
    const session = await getServerSession(authOptions);

    if (!session) {
        redirect("/login");
    }

    return (
        <CustomerLayout navbar={<Navbar />} user={session.user}>
            <PaymentsClient />
        </CustomerLayout>
    );
}
