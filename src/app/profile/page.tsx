
import CustomerLayout from "@/app/components/customer/CustomerLayout";
import Navbar from "@/components/layout/Navbar";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import ProfileClient from "./ProfileClient";
import { isValidObjectId } from "@/lib/validation";

export default async function ProfilePage() {
    const session = await getServerSession(authOptions);

    if (!session) {
        redirect("/login");
    }

    // Check if the user ID is a valid MongoDB ObjectId (24 hex characters)
    // This prevents "Malformed ObjectID" errors if the session is stale or has a CUID
    let profile = null;
    if (isValidObjectId(session.user.id)) {
        profile = await prisma.profile.findUnique({
            where: { userId: session.user.id }
        });
    }

    // If profile not found or ID invalid, but we're logged in, 
    // we still show the profile page with basic user info from session

    return (
        <CustomerLayout navbar={<Navbar />} user={session.user}>
            <ProfileClient profile={profile} user={session.user} />
        </CustomerLayout>
    );
}
