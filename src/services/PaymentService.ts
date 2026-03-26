import { PaymentRepository } from "@/repositories/PaymentRepository";
import logger from "@/lib/logger";
import { PaymentStatus } from "@prisma/client";
import prisma from "@/lib/prisma";

export class PaymentService {
    static async getPaginatedPayments(page: number, limit: number, status?: PaymentStatus) {
        try {
            const skip = (page - 1) * limit;
            const where = status ? { status } : {};
            
            logger.info("Fetching owner payments", { page, limit, skip, status });
            
            const total = await PaymentRepository.count(where);
            const payments = await PaymentRepository.getPaginatedPayments(skip, limit, where);

            return {
                data: payments,
                metadata: {
                    total,
                    page,
                    limit,
                    totalPages: Math.ceil(total / limit)
                }
            };
        } catch (error) {
            logger.error("Error in PaymentService.getPaginatedPayments", { error });
            throw error;
        }
    }

    static async updatePaymentStatus(id: string, status: PaymentStatus) {
        try {
            logger.info("Updating payment status", { id, status });
            return await PaymentRepository.updateStatus(id, status);
        } catch (error) {
            logger.error("Error in PaymentService.updatePaymentStatus", { error });
            throw error;
        }
    }

    static async createSplitPayment(paymentId: string, cashAmount: number, onlineAmount: number) {
        try {
            logger.info("Processing split payment", { paymentId, cashAmount, onlineAmount });
            
            const payment = await PaymentRepository.findById(paymentId);
            if (!payment) throw new Error("Payment not found");

            if (!onlineAmount || onlineAmount === 0) {
                // Full cash: just update the existing payment record
                return await PaymentRepository.update(paymentId, {
                    method: "CASH",
                    status: "CASH_REQUESTED" as PaymentStatus,
                    amount: cashAmount
                });
            } else {
                // Split payment:
                // 1. Update the existing payment to be cash portion
                await PaymentRepository.update(paymentId, {
                    method: "CASH",
                    status: "CASH_REQUESTED" as PaymentStatus,
                    amount: cashAmount,
                });

                // 2. Create a new payment record for the online portion
                return await PaymentRepository.create({
                    booking: { connect: { id: (payment as any).bookingId } },
                    amount: onlineAmount,
                    status: "PENDING",
                    method: "RAZORPAY",
                });
            }
        } catch (error) {
            logger.error("Error in PaymentService.createSplitPayment", { error });
            throw error;
        }
    }

    static async verifyRazorpayPayment(orderId: string, paymentId: string, signature: string) {
        try {
            logger.info("Verifying Razorpay payment", { orderId, paymentId });
            
            const secret = process.env.RAZORPAY_KEY_SECRET!;
            const generatedSignature = require("crypto")
                .createHmac("sha256", secret)
                .update(orderId + "|" + paymentId)
                .digest("hex");

            if (generatedSignature !== signature) {
                throw new Error("Invalid signature");
            }

            // Sync with DB
            const updatedPayment = await PaymentRepository.updateWithRazorpayInfo(orderId, paymentId, "SUCCESS");
            
            if (updatedPayment?.bookingId) {
                const { BookingRepository } = require("@/repositories/BookingRepository");
                await BookingRepository.update(updatedPayment.bookingId, { status: "CONFIRMED" });
            }

            return updatedPayment;
        } catch (error) {
            logger.error("Error in PaymentService.verifyRazorpayPayment", { error });
            throw error;
        }
    }

    static async getUpcomingPayments() {
        try {
            const { BookingRepository } = require("@/repositories/BookingRepository");
            const bookings = await BookingRepository.findByStatus("CONFIRMED");
            
            const upcomingPayments = [];
            const today = new Date();
            const reminderThreshold = new Date();
            reminderThreshold.setDate(today.getDate() + 5);

            for (const booking of bookings) {
                const rentAmount = booking.rentAmount || 0;
                if (rentAmount <= 0) continue;

                // Sum all SUCCESS payments for this booking
                const payments = await prisma.payment.findMany({
                    where: { bookingId: booking.id, status: "SUCCESS" }
                });

                const totalPaid = payments.reduce((sum, p) => sum + (p.amount || 0), 0);
                const cyclesPaid = Math.floor(totalPaid / rentAmount);

                const nextDueDate = new Date(booking.checkInDate);
                nextDueDate.setDate(nextDueDate.getDate() + (cyclesPaid * 30));

                if (nextDueDate <= reminderThreshold) {
                    const diffTime = nextDueDate.getTime() - today.getTime();
                    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

                    upcomingPayments.push({
                        bookingId: booking.id,
                        customerName: (booking as any).user?.profile?.fullName || (booking as any).user?.name || "Customer",
                        roomNumber: (booking as any).bed?.room?.number || "N/A",
                        bedNumber: (booking as any).bed?.number || "N/A",
                        amountDue: rentAmount,
                        dueDate: nextDueDate.toISOString(),
                        daysRemaining: diffDays,
                        status: diffDays < 0 ? "OVERDUE" : diffDays === 0 ? "DUE_TODAY" : "DUE_SOON"
                    });
                }
            }

            return upcomingPayments.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
        } catch (error) {
            logger.error("Error in PaymentService.getUpcomingPayments", { error });
            throw error;
        }
    }

