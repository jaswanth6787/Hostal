import { ApiResponse } from "@/lib/api-response";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { isValidObjectId } from "@/lib/validation";
import { logAction } from "@/lib/audit";

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !isValidObjectId(session.user.id)) {
            return ApiResponse.unauthorized();
        }

        if (session.user.role !== "OWNER") {
            return ApiResponse.forbidden();
        }

        const body = await req.json();
        const { currentPassword, newPassword } = body;

        if (!currentPassword || !newPassword) {
            return ApiResponse.error("Missing required fields", 400);
        }

        const user = await prisma.user.findUnique({
            where: { id: session.user.id }
        });

        if (!user || !user.password) {
            return ApiResponse.error("User or password not found", 404);
        }

        const isPasswordValid = await bcrypt.compare(currentPassword, user.password);

        if (!isPasswordValid) {
            return ApiResponse.error("Incorrect current password", 400);
        }

        const hashedNewPassword = await bcrypt.hash(newPassword, 10);

        await prisma.user.update({
            where: { id: session.user.id },
            data: { password: hashedNewPassword }
        });

        await logAction({
            action: "PASSWORD_CHANGED",
            details: "User successfully changed their account password",
            entityType: "USER",
            entityId: session.user.id,
            userId: session.user.id
        });

        return ApiResponse.success(null, "Password updated successfully");
    } catch (error) {
        console.error("Password Update Error:", error);
        return ApiResponse.internalError();
    }
}
