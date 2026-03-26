import Navbar from "@/components/layout/Navbar";
import RoomsClient from "./RoomsClient";

export default function RoomsPage() {
    return (
        <div className="min-h-screen bg-gray-50/50 pb-20">
            <Navbar />
            <RoomsClient />
        </div>
    );
}
