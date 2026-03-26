import { ApiResponse } from "@/lib/api-response";
import prisma from "@/lib/prisma";

export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const type = searchParams.get("type"); // AC, NON_AC, or null
        const sharing = searchParams.get("sharing"); // 2, 3, 4 etc.

        const whereClause: any = {};

        if (type && type !== "ALL") {
            whereClause.type = type;
        }

        if (sharing && sharing !== "ALL") {
            whereClause.sharing = parseInt(sharing);
        }

        const rooms = await prisma.room.findMany({
            where: whereClause,
            orderBy: {
                number: 'asc'
            },
            include: {
                beds: true
            }
        });

        // Transform to match UI needs
        const formattedRooms = rooms.map(room => {
            const totalBeds = room.beds.length;
            const occupiedBeds = room.beds.filter(b => b.isOccupied).length;
            const available = totalBeds - occupiedBeds;

            return {
                id: room.id,
                number: room.number,
                type: room.type,
                sharing: room.sharing,
                price: room.pricePerBed,
                available: available
            };
        });

        return ApiResponse.success(formattedRooms);

    } catch (error) {
        console.error("Fetch Public Rooms Error:", error);
        return ApiResponse.internalError();
    }
}
