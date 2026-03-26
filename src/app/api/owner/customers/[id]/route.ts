import { ApiResponse } from "@/lib/api-response";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function DELETE(
    req: Request,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || session.user.role !== "OWNER") {
            return ApiResponse.forbidden();
        }

        const customerId = params.id;
        if (!customerId) {
            return ApiResponse.error("Customer ID is required", 400);
        }

        const customer = await prisma.user.findUnique({
            where: { id: customerId },
        });

        if (!customer) {
            return ApiResponse.error("Customer not found", 404);
        }

        await prisma.user.delete({
            where: { id: customerId },
        });

        return ApiResponse.success(null, "Customer deleted successfully");

    } catch (error) {
        console.error("Delete Customer Error:", error);
        return ApiResponse.internalError();
    }
}
