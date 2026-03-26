import prisma from "@/lib/prisma";
import { Prisma } from "@prisma/client";

export class BookingRepository {
    static async findById(id: string, include?: Prisma.BookingInclude, select?: Prisma.BookingSelect) {
        return prisma.booking.findUnique({
            where: { id },
            ...(include && { include }),
            ...(select && !include && { select })
        });
    }

    static async count(where?: Prisma.BookingWhereInput) {
        return prisma.booking.count({ where });
    }

    static async getPaginatedBookings(skip: number, take: number, status?: string) {
        const where: Prisma.BookingWhereInput = status ? { status: status as any } : {};
        return prisma.booking.findMany({
            where,
            skip,
            take,
            orderBy: { createdAt: "desc" },
            select: {
                id: true,
                status: true,
                rentAmount: true,
                checkInDate: true,
                checkOutDate: true,
                createdAt: true,
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        profile: {
                            select: {
                                fullName: true,
                                mobileNumber: true,
                                occupation: true,
                            }
                        }
                    }
                },
                bed: {
                    select: {
                        id: true,
                        number: true,
                        room: {
                            select: {
                                id: true,
                                number: true,
                                floor: {
                                    select: {
                                        id: true,
                                        number: true,
                                        name: true
                                    }
                                }
                            }
                        }
                    }
                }
            }
        });
    }

    static async update(id: string, data: Prisma.BookingUpdateInput) {
        return prisma.booking.update({
            where: { id },
            data
        });
    }

    static async getCustomerPayments(bookingId: string) {
        return prisma.payment.findMany({
            where: { bookingId },
            orderBy: { createdAt: "desc" }
        });
    }

    static async findByStatus(status: string) {
        return prisma.booking.findMany({
            where: { status: status as any },
            include: {
                user: {
                    select: {
                        name: true,
                        profile: { select: { fullName: true } }
                    }
                },
                bed: {
                    select: {
                        number: true,
                        room: { select: { number: true } }
                    }
                }
            }
        });
    }

    static async findFirst(where: Prisma.BookingWhereInput) {
        return prisma.booking.findFirst({ where });
    }

    static async create(data: Prisma.BookingCreateInput) {
        return prisma.booking.create({ data });
    }
}
