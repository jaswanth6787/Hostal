import { ApiResponse } from "@/lib/api-response";
import Razorpay from "razorpay";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return ApiResponse.unauthorized();
        }

        const body = await req.json();
        const { amount, bookingId } = body;

        if (!amount || !bookingId) {
            return ApiResponse.error("Amount and Booking ID are required", 400);
        }

        const key_id = process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
        const key_secret = process.env.RAZORPAY_KEY_SECRET;

        if (!key_id || !key_secret) {
            console.error("Razorpay keys missing");
            if (process.env.NODE_ENV === 'development') {
                return ApiResponse.success({
                    id: "order_mock_" + Date.now(),
                    currency: "INR",
                    amount: amount * 100
                });
            }
            return ApiResponse.internalError("Razorpay Keys Missing on Server");
        }

        const razorpay = new Razorpay({
            key_id: key_id,
            key_secret: key_secret,
        });

        const options = {
            amount: Math.round(amount * 100), // amount in paisa
            currency: "INR",
            receipt: `receipt_${bookingId.substring(0, 8)}_${Date.now()}`,
        };

        const order = await razorpay.orders.create(options);
        return ApiResponse.success(order);
    } catch (error) {
        console.error("Razorpay Order Error:", error);
        return ApiResponse.internalError("Failed to create Razorpay order");
    }
}
