import { PaymentService } from "@/services/PaymentService";
import { ApiResponse } from "@/lib/api-response";
import logger from "@/lib/logger";

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { txnid, amount, productinfo, firstname, email } = body;

        if (!txnid || !amount || !productinfo || !firstname || !email) {
            return ApiResponse.error("Missing required fields", 400);
        }

        const hash = await PaymentService.generatePayUHash({
            txnid,
            amount,
            productinfo,
            firstname,
            email
        });

        return ApiResponse.success({ hash });
    } catch (error) {
        logger.error("Hash Generation Error:", { error });
        return ApiResponse.internalError();
    }
}
