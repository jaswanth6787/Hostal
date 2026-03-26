import { ApiResponse } from "@/lib/api-response";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function DELETE(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || session.user.role !== "OWNER") {
            return ApiResponse.forbidden();
        }

        const roomId = params.id;

        if (!roomId) {
            return ApiResponse.error("Room ID missing", 400);
        }

        // 1. Check if room exists and get details
        const room = await prisma.room.findUnique({
            where: { id: roomId },
            include: { beds: { include: { bookings: true } } }
        });

        if (!room) {
            return ApiResponse.error("Room not found", 404);
        }

        // 2. Check for active occupants
        const occupiedBeds = room.beds.filter(bed => bed.isOccupied);

        if (occupiedBeds.length > 0) {
            return ApiResponse.error(`Cannot delete room. ${occupiedBeds.length} bed(s) are currently occupied.`, 400);
        }

        // 3. Delete beds first (Cascade should handle this usually, but safe delete)
        await prisma.bed.deleteMany({
            where: { roomId: roomId }
        });

        // 4. Delete Room
        await prisma.room.delete({
            where: { id: roomId }
        });

        return ApiResponse.success(null, "Room deleted successfully");
    } catch (error) {
        console.error("Delete Room Error:", error);
        return ApiResponse.internalError();
    }
}
