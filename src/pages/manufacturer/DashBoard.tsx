import { Boxes, OctagonAlert, PackageOpen, Plus, Truck } from "lucide-react";
import { Link } from "react-router-dom";
import { useBatches } from "@/api/batches";
import BatchTable from "../../components/batch/batchTable";
import EmptyState from "../../components/batch/emptyState";
import ErrorBox from "../../components/shared/ErrorBox";
import SummaryCard from "@/components/batch/summaryCard";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

const CREATE_PATH = "/manufacturer/batches/new";

function CreateBatchLink() {
    return (
        <Link to={CREATE_PATH} className={buttonVariants()}>
            <Plus strokeWidth={2} />
            Create batch
        </Link>
    );
}

export default function ManufacturerDashboard() {
    const { data: batches, isLoading, error, refetch } = useBatches();

    const total = batches?.length ?? 0;
    const inTransit = batches?.filter((b) => b.status === "IN_TRANSIT").length ?? 0;
    const recalled = batches?.filter((b) => b.status === "RECALLED").length ?? 0;

    return (
        <div className="space-y-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Your medicine batches and where they stand.
                    </p>
                </div>
                <CreateBatchLink />
            </div>

            {error ? (
                <ErrorBox message={error.message} onRetry={() => refetch()} />
            ) : isLoading ? (
                <>
                    <div className="grid gap-4 sm:grid-cols-3">
                        {[0, 1, 2].map((i) => (
                            <Skeleton key={i} className="h-28 rounded-xl" />
                        ))}
                    </div>
                    <div className="space-y-2">
                        {[0, 1, 2, 3, 4].map((i) => (
                            <Skeleton key={i} className="h-14 w-full rounded-lg" />
                        ))}
                    </div>
                </>
            ) : (
                <>
                    <div className="grid gap-4 sm:grid-cols-3">
                        <SummaryCard label="Total batches" value={total} icon={Boxes} />
                        <SummaryCard label="In transit" value={inTransit} icon={Truck} />
                        <SummaryCard label="Recalled" value={recalled} icon={OctagonAlert} />
                    </div>

                    {total === 0 ? (
                        <EmptyState
                            icon={PackageOpen}
                            title="No batches yet"
                            description="Create your first batch to start tracking it from factory to pharmacy."
                        >
                            <CreateBatchLink />
                        </EmptyState>
                    ) : (
                        <BatchTable
                            batches={batches ?? []}
                            getHref={(batch) => `/manufacturer/batches/${batch.id}`}
                        />
                    )}
                </>
            )}
        </div>
    );
}