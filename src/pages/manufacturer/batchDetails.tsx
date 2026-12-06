import { ArrowLeft } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { useBatch, useBatchTrail } from "@/api/batches";
import ChainBadge from "@/components/batch/chainBadge";
import ErrorBox from "@/components/shared/ErrorBox";
import StatusBadge from "@/components/batch/statusBadge";
import SuccessBanner from "@/components/batch/successBanner";
import Timeline from "@/components/batch/timeline";
import RecallCard from "@/components/batch/recallCard";
import SerialsCard from "@/components/batch/serialsCard";
import TransferForm from "@/components/batch/transferFrom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
    EXPIRY_WARNING_DAYS,
    daysUntil,
    formatCurrency,
    formatDate,
    formatNumber,
} from "@/lib/format";
import type { Batch } from "@/types/batch";

function DetailItem({
    label,
    children,
    mono,
}: {
    label: string;
    children: ReactNode;
    mono?: boolean;
}) {
    return (
        <div>
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className={`mt-1 text-sm font-medium ${mono ? "font-mono" : ""}`}>{children}</dd>
        </div>
    );
}

function shippingNote(batch: Batch): string {
    switch (batch.status) {
        case "IN_TRANSIT":
            return "This batch is on its way and waiting for the receiver to confirm receipt.";
        case "RECEIVED":
            return `This batch has been received by ${batch.currentOwnerName}.`;
        case "RECALLED":
            return "This batch has been recalled and can no longer be sent.";
        default:
            return "";
    }
}

export default function BatchDetails() {
    const { id = "" } = useParams();
    const location = useLocation();
    const justCreated = (location.state as { justCreated?: boolean } | null)?.justCreated;
    const [sentTo, setSentTo] = useState<string | null>(null);
    const [recalled, setRecalled] = useState(false);

    const batchQuery = useBatch(id);
    const trailQuery = useBatchTrail(id);
    const batch = batchQuery.data;

    const backLink = (
        <Link
            to="/manufacturer"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
            <ArrowLeft className="size-4" strokeWidth={1.75} />
            Back to dashboard
        </Link>
    );

    if (batchQuery.error) {
        return (
            <div className="space-y-6">
                {backLink}
                <ErrorBox message={batchQuery.error.message} onRetry={() => batchQuery.refetch()} />
            </div>
        );
    }

    if (batchQuery.isLoading || !batch) {
        return (
            <div className="space-y-6">
                {backLink}
                <Skeleton className="h-9 w-72" />
                <div className="grid gap-6 lg:grid-cols-3">
                    <Skeleton className="h-72 rounded-xl lg:col-span-2" />
                    <Skeleton className="h-72 rounded-xl" />
                </div>
            </div>
        );
    }

    const days = daysUntil(batch.expiryDate);
    const expired = days < 0;
    const expiringSoon = !expired && days <= EXPIRY_WARNING_DAYS;

    return (
        <div className="space-y-6">
            {backLink}

            {recalled ? (
                <SuccessBanner>
                    Batch recalled. Anyone who scans a pack from it will be told not to use it.
                </SuccessBanner>
            ) : sentTo ? (
                <SuccessBanner>Batch sent to {sentTo}. They will need to confirm receipt.</SuccessBanner>
            ) : (
                justCreated && (
                    <SuccessBanner>
                        Batch created successfully. It is now being confirmed on the blockchain.
                    </SuccessBanner>
                )
            )}

            <div className="space-y-3">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        {batch.medicineName}
                        {batch.strength && (
                            <span className="font-normal text-muted-foreground"> {batch.strength}</span>
                        )}
                    </h1>
                    <p className="mt-1 font-mono text-xs text-muted-foreground">{batch.batchNumber}</p>
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                    <StatusBadge status={batch.status} />
                    <ChainBadge status={batch.chainStatus} />
                </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
                <div className="space-y-6 lg:col-span-2">
                    <Card>
                        <CardHeader>
                            <CardTitle>Batch details</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <dl className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
                                <DetailItem label="Batch number" mono>
                                    {batch.batchNumber}
                                </DetailItem>
                                <DetailItem label="Manufacturer">{batch.manufacturerName}</DetailItem>
                                <DetailItem label="Current holder">{batch.currentOwnerName}</DetailItem>
                                <DetailItem label="Quantity">{formatNumber(batch.quantity)}</DetailItem>
                                <DetailItem label="MRP (per pack)">{formatCurrency(batch.mrp)}</DetailItem>
                                <DetailItem label="Manufacture date">{formatDate(batch.manufactureDate)}</DetailItem>
                                <DetailItem label="Expiry date">
                                    <span className={expired || expiringSoon ? "text-destructive" : undefined}>
                                        {formatDate(batch.expiryDate)}
                                        {expired && " (expired)"}
                                        {expiringSoon && ` (in ${days} days)`}
                                    </span>
                                </DetailItem>
                            </dl>
                        </CardContent>
                    </Card>

                    {batch.status === "CREATED" ? (
                        <TransferForm
                            batchId={batch.id}
                            toType="DISTRIBUTOR"
                            title="Send to distributor"
                            recipientLabel="distributor"
                            onSent={setSentTo}
                        />
                    ) : (
                        <Card>
                            <CardHeader>
                                <CardTitle>Shipping</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm text-muted-foreground">{shippingNote(batch)}</p>
                            </CardContent>
                        </Card>
                    )}

                    <SerialsCard batch={batch} />

                    <RecallCard batch={batch} onRecalled={() => setRecalled(true)} />
                </div>

                <Card className="self-start">
                    <CardHeader>
                        <CardTitle>Journey</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {trailQuery.error ? (
                            <ErrorBox message={trailQuery.error.message} onRetry={() => trailQuery.refetch()} />
                        ) : trailQuery.isLoading ? (
                            <div className="space-y-4">
                                <Skeleton className="h-12 w-full" />
                                <Skeleton className="h-12 w-full" />
                            </div>
                        ) : trailQuery.data && trailQuery.data.length > 0 ? (
                            <Timeline entries={trailQuery.data} />
                        ) : (
                            <p className="text-sm text-muted-foreground">No activity yet.</p>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}