import { ApiResponse } from "@/lib/api-response";
import crypto from "crypto";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return ApiResponse.unauthorized();
        }

        const body = await req.json();
        const { orderCreationId, razorpayPaymentId, razorpayOrderId, razorpaySignature } = body;

        const key_secret = process.env.RAZORPAY_KEY_SECRET;

        // Mock verification if keys missing in dev
        if (!key_secret && process.env.NODE_ENV === 'development') {
            // Mock success
        } else if (!key_secret) {
            return ApiResponse.internalError("Server Configuration Error: Razorpay Secret Missing");
        } else {
            // Verify Signature
            const shasum = crypto.createHmac("sha256", key_secret);
            shasum.update(`${orderCreationId}|${razorpayPaymentId}`);
            const digest = shasum.digest("hex");

            if (digest !== razorpaySignature) {
                return ApiResponse.error("Transaction signature verification failed", 400);
            }
        }

        const booking = await prisma.booking.findFirst({
            where: { userId: session.user.id },
            orderBy: { createdAt: 'desc' }
        });

        if (!booking) {
            return ApiResponse.error("Booking not found", 404);
        }

        const payment = await prisma.payment.create({
            data: {
                bookingId: booking.id,
                amount: booking.rentAmount, // approximated
                method: "RAZORPAY",
                status: "SUCCESS",
                createdAt: new Date()
            }
        });

        return ApiResponse.success({ id: payment.id });
    } catch (error) {
        console.error("Verification Error:", error);
        return ApiResponse.internalError();
    }
}
