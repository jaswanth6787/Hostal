import { NextResponse } from "next/server";
import { PaymentService } from "@/services/PaymentService";
import logger from "@/lib/logger";

const HOST_URL = process.env.NEXTAUTH_URL || "http://localhost:3000";

export async function GET(req: Request) {
    const url = new URL(req.url);
    const merchantTransactionId = url.searchParams.get("id");

    if (!merchantTransactionId) {
        return NextResponse.redirect(`${HOST_URL}/payments?status=failure`);
    }

    try {
        const result = await PaymentService.validatePhonePePayment(merchantTransactionId);

        if (result.success) {
            return NextResponse.redirect(`${HOST_URL}/payments?status=success&amount=${result.amount}`);
        } else {
            return NextResponse.redirect(`${HOST_URL}/payments?status=failure`);
        }
    } catch (error) {
        logger.error("Payment Validate Error:", { error });
        return NextResponse.redirect(`${HOST_URL}/payments?status=failure`);
    }
}

export async function POST(req: Request) {
    return GET(req);
}
