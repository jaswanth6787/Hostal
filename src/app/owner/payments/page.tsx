import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { PaymentService } from "@/services/PaymentService";
import PaymentsView from "@/components/owner/payments/PaymentsView";
import axios from "axios";

// Helper to fetch upcoming from API since it uses native Mongo driver logic for now
async function getUpcoming(baseUrl: string) {
    try {
        const response = await fetch(`${baseUrl}/api/owner/payments/upcoming`, {
            cache: 'no-store'
        });
        if (!response.ok) return [];
        return await response.json();
    } catch (error) {
        console.error("Failed to fetch upcoming payments:", error);
        return [];
    }
}

export default async function OwnerPaymentsPage() {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== "OWNER") {
        redirect("/auth/login");
    }

    // Fetch historical payments via Service
    const paymentsResult = await PaymentService.getPaginatedPayments(1, 100);
    
    // For upcoming, we'll hit the API route internally (since it has complex Mongo logic not yet refactored to Service)
    // In a real production app, we would use a shared utility function.
    // For this Server Component, we'll use a fetch to the local API.
    const protocol = process.env.NODE_ENV === 'development' ? 'http' : 'https';
    const host = process.env.VERCEL_URL || 'localhost:3000';
    const baseUrl = `${protocol}://${host}`;
    
    // Note: fetch in SC might need full URL.
    const upcoming = await getUpcoming(baseUrl);

    return (
        <div className="p-4 md:p-10 pb-20 md:pb-10">
            <PaymentsView 
                initialPayments={paymentsResult.data} 
                initialUpcoming={upcoming} 
            />
        </div>
    );
}