    static async confirmCashPayment(paymentId: string) {
        try {
            logger.info("Confirming cash payment", { paymentId });
            
            const payment = await PaymentRepository.findById(paymentId);
            if (!payment) throw new Error("Payment record not found");

            const updatedPayment = await PaymentRepository.update(paymentId, {
                status: "SUCCESS",
                updatedAt: new Date()
            });

            if (updatedPayment.bookingId) {
                const { BookingRepository } = require("@/repositories/BookingRepository");
                await BookingRepository.update(updatedPayment.bookingId, { status: "CONFIRMED" });
            }

            return updatedPayment;
        } catch (error) {
            logger.error("Error in PaymentService.confirmCashPayment", { error });
            throw error;
        }
    }

    static async getPaymentsByBookingId(bookingId: string) {
        try {
            logger.info("Fetching payments for booking", { bookingId });
            return await prisma.payment.findMany({
                where: { bookingId },
                orderBy: { createdAt: "desc" }
            });
        } catch (error) {
            logger.error("Error in PaymentService.getPaymentsByBookingId", { error });
            throw error;
        }
    }

    static async getUserPaymentsDetail(userId: string) {
        try {
            logger.info("Fetching user payments detail", { userId });

            const userBookings = await prisma.booking.findMany({
                where: { userId },
                select: { id: true }
            });

            const bookingIds = userBookings.map(b => b.id);

            const payments = await prisma.payment.findMany({
                where: { bookingId: { in: bookingIds } },
                orderBy: { createdAt: "desc" }
            });

            // Calculate pendingDue
            let pendingDue = null;
            const activeBooking = await prisma.booking.findFirst({
                where: { userId, status: "APPROVED" }
            });

            if (activeBooking) {
                const pendingPayment = await prisma.payment.findFirst({
                    where: { bookingId: activeBooking.id, status: "PENDING" }
                });

                const hasPaid = await prisma.payment.findFirst({
                    where: { bookingId: activeBooking.id, status: "SUCCESS" }
                });

                if (!hasPaid && pendingPayment) {
                    pendingDue = {
                        id: pendingPayment.id,
                        bookingId: activeBooking.id,
                        amount: pendingPayment.amount,
                        type: "Initial Payment",
                        dueDate: activeBooking.createdAt
                    };
                }
            }

            const user = await prisma.user.findUnique({
                where: { id: userId },
                include: { profile: true }
            });

            const latestBooking = await prisma.booking.findFirst({
                where: { userId, bedId: { not: null } },
                orderBy: { createdAt: "desc" },
                include: { bed: { include: { room: true } } }
            });

            const metadata = {
                fullName: user?.profile?.fullName || user?.name || "Customer",
                roomNumber: latestBooking?.bed?.room?.number || "N/A",
                bedNumber: latestBooking?.bed?.number || "N/A"
            };

            return { payments, pendingDue, metadata };
        } catch (error) {
            logger.error("Error in PaymentService.getUserPaymentsDetail", { error });
            throw error;
        }
    }

