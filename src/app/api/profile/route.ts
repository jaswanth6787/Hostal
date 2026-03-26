import { ApiResponse } from "@/lib/api-response";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { isValidObjectId } from "@/lib/validation";

export async function GET() {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !isValidObjectId(session.user.id)) {
            return ApiResponse.unauthorized();
        }

        const profile = await prisma.profile.findUnique({
            where: { userId: session.user.id }
        });

        return ApiResponse.success(profile);
    } catch (error) {
        console.error("Error fetching profile:", error);
        return ApiResponse.internalError();
    }
}

export async function PUT(req: Request) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || !isValidObjectId(session.user.id)) {
            return ApiResponse.unauthorized();
        }

        const body = await req.json();

        // Remove fields that shouldn't be updated by user directly if any
        // For now allowing update of most profile fields
        const { fullName, email, ...profileFields } = body;

        // Create update object with explicit mapping
        const profileData = {
            fullName,
            dob: profileFields.dob ? new Date(profileFields.dob) : new Date(),
            mobileNumber: profileFields.mobileNumber || "",
            idType: profileFields.idType || "Aadhar",
            idNumber: profileFields.idNumber || "",
            occupation: profileFields.occupation || "Student",
            collegeOrCompany: profileFields.collegeOrCompany || "",
            roleOrCourse: profileFields.roleOrCourse || "",
            permanentAddress: profileFields.permanentAddress || "",
            workAddress: profileFields.workAddress || "",
            // Add defaults for required fields that might be missing in simplified edit form
            gender: profileFields.gender || "Not Specified",
            emergencyContactName: profileFields.emergencyContactName || "Not Provided",
            emergencyContactNumber: profileFields.emergencyContactNumber || "Not Provided",
        };

        const updatedProfile = await prisma.profile.upsert({
            where: { userId: session.user.id },
            update: profileData,
            create: {
                userId: session.user.id,
                ...profileData,
            }
        });

        // Also update User name if changed
        if (fullName && fullName !== session.user.name) {
            await prisma.user.update({
                where: { id: session.user.id },
                data: { name: fullName }
            });
        }

        return ApiResponse.success(updatedProfile);
    } catch (error) {
        console.error("Error updating profile:", error);
        return ApiResponse.internalError();
    }
}
