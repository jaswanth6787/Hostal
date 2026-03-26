import { AuditRepository } from "@/repositories/AuditRepository";
import logger from "@/lib/logger";

export interface LogActionParams {
    action: string;
    details: string;
    entityType: string;
    entityId?: string;
    userId?: string;
}

export class AuditService {
    static async logAction(params: LogActionParams) {
        try {
            return await AuditRepository.create({
                action: params.action,
                details: params.details,
                entityType: params.entityType,
                entityId: params.entityId,
                user: params.userId ? { connect: { id: params.userId } } : undefined
            });
        } catch (error) {
            // Log to console/file but don't break the main flow if audit fails
            logger.error("Failed to log audit action", { params, error });
        }
    }

    static async getPaginatedLogs(page: number, limit: number, filters: any = {}) {
        try {
            const skip = (page - 1) * limit;
            const where = {
                ...(filters.type && { entityType: filters.type }),
                ...(filters.action && { action: filters.action }),
            };

            const total = await AuditRepository.count(where);
            const data = await AuditRepository.findMany(skip, limit, where);

            return {
                data,
                metadata: {
                    total,
                    page,
                    limit,
                    totalPages: Math.ceil(total / limit)
                }
            };
        } catch (error) {
            logger.error("Error in AuditService.getPaginatedLogs", { error });
            throw error;
        }
    }
}
