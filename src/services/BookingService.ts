import { BookingRepository } from "@/repositories/BookingRepository";
import logger from "@/lib/logger";
import { sendBookingConfirmationEmail } from "@/lib/mail";
import { NotificationRepository } from "@/repositories/NotificationRepository";
import { PaymentRepository } from "@/repositories/PaymentRepository";

export class BookingService {
    static async getPaginatedBookings(page: number, limit: number, status?: string) {
        try {
            const skip = (page - 1) * limit;
            const where = status ? { status: status as any } : {};
            
            logger.info("Fetching owner bookings", { page, limit, skip, status });
            
            const total = await BookingRepository.count(where);
            const bookings = await BookingRepository.getPaginatedBookings(skip, limit, status);

            return {
                data: bookings,
                metadata: {
                    total,
                    page,
                    limit,
                    totalPages: Math.ceil(total / limit)
                }
            };
        } catch (error) {
            logger.error("Error in BookingService.getPaginatedBookings", { error, page, limit });
            throw error;
        }
    }

    static async getCustomerPayments(bookingId: string) {
        try {
            logger.info("Fetching customer payments", { bookingId });
            return await BookingRepository.getCustomerPayments(bookingId);
        } catch (error) {
            logger.error("Error fetching customer payments", { error, bookingId });
            throw error;
        }
    }

    static async assignBed(bookingId: string, bedId: string, rentAmount: number) {
        try {
            logger.info("Assigning bed to booking", { bookingId, bedId, rentAmount });
            
            // 1. Update Booking
            const updatedBooking = await BookingRepository.update(bookingId, {
                bed: { connect: { id: bedId } },
                status: "APPROVED",
                rentAmount: parseFloat(rentAmount as any),
                updatedAt: new Date()
            });

            // 2. Mark Bed as occupied
            const { RoomRepository } = require("@/repositories/RoomRepository");
            await RoomRepository.updateBedStatus(bedId, true);

            // 3. Create Notification & Initial Payment Record
            const booking = await BookingRepository.findById(bookingId, {
                user: { include: { profile: true } },
                bed: { include: { room: true } }
            });

            if (booking) {
                const b = booking as any;
                // Initial payment: Rent + Fixed Deposit
                const DEPOSIT_AMOUNT = 2000;
                await PaymentRepository.create({
                    booking: { connect: { id: bookingId } },
                    amount: parseFloat(rentAmount as any) + DEPOSIT_AMOUNT,
                    status: "PENDING",
                    method: "RAZORPAY",
                    createdAt: new Date(),
                    updatedAt: new Date()
                });

                await NotificationRepository.create(
                    booking.userId, 
                    `Your booking has been approved! Room ${b.bed?.room?.number}, Bed ${b.bed?.number} has been assigned to you.`
                );

                // 4. Send Email
                try {
                    await sendBookingConfirmationEmail(
                        b.user?.email!,
                        b.user?.profile?.fullName || b.user?.name || "Customer",
                        b.bed?.room?.number || "Assigned",
                        parseFloat(rentAmount as any)
                    );
                } catch (emailError) {
                    logger.error("Email notification failed", { emailError });
                }
            }

            return updatedBooking;
        } catch (error) {
            logger.error("Error in BookingService.assignBed", { error });
            throw error;
        }
    }

    static async createBookingRequest(userId: string, roomId: string, profileData: any) {
        try {
            logger.info("Creating booking request", { userId, roomId });
            
            // 1. One booking per user
            const existingBooking = await BookingRepository.findFirst({
                userId,
                status: { in: ["PENDING", "APPROVED", "CONFIRMED"] as any }
            });

            if (existingBooking) {
                throw new Error("ACTIVE_BOOKING_EXISTS");
            }

            // 2. Room check
            const { RoomRepository } = require("@/repositories/RoomRepository");
            const room = await RoomRepository.findById(roomId, { beds: true });
            if (!room) throw new Error("ROOM_NOT_FOUND");
            
            const targetBed = room.beds[0];
            if (!targetBed) throw new Error("NO_BEDS_AVAILABLE");

            // 3. Upsert Profile
            const { UserRepository } = require("@/repositories/UserRepository");
            await UserRepository.upsertProfile(userId, {
                fullName: profileData.fullName,
                dob: profileData.dob ? new Date(profileData.dob) : new Date(),
                gender: profileData.gender,
                mobileNumber: profileData.mobile,
                alternateNumber: profileData.alternateMobile,
                permanentAddress: profileData.address,
                idType: profileData.idType,
                idNumber: profileData.idNumber,
                emergencyContactName: profileData.emergencyName,
                emergencyContactNumber: profileData.emergencyNumber,
                occupation: profileData.occupation,
                collegeOrCompany: profileData.company,
                roleOrCourse: profileData.role,
                workAddress: profileData.workAddress
            });

            // 4. Create Booking
            return await BookingRepository.create({
                user: { connect: { id: userId } },
                bed: { connect: { id: targetBed.id } },
                status: "PENDING",
                rentAmount: room.pricePerBed,
                checkInDate: new Date()
            });

        } catch (error) {
            logger.error("Error in BookingService.createBookingRequest", { error });
            throw error;
        }
    }

    static async modifyBooking(bookingId: string, currentBedId: string, newBedId: string, newAmount: number, userId: string) {
        try {
            logger.info("Modifying booking", { bookingId, currentBedId, newBedId, newAmount });
            
            const prisma = (await import("@/lib/prisma")).default;
            
            return await prisma.$transaction(async (tx) => {
                // 1. Bed change logic
                if (currentBedId !== newBedId) {
                    await tx.bed.update({ where: { id: currentBedId }, data: { isOccupied: false } });
                    
                    const newBed = await tx.bed.findUnique({ where: { id: newBedId } });
                    if (newBed?.isOccupied) throw new Error("BED_ALREADY_OCCUPIED");
                    
                    await tx.bed.update({ where: { id: newBedId }, data: { isOccupied: true } });
                }

                // 2. Update Booking
                const updated = await tx.booking.update({
                    where: { id: bookingId },
                    data: {
                        bed: { connect: { id: newBedId } },
                        rentAmount: newAmount,
                        updatedAt: new Date()
                    }
                });

                const { AuditService } = require("./AuditService");
                await AuditService.logAction({
                    action: "BOOKING_MODIFIED",
                    details: `Booking ${bookingId} updated: Bed ${newBedId}, Rent ${newAmount}`,
                    entityType: "BOOKING",
                    entityId: bookingId,
                    userId
                });

                return updated;
            });
        } catch (error) {
            logger.error("Error in BookingService.modifyBooking", { error });
            throw error;
        }
    }

    static async vacateBooking(bookingId: string, bedId: string, userId: string) {
        try {
            logger.info("Vacating booking", { bookingId, bedId });
            
            const prisma = (await import("@/lib/prisma")).default;
            
            return await prisma.$transaction(async (tx) => {
                await tx.bed.update({ where: { id: bedId }, data: { isOccupied: false } });
                
                const updated = await tx.booking.update({
                    where: { id: bookingId },
                    data: { status: "CHECKED_OUT", updatedAt: new Date() }
                });

                const { AuditService } = require("./AuditService");
                await AuditService.logAction({
                    action: "BOOKING_VACATED",
                    details: `Booking ${bookingId} vacated bed ${bedId}`,
                    entityType: "BOOKING",
                    entityId: bookingId,
                    userId
                });

                return updated;
            });
        } catch (error) {
            logger.error("Error in BookingService.vacateBooking", { error });
            throw error;
        }
    }
}
