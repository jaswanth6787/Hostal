import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { PaymentService } from "@/services/PaymentService";
import { ApiResponse } from "@/lib/api-response";
import logger from "@/lib/logger";

export async function GET() {
    try {
        const session = await getServerSession(authOptions);

        if (!session || session.user.role !== "CUSTOMER") {
            return ApiResponse.unauthorized();
        }

        const data = await PaymentService.getUserPaymentsDetail(session.user.id);

        return ApiResponse.success(data);
    } catch (error: any) {
        logger.error("User Payments API Error", { error });
        return ApiResponse.internalError();
    }
}
