import { AuthService } from "@/services/AuthService";
import { ApiResponse } from "@/lib/api-response";
import logger from "@/lib/logger";

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { email, password, name } = body;

        // Simple validation
        if (!email || !password || !name) {
            return ApiResponse.error("Missing required fields", 400);
        }

        if (password.length < 6) {
            return ApiResponse.error("Password must be at least 6 characters", 400);
        }

        const user = await AuthService.signup(body);

        return ApiResponse.success(
            { user }, 
            "User created successfully", 
            undefined, 
            201
        );
    } catch (error: any) {
        logger.error("Signup API Error", { error });
        
        if (error.message === "User already exists") {
            return ApiResponse.error(error.message, 400);
        }
        
        return ApiResponse.internalError();
    }
}
