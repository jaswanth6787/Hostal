import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { ComplaintService } from "@/services/ComplaintService";
import { ApiResponse } from "@/lib/api-response";
import logger from "@/lib/logger";
import { ComplaintUpdateSchema } from "@/lib/validations";

export async function GET(req: Request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || session.user.role !== "OWNER") {
            return ApiResponse.forbidden();
        }

        const { searchParams } = new URL(req.url);
        const page = parseInt(searchParams.get("page") || "1");
        const limit = parseInt(searchParams.get("limit") || "10");

        const result = await ComplaintService.getPaginatedComplaints(page, limit);

        return ApiResponse.success(result.data, "Complaints fetched successfully", result.metadata);
    } catch (error) {
        logger.error("Error fetching complaints:", { error });
        return ApiResponse.internalError();
    }
}

export async function PATCH(req: Request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || session.user.role !== "OWNER") {
            return ApiResponse.forbidden();
        }

        const body = await req.json();
        const validation = ComplaintUpdateSchema.safeParse(body);

        if (!validation.success) {
            return ApiResponse.error(validation.error.issues[0].message, 400);
        }

        const { id, status } = validation.data;

        const updatedComplaint = await ComplaintService.updateStatus(id, status, session.user.id);

        return ApiResponse.success(updatedComplaint, "Complaint updated successfully");
    } catch (error) {
        logger.error("Error updating complaint:", { error });
        return ApiResponse.internalError();
    }
}
