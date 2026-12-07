import { Boxes } from "lucide-react";
import { useInventory } from "@/api//inventory";
import EmptyState from "@/components/batch/emptyState";
import ErrorBox from "@/components/shared/ErrorBox";
import InventoryTable from "@/components/transfers/inventoryTable";
import RecalledBanner from "@/components/transfers/recalledBanner";
import { Skeleton } from "@/components/ui/skeleton";
import type { Batch } from "@/types/batch";

/** The Inventory / Stock tab body, shared by distributor and pharmacy. */
export default function InventoryPanel({
    place,
    emptyTitle,
    emptyDescription,
    onSend,
}: {
    /** "inventory" or "stock", used in the recall banner */
    place: string;
    emptyTitle: string;
    emptyDescription: string;
    onSend?: (batch: Batch) => void;
}) {
    const { data, isLoading, error, refetch } = useInventory();

    if (error) return <ErrorBox message={error.message} onRetry={() => refetch()} />;

    if (isLoading) {
        return (
            <div className="space-y-2">
                {[0, 1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-14 w-full rounded-lg" />
                ))}
            </div>
        );
    }

    const batches = data ?? [];
    const recalledCount = batches.filter((batch) => batch.status === "RECALLED").length;

    if (batches.length === 0) {
        return <EmptyState icon={Boxes} title={emptyTitle} description={emptyDescription} />;
    }

    return (
        <div className="space-y-4">
            <RecalledBanner count={recalledCount} place={place} />
            <InventoryTable batches={batches} onSend={onSend} />
        </div>
    );
}