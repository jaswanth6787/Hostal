import prisma from "@/lib/prisma";
import { Prisma } from "@prisma/client";

export class AuthRepository {
    static async findByEmail(email: string) {
        return prisma.user.findUnique({
            where: { email },
            include: { profile: true }
        });
    }

    static async createUser(data: Prisma.UserCreateInput) {
        return prisma.user.create({
            data,
            include: { profile: true }
        });
    }

    static async updateProfile(userId: string, data: Prisma.ProfileUpdateInput) {
        return prisma.profile.update({
            where: { userId },
            data
        });
    }
}
