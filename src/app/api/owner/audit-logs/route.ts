
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { AuditService } from "@/services/AuditService";
import { ApiResponse } from "@/lib/api-response";
import logger from "@/lib/logger";

export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || session.user.role !== "OWNER") {
            return ApiResponse.forbidden();
        }

        const { searchParams } = new URL(req.url);
        const page = parseInt(searchParams.get("page") || "1");
        const limit = parseInt(searchParams.get("limit") || "10");
        const type = searchParams.get("type");
        const action = searchParams.get("action");

        const result = await AuditService.getPaginatedLogs(page, limit, { type, action });

        return ApiResponse.success(result.data, "Audit logs fetched successfully", result.metadata);
    } catch (error) {
        logger.error("Audit Logs API Error:", { error });
        return ApiResponse.internalError();
    }
}
