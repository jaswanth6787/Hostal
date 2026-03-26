import { NextResponse } from "next/server";

export class ApiResponse {
    static success(data: any, message: string = "Operation successful", metadata?: any, status: number = 200) {
        return NextResponse.json({
            success: true,
            message,
            data,
            ...(metadata && { metadata })
        }, { status });
    }

    static error(message: string, status: number = 400, errors?: any) {
        return NextResponse.json({
            success: false,
            message,
            ...(errors && { errors })
        }, { status });
    }

    static unauthorized(message: string = "Unauthorized") {
        return this.error(message, 401);
    }

    static forbidden(message: string = "Forbidden") {
        return this.error(message, 403);
    }

    static internalError(message: string = "Internal Server Error") {
        return this.error(message, 500);
    }
}
