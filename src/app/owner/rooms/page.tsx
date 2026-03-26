import { InfrastructureService } from "@/services/InfrastructureService";
import { InfrastructureView } from "@/components/owner/rooms/InfrastructureView";

export default async function OwnerRoomsPage() {
    const infrastructure = await InfrastructureService.getHierarchy();

    return (
        <div className="p-4 md:p-10 pb-20 md:pb-10">
            <InfrastructureView initialData={infrastructure} />
        </div>
    );
}
