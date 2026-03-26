import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { UserService } from "@/services/UserService";
import { ApiResponse } from "@/lib/api-response";
import logger from "@/lib/logger";

export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session) {
            return ApiResponse.unauthorized();
        }

        if (session.user.role !== "OWNER") {
            return ApiResponse.forbidden();
        }

        const { searchParams } = new URL(req.url);
        const page = parseInt(searchParams.get("page") || "1");
        const limit = parseInt(searchParams.get("limit") || "10");
        const search = searchParams.get("search") || undefined;

        const result = await UserService.getCustomers(page, limit, search);

        return ApiResponse.success(result.data, "Customers fetched successfully", result.metadata);
    } catch (error) {
        logger.error("Fetch Customers API Error:", { error });
        return ApiResponse.internalError();
    }
}
