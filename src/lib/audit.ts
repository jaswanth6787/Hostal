import prisma from "@/lib/prisma";

export async function logAction({
    action,
    details,
    entityType,
    entityId,
    userId
}: {
    action: string;
    details: string;
    entityType: "BOOKING" | "PAYMENT" | "COMPLAINT" | "NOTICE" | "USER";
    entityId?: string;
    userId?: string;
}) {
    try {
        await prisma.auditLog.create({
            data: {
                action,
                details,
                entityType,
                entityId,
                userId
            }
        });
    } catch (error) {
        console.error("Failed to create audit log:", error);
    }
}
