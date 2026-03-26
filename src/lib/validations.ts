import { z } from "zod";

export const SignupSchema = z.object({
    email: z.string().email(),
    password: z.string().min(6),
    name: z.string().min(2),
});

export const BookingRequestSchema = z.object({
    roomId: z.string(),
    fullName: z.string(),
    dob: z.string().optional(),
    gender: z.string(),
    mobile: z.string(),
    alternateMobile: z.string().optional(),
    address: z.string(),
    idType: z.string(),
    idNumber: z.string(),
    emergencyName: z.string(),
    emergencyNumber: z.string(),
    occupation: z.string(),
    company: z.string().optional(),
    role: z.string().optional(),
    workAddress: z.string().optional(),
});

export const BookingAssignSchema = z.object({
    bookingId: z.string(),
    bedId: z.string(),
    rentAmount: z.number().positive(),
});

export const BookingModifySchema = z.object({
    bookingId: z.string(),
    currentBedId: z.string(),
    newBedId: z.string(),
    newAmount: z.number().positive(),
});

export const BookingVacateSchema = z.object({
    bookingId: z.string(),
    bedId: z.string(),
});

export const NoticeCreateSchema = z.object({
    title: z.string().min(1),
    content: z.string().min(1),
    type: z.enum(["INFO", "ALERT", "SUCCESS", "WARNING"]).optional(),
});

export const ComplaintUpdateSchema = z.object({
    id: z.string(),
    status: z.enum(["PENDING", "IN_PROGRESS", "RESOLVED"]),
});

export const PaymentVerifySchema = z.object({
    razorpay_order_id: z.string(),
    razorpay_payment_id: z.string(),
    razorpay_signature: z.string(),
});

export const SplitPaymentSchema = z.object({
    paymentId: z.string(),
    cashAmount: z.number().min(0),
    onlineAmount: z.number().min(0),
});
