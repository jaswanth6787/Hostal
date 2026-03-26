import { ApiResponse } from "@/lib/api-response";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { FloorService } from "@/services/FloorService";
import logger from "@/lib/logger";

export async function GET() {
    try {
        const session = await getServerSession(authOptions);
        if (!session || session.user.role !== "OWNER") {
            return ApiResponse.forbidden();
        }

        const floors = await FloorService.getAllFloors();
        return ApiResponse.success(floors);
    } catch (error) {
        logger.error("Fetch Floors API Error:", { error });
        return ApiResponse.internalError();
    }
}

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || session.user.role !== "OWNER") {
            return ApiResponse.forbidden();
        }

        const body = await req.json();
        const { number, name } = body;

        if (number === undefined || !name) {
            return ApiResponse.error("Number and Name are required", 400);
        }

        const floor = await FloorService.createFloor(parseInt(String(number)), name);
        return ApiResponse.success(floor, "Floor created successfully", undefined, 201);
    } catch (error: any) {
        logger.error("Create Floor API Error:", { error: error.message });
        return ApiResponse.error(error.message || "Failed to create floor", 400);
    }
}
