import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { InfrastructureService } from "@/services/InfrastructureService";
import { ApiResponse } from "@/lib/api-response";
import logger from "@/lib/logger";

export const revalidate = 60;

export async function GET() {
    try {
        const session = await getServerSession(authOptions);

        if (!session || session.user.role !== "OWNER") {
            return ApiResponse.forbidden();
        }

        const hierarchy = await InfrastructureService.getHierarchy();
        return ApiResponse.success(hierarchy);
    } catch (error) {
        logger.error("Fetch Infrastructure API Error:", { error });
        return ApiResponse.internalError();
    }
}
