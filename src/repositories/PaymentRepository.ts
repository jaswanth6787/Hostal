import prisma from "@/lib/prisma";
import { Prisma, PaymentStatus } from "@prisma/client";

export class PaymentRepository {
    static async findById(id: string, select?: Prisma.PaymentSelect) {
        return prisma.payment.findUnique({
            where: { id },
            select
        });
    }

    static async count(where?: Prisma.PaymentWhereInput) {
        return prisma.payment.count({ where });
    }

    static async getPaginatedPayments(skip: number, take: number, where?: Prisma.PaymentWhereInput) {
        return prisma.payment.findMany({
            where,
            skip,
            take,
            orderBy: { createdAt: "desc" },
            select: {
                id: true,
                amount: true,
                status: true,
                method: true,
                receiptUrl: true,
                createdAt: true,
                booking: {
                    select: {
                        id: true,
                        status: true,
                        rentAmount: true,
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
                        }
                    }
                }
            }
        });
    }

    static async findByRazorpayOrderId(orderId: string) {
        return prisma.payment.findFirst({
            where: { razorpayOrderId: orderId }
        });
    }

    static async updateWithRazorpayInfo(orderId: string, paymentId: string, status: PaymentStatus) {
        // Use updateMany for non-unique field to avoid prisma generate locks
        await prisma.payment.updateMany({
            where: { razorpayOrderId: orderId },
            data: {
                razorpayPaymentId: paymentId,
                status,
                updatedAt: new Date()
            }
        });
        return this.findByRazorpayOrderId(orderId);
    }

    static async updateStatus(id: string, status: PaymentStatus) {
        return prisma.payment.update({
            where: { id },
            data: { status }
        });
    }

    static async create(data: Prisma.PaymentCreateInput) {
        return prisma.payment.create({ data });
    }

    static async update(id: string, data: Prisma.PaymentUpdateInput) {
        return prisma.payment.update({
            where: { id },
            data
        });
    }
}
