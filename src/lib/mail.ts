import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_SERVER_HOST,
  port: Number(process.env.EMAIL_SERVER_PORT),
  auth: {
    user: process.env.EMAIL_SERVER_USER,
    pass: process.env.EMAIL_SERVER_PASSWORD,
  },
});

export const sendEmail = async (to: string, subject: string, html: string) => {
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to,
      subject,
      html,
    });
    return { success: true };
  } catch (error) {
    console.error("Email error:", error);
    return { success: false, error };
  }
};

export const emailTemplates = {
  bookingReceived: (name: string) => ({
    subject: "Booking Request Received - Palani Grand",
    html: `
      <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
        <h2 style="color: #4f46e5;">Hello ${name},</h2>
        <p>We've received your booking request for <strong>Palani Grand Co-Living PG</strong>.</p>
        <p>Our manager is currently reviewing your application. You'll receive another email once a room and bed have been assigned to you.</p>
        <br/>
        <p>Regards,<br/>Team Palani Grand</p>
      </div>
    `,
  }),
  bookingApproved: (name: string, room: string, rent: number) => ({
    subject: "Booking Approved! - Palani Grand",
    html: `
      <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
        <h2 style="color: #4f46e5;">Great News, ${name}!</h2>
        <p>Your booking request has been approved.</p>
        <p><strong>Room Assigned:</strong> ${room}</p>
        <p><strong>Monthly Rent:</strong> ₹${rent}</p>
        <p>Please log in to your dashboard to complete the payment and confirm your check-in.</p>
        <br/>
        <p>Regards,<br/>Team Palani Grand</p>
      </div>
    `,
  }),
  paymentSuccess: (name: string, amount: number, receiptId: string) => ({
    subject: "Payment Confirmed - Palani Grand",
    html: `
      <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
        <h2 style="color: #10b981;">Payment Successful!</h2>
        <p>Hello ${name}, we've received your payment of <strong>₹${amount}</strong>.</p>
        <p>Your booking is now confirmed. We look forward to seeing you!</p>
        <p><strong>Receipt ID:</strong> #${receiptId}</p>
        <br/>
        <p>Regards,<br/>Team Palani Grand</p>
      </div>
    `,
  }),
};

export const sendBookingConfirmationEmail = async (to: string, name: string, room: string, rent: number) => {
  const template = emailTemplates.bookingApproved(name, room, rent);
  return await sendEmail(to, template.subject, template.html);
};
