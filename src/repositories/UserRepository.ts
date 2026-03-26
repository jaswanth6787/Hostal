import prisma from "@/lib/prisma";
import { Prisma } from "@prisma/client";

export class UserRepository {
    static async findById(id: string, select?: Prisma.UserSelect) {
        return prisma.user.findUnique({
            where: { id },
            select
        });
    }

    static async findByEmail(email: string, select?: Prisma.UserSelect) {
        return prisma.user.findUnique({
            where: { email },
            select
        });
    }

    static async count(where: Prisma.UserWhereInput) {
        return prisma.user.count({ where });
    }

    static async getPaginatedCustomers(skip: number, take: number, search?: string) {
        const where: Prisma.UserWhereInput = {
            role: "CUSTOMER",
            OR: search ? [
                { name: { contains: search, mode: "insensitive" } },
                { email: { contains: search, mode: "insensitive" } },
                { profile: { fullName: { contains: search, mode: "insensitive" } } }
            ] : undefined
        };
        return prisma.user.findMany({
            where,
            skip,
            take,
            orderBy: { createdAt: "desc" },
            select: {
                id: true,
                name: true,
                email: true,
                createdAt: true,
                profile: {
                    select: {
                        fullName: true,
                        mobileNumber: true,
                        gender: true,
                        occupation: true,
                        permanentAddress: true,
                        idType: true,
                        idNumber: true,
                    }
                },
                bookings: {
                    orderBy: { createdAt: "desc" },
                    take: 1,
                    select: {
                        id: true,
                        status: true,
                        rentAmount: true,
                        bed: {
                            select: {
                                id: true,
                                number: true,
                                room: {
                                    select: {
                                        id: true,
                                        number: true,
                                        type: true,
                                    }
                                }
                            }
                        }
                    }
                }
            }
        });
    }

    static async findCustomerWithFullProfile(id: string) {
        return prisma.user.findUnique({
            where: { id },
            include: {
                profile: true,
                bookings: {
                    orderBy: { createdAt: "desc" },
                    take: 1,
                    include: {
                        bed: {
                            include: {
                                room: {
                                    include: {
                                        floor: true
                                    }
                                }
                            }
                        }
                    }
                }
            }
        });
    }

    static async delete(id: string) {
        return prisma.user.delete({
            where: { id }
        });
    }

    static async upsertProfile(userId: string, data: Prisma.ProfileUpdateInput) {
        return prisma.profile.upsert({
            where: { userId },
            update: data,
            create: { ...data as any, userId }
        });
    }
}
