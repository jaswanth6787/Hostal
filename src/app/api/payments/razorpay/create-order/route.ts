import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import Razorpay from "razorpay";
import { PaymentRepository } from "@/repositories/PaymentRepository";
import { ApiResponse } from "@/lib/api-response";
import logger from "@/lib/logger";

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return ApiResponse.unauthorized();
        }

        const body = await req.json();
        const { amount, paymentId } = body;

        if (!amount || !paymentId) {
            return ApiResponse.error("Amount and Payment ID are required", 400);
        }

        // Initialize Razorpay
        const razorpay = new Razorpay({
            key_id: process.env.RAZORPAY_KEY_ID!,
            key_secret: process.env.RAZORPAY_KEY_SECRET!,
        });

        const amountInPaise = Math.round(amount * 100);

        const options = {
            amount: amountInPaise,
            currency: "INR",
            receipt: `rcpt_${paymentId}`,
        };

        const order = await razorpay.orders.create(options);

        // Update Payment record in DB with Razorpay Order ID using Repository
        await PaymentRepository.update(paymentId, { 
            razorpayOrderId: order.id, 
            updatedAt: new Date() 
        });

        return ApiResponse.success({
            orderId: order.id,
            amount: order.amount,
            currency: order.currency,
        }, "Order created successfully");
    } catch (error: any) {
        logger.error("Razorpay Create Order Error", { error });
        return ApiResponse.internalError();
    }
}
