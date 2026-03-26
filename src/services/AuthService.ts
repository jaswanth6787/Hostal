import { AuthRepository } from "@/repositories/AuthRepository";
import bcrypt from "bcryptjs";
import logger from "@/lib/logger";

export class AuthService {
    static async signup(data: any) {
        try {
            const { name, email, password } = data;

            // Check if user already exists
            const existingUser = await AuthRepository.findByEmail(email);
            if (existingUser) {
                throw new Error("User already exists");
            }

            // Hash password
            const hashedPassword = await bcrypt.hash(password, 12);

            // Create user with default profile
            const user = await AuthRepository.createUser({
                name,
                email,
                password: hashedPassword,
                role: "CUSTOMER",
                profile: {
                    create: {
                        fullName: name,
                        dob: new Date(),
                        gender: "NOT_SPECIFIED",
                        mobileNumber: "",
                        permanentAddress: "",
                        idType: "AADHAAR",
                        idNumber: "",
                        emergencyContactName: "",
                        emergencyContactNumber: "",
                        occupation: "",
                        collegeOrCompany: "",
                        roleOrCourse: "",
                        workAddress: ""
                    }
                }
            });

            logger.info("User signed up successfully", { userId: user.id });
            
            // Remove password from response
            const { password: _, ...userWithoutPassword } = user;
            return userWithoutPassword;
        } catch (error) {
            logger.error("Signup service error", { error });
            throw error;
        }
    }
}
