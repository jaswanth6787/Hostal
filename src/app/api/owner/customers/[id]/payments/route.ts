import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { PaymentService } from "@/services/PaymentService";
import { ApiResponse } from "@/lib/api-response";
import logger from "@/lib/logger";

export const dynamic = "force-dynamic";

export async function GET(req: Request, { params }: { params: { id: string } }) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || session.user.role !== 'OWNER') {
            return ApiResponse.forbidden();
        }

        // params.id is the bookingId
        const payments = await PaymentService.getPaymentsByBookingId(params.id);

        return ApiResponse.success(payments);
    } catch (error: any) {
        logger.error("Customer Payments API Error", { error });
        return ApiResponse.internalError();
    }
}
