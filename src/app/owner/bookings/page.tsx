import { BookingService } from "@/services/BookingService";
import { InfrastructureService } from "@/services/InfrastructureService";
import BookingsView from "@/components/owner/bookings/BookingsView";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export default async function OwnerBookingsPage() {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== "OWNER") {
        redirect("/auth/login");
    }

    // Fetch initial pending bookings
    const bookingsResult = await BookingService.getPaginatedBookings(1, 10, "PENDING");
    
    // Fetch infrastructure for room assignment
    const infrastructure = await InfrastructureService.getHierarchy();

    return (
        <div className="p-4 md:p-10 pb-20 md:pb-10">
            <BookingsView 
                initialBookings={bookingsResult.data} 
                infrastructure={infrastructure} 
            />
        </div>
    );
}
