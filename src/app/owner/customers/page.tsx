import { UserService } from "@/services/UserService";
import CustomersView from "@/components/owner/customers/CustomersView";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export default async function OwnerCustomersPage() {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== "OWNER") {
        redirect("/auth/login");
    }

    // Fetch initial customers
    const result = await UserService.getCustomers(1, 20);

    return (
        <div className="p-4 md:p-10 pb-20 md:pb-10">
            <CustomersView initialCustomers={result.data} />
        </div>
    );
}
