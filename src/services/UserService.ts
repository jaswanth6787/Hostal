import { UserRepository } from "@/repositories/UserRepository";
import logger from "@/lib/logger";

export class UserService {
    static async getCustomers(page: number, limit: number, search?: string) {
        try {
            const skip = (page - 1) * limit;
            const where: any = { role: "CUSTOMER" };
            if (search) {
                where.OR = [
                    { name: { contains: search, mode: "insensitive" } },
                    { email: { contains: search, mode: "insensitive" } },
                    { profile: { fullName: { contains: search, mode: "insensitive" } } }
                ];
            }
            
            logger.info("Fetching customers", { page, limit, skip, search });
            
            const total = await UserRepository.count(where);
            const customers = await UserRepository.getPaginatedCustomers(skip, limit, search);

            return {
                data: customers,
                metadata: {
                    total,
                    page,
                    limit,
                    totalPages: Math.ceil(total / limit)
                }
            };
        } catch (error) {
            logger.error("Error in UserService.getCustomers", { error, page, limit });
            throw error;
        }
    }

    static async getById(id: string) {
        return UserRepository.findById(id);
    }

    static async deleteCustomer(id: string) {
        try {
            logger.info("Deleting customer", { id });
            return await UserRepository.delete(id);
        } catch (error) {
            logger.error("Error deleting customer", { error, id });
            throw error;
        }
    }
}