    static async initiatePhonePePayment(amount: number, bookingId: string, userId: string, mobile?: string) {
        try {
            const crypto = require("crypto");
            const MERCHANT_ID = process.env.PHONEPE_MERCHANT_ID || "PGTESTPAYUAT";
            const SALT_KEY = process.env.PHONEPE_SALT_KEY || "099eb0cd-02cf-4e2a-8aca-3e6c6aff0399";
            const SALT_INDEX = 1;
            const HOST_URL = process.env.NEXTAUTH_URL || "http://localhost:3000";

            const merchantTransactionId = `MT${Date.now()}`;
            const data = {
                merchantId: MERCHANT_ID,
                merchantTransactionId: merchantTransactionId,
                merchantUserId: userId,
                amount: Math.round(amount * 100),
                redirectUrl: `${HOST_URL}/api/payments/validate?id=${merchantTransactionId}`,
                redirectMode: "REDIRECT",
                callbackUrl: `${HOST_URL}/api/payments/validate?id=${merchantTransactionId}`,
                mobileNumber: mobile || "9999999999",
                paymentInstrument: { type: "PAY_PAGE" }
            };

            const payload = JSON.stringify(data);
            const payloadMain = Buffer.from(payload).toString("base64");
            const stringToHash = payloadMain + "/pg/v1/pay" + SALT_KEY;
            const sha256 = crypto.createHash("sha256").update(stringToHash).digest("hex");
            const checksum = sha256 + "###" + SALT_INDEX;

            const url = process.env.PHONEPE_URL || "https://api-preprod.phonepe.com/apis/pg-sandbox/pg/v1/pay";

            const response = await fetch(url, {
                method: "POST",
                headers: {
                    accept: "application/json",
                    "Content-Type": "application/json",
                    "X-VERIFY": checksum
                },
                body: JSON.stringify({ request: payloadMain })
            });

            const responseData = await response.json();
            if (responseData.success) {
                return {
                    url: responseData.data.instrumentResponse.redirectInfo.url,
                    merchantTransactionId
                };
            } else {
                throw new Error(responseData.message || "PhonePe initiation failed");
            }
        } catch (error) {
            logger.error("Error in PaymentService.initiatePhonePePayment", { error });
            throw error;
        }
    }

    static async generatePayUHash(data: { txnid: string, amount: string, productinfo: string, firstname: string, email: string }) {
        try {
            const crypto = require("crypto");
            const key = process.env.PAYU_MERCHANT_KEY || "3JBusu";
            const salt = process.env.PAYU_MERCHANT_SALT || "z6VXbpBX6pwAF7PK4GIbUU8cH94d8Lgg";
            
            const hashString = `${key}|${data.txnid}|${data.amount}|${data.productinfo}|${data.firstname}|${data.email}|||||||||||${salt}`;
            return crypto.createHash("sha512").update(hashString).digest("hex");
        } catch (error) {
            logger.error("Error in PaymentService.generatePayUHash", { error });
            throw error;
        }
    }

    static async validatePhonePePayment(merchantTransactionId: string) {
        try {
            const crypto = require("crypto");
            const MERCHANT_ID = process.env.PHONEPE_MERCHANT_ID || "PGTESTPAYUAT";
            const SALT_KEY = process.env.PHONEPE_SALT_KEY || "099eb0cd-02cf-4e2a-8aca-3e6c6aff0399";
            const SALT_INDEX = 1;

            const stringToHash = `/pg/v1/status/${MERCHANT_ID}/${merchantTransactionId}` + SALT_KEY;
            const sha256 = crypto.createHash("sha256").update(stringToHash).digest("hex");
            const checksum = sha256 + "###" + SALT_INDEX;

            const url = `${process.env.PHONEPE_STATUS_URL || "https://api-preprod.phonepe.com/apis/pg-sandbox/pg/v1/status"}/${MERCHANT_ID}/${merchantTransactionId}`;

            const response = await fetch(url, {
                method: "GET",
                headers: {
                    accept: "application/json",
                    "Content-Type": "application/json",
                    "X-VERIFY": checksum,
                    "X-MERCHANT-ID": MERCHANT_ID
                }
            });

            const responseData = await response.json();
            
            if (responseData.success && responseData.code === "PAYMENT_SUCCESS") {
                const payment = await prisma.payment.findFirst({
                    where: { transactionId: merchantTransactionId }
                });

                if (payment) {
                    await prisma.payment.update({
                        where: { id: payment.id },
                        data: { status: "SUCCESS" }
                    });

                    await prisma.booking.update({
                        where: { id: payment.bookingId },
                        data: { status: "CONFIRMED" }
                    });
                }
                
                return { success: true, amount: responseData.data.amount / 100 };
            }

            return { success: false };
        } catch (error) {
            logger.error("Error in PaymentService.validatePhonePePayment", { error });
            throw error;
        }
    }
}
