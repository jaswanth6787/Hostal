import Navbar from "@/components/layout/Navbar";
import BookRoomClient from "./BookRoomClient";
import { Suspense } from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function BookRoomPage({
    searchParams,
}: {
    searchParams: { roomId: string };
}) {
    const session = await getServerSession(authOptions);

    if (!session) {
        // Redirect to login with callback URL to return here after login
        const roomId = searchParams?.roomId;
        const callbackUrl = roomId ? `/book-room?roomId=${roomId}` : "/book-room";
        redirect(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
    }

    return (
        <div className="min-h-screen bg-gray-50/50 pb-20">
            <Navbar />
            <Suspense fallback={
                <div className="min-h-screen flex items-center justify-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                </div>
            }>
                <BookRoomClient />
            </Suspense>
        </div>
    );
}
