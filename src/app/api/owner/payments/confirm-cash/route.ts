import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { PaymentService } from "@/services/PaymentService";
import { ApiResponse } from "@/lib/api-response";
import logger from "@/lib/logger";

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || session.user.role !== 'OWNER') {
            return ApiResponse.forbidden();
        }

        const { paymentId } = await req.json();
        if (!paymentId) {
            return ApiResponse.error("Payment ID is required", 400);
        }

        await PaymentService.confirmCashPayment(paymentId);

        return ApiResponse.success(null, "Cash payment confirmed successfully");
    } catch (error: any) {
        logger.error("Confirm Cash API Error", { error });
        return ApiResponse.internalError();
    }
}
