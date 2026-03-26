import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { PaymentService } from "@/services/PaymentService";
import { ApiResponse } from "@/lib/api-response";
import logger from "@/lib/logger";
import { PaymentStatus } from "@prisma/client";

export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || session.user.role !== "OWNER") {
            return ApiResponse.forbidden();
        }

        const { searchParams } = new URL(req.url);
        const page = parseInt(searchParams.get("page") || "1");
        const limit = parseInt(searchParams.get("limit") || "10");
        const status = searchParams.get("status") as PaymentStatus || undefined;

        const result = await PaymentService.getPaginatedPayments(page, limit, status);

        return ApiResponse.success(result.data, "Payments fetched successfully", result.metadata);
    } catch (error) {
        logger.error("Fetch Payments API Error:", { error });
        return ApiResponse.internalError();
    }
}
