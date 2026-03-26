import { ApiResponse } from "@/lib/api-response";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { RoomService } from "@/services/RoomService";
import logger from "@/lib/logger";

export async function DELETE(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || session.user.role !== "OWNER") {
            return ApiResponse.forbidden();
        }

        const bedId = params.id;

        if (!bedId) {
            return ApiResponse.error("Bed ID missing", 400);
        }

        await RoomService.deleteBed(bedId, session.user.id);

        return ApiResponse.success(null, "Bed deleted successfully");
    } catch (error: any) {
        logger.error("Delete Bed Error:", { error });
        if (error.message === "BED_OCCUPIED") {
            return ApiResponse.error("Cannot delete an occupied bed.", 400);
        }
        if (error.message === "BED_NOT_FOUND") {
            return ApiResponse.error("Bed not found", 404);
        }
        return ApiResponse.internalError();
    }
}
