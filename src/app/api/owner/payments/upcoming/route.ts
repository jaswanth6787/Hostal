import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { PaymentService } from "@/services/PaymentService";
import { ApiResponse } from "@/lib/api-response";
import logger from "@/lib/logger";

export async function GET() {
    try {
        const session = await getServerSession(authOptions);
        if (!session || session.user.role !== 'OWNER') {
            return ApiResponse.forbidden();
        }

        const upcomingPayments = await PaymentService.getUpcomingPayments();
        return ApiResponse.success(upcomingPayments);
    } catch (error: any) {
        logger.error("Upcoming Payments API Error", { error });
        return ApiResponse.internalError();
    }
}
