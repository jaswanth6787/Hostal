
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { NoticeService } from "@/services/NoticeService";
import { ApiResponse } from "@/lib/api-response";
import logger from "@/lib/logger";
import { NoticeCreateSchema } from "@/lib/validations";

export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || session.user.role !== "OWNER") {
            return ApiResponse.forbidden();
        }

        const result = await NoticeService.getDashboardFeed();

        return ApiResponse.success(result);
    } catch (error) {
        logger.error("Notices API Error:", { error });
        return ApiResponse.internalError();
    }
}

import { sanitizeString } from "@/lib/validation";

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || session.user.role !== "OWNER") {
            return ApiResponse.forbidden();
        }

        const body = await req.json();
        const validation = NoticeCreateSchema.safeParse(body);

        if (!validation.success) {
            return ApiResponse.error(validation.error.issues[0].message, 400);
        }

        const notice = await NoticeService.createNotice(validation.data, session.user.id);

        return ApiResponse.success(notice, "Notice created successfully", undefined, 201);
    } catch (error) {
        logger.error("Notice Creation Error:", { error });
        return ApiResponse.internalError();
    }
}
