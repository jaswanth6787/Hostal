import { PaymentService } from "@/services/PaymentService";
import { ApiResponse } from "@/lib/api-response";
import logger from "@/lib/logger";

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;

        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
            return ApiResponse.error("Missing parameters", 400);
        }

        await PaymentService.verifyRazorpayPayment(
            razorpay_order_id, 
            razorpay_payment_id, 
            razorpay_signature
        );

        return ApiResponse.success(null, "Payment verified successfully");
    } catch (error: any) {
        logger.error("Razorpay Verify API Error", { error });
        
        if (error.message === "Invalid signature") {
            return ApiResponse.error(error.message, 400);
        }
        
        return ApiResponse.internalError();
    }
}
