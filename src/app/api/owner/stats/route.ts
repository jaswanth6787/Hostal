import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { DashboardService } from "@/services/DashboardService";
import { ApiResponse } from "@/lib/api-response";
import logger from "@/lib/logger";

export const revalidate = 60;

export async function GET() {
    try {
        const session = await getServerSession(authOptions);

        if (!session) {
            return ApiResponse.unauthorized();
        }

        if (session.user.role !== "OWNER") {
            return ApiResponse.forbidden();
        }

        const data = await DashboardService.getStats();

        return ApiResponse.success(data, "Statistics fetched successfully");
    } catch (error: any) {
        logger.error("Dashboard Stats API Error", { error });
        return ApiResponse.internalError();
    }
}
