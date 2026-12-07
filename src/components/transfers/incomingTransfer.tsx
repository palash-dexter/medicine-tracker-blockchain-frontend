import { Check, Inbox, LoaderCircle, X } from "lucide-react";
import { useState } from "react";
import {
    useConfirmTransfer,
    useRejectTransfer,
    useTransfers,
} from "@/api/transfers";
import ConfirmDialog from "@/components/batch/confirmDialog";
import EmptyState from "@/components/batch/emptyState";
import ErrorBox from "@/components/shared/ErrorBox";
import SuccessBanner from "@/components/batch/successBanner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { formatDate, formatNumber } from "@/lib/format";
import type { TransferItem } from "@/types/transfer";

/** Pending shipments / deliveries with Confirm receipt and Reject. Used by distributor and pharmacy. */
export default function IncomingTransfers({
    emptyTitle,
    emptyDescription,
}: {
    emptyTitle: string;
    emptyDescription: string;
}) {
    const { data, isLoading, error, refetch } = useTransfers("incoming");
    const confirm = useConfirmTransfer();
    const reject = useRejectTransfer();
    const [rejecting, setRejecting] = useState<TransferItem | null>(null);
    const [notice, setNotice] = useState<string | null>(null);

    const pending = (data ?? []).filter((transfer) => transfer.status === "PENDING");
    const actionError = confirm.error ?? reject.error;
    const busyId = confirm.isPending
        ? confirm.variables
        : reject.isPending
            ? reject.variables
            : undefined;

    const clearFeedback = () => {
        confirm.reset();
        reject.reset();
        setNotice(null);
    };

    const handleConfirm = (transfer: TransferItem) => {
        clearFeedback();
        confirm.mutate(transfer.id, {
            onSuccess: () =>
                setNotice(
                    `Received ${transfer.batch.medicineName} (${transfer.batch.batchNumber}). It is now in your stock.`,
                ),
        });
    };

    const handleReject = (transfer: TransferItem) => {
        clearFeedback();
        reject.mutate(transfer.id, {
            onSuccess: () =>
                setNotice(
                    `Rejected ${transfer.batch.medicineName} (${transfer.batch.batchNumber}). It goes back to ${transfer.fromOrgName}.`,
                ),
        });
    };

    if (error) return <ErrorBox message={error.message} onRetry={() => refetch()} />;

    if (isLoading) {
        return (
            <div className="space-y-2">
                {[0, 1, 2].map((i) => (
                    <Skeleton key={i} className="h-14 w-full rounded-lg" />
                ))}
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {notice && <SuccessBanner>{notice}</SuccessBanner>}
            {actionError && <ErrorBox message={actionError.message} />}

            {pending.length === 0 ? (
                <EmptyState icon={Inbox} title={emptyTitle} description={emptyDescription} />
            ) : (
                <div className="rounded-xl border bg-card">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Medicine</TableHead>
                                <TableHead>Batch number</TableHead>
                                <TableHead className="text-right">Quantity</TableHead>
                                <TableHead>From</TableHead>
                                <TableHead>Sent</TableHead>
                                <TableHead className="w-64" />
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {pending.map((transfer) => {
                                const busy = busyId === transfer.id;
                                return (
                                    <TableRow key={transfer.id}>
                                        <TableCell>
                                            <div className="font-medium">{transfer.batch.medicineName}</div>
                                            {transfer.batch.strength && (
                                                <div className="text-xs text-muted-foreground">
                                                    {transfer.batch.strength}
                                                </div>
                                            )}
                                        </TableCell>
                                        <TableCell className="font-mono text-xs">
                                            {transfer.batch.batchNumber}
                                        </TableCell>
                                        <TableCell className="text-right tabular-nums">
                                            {formatNumber(transfer.batch.quantity)}
                                        </TableCell>
                                        <TableCell>{transfer.fromOrgName}</TableCell>
                                        <TableCell className="tabular-nums">{formatDate(transfer.createdAt)}</TableCell>
                                        <TableCell>
                                            <div className="flex justify-end gap-2">
                                                <Button size="sm" disabled={busy} onClick={() => handleConfirm(transfer)}>
                                                    {busy && confirm.isPending ? (
                                                        <LoaderCircle className="animate-spin motion-reduce:animate-none" />
                                                    ) : (
                                                        <Check strokeWidth={2} />
                                                    )}
                                                    Confirm receipt
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    disabled={busy}
                                                    onClick={() => setRejecting(transfer)}
                                                >
                                                    <X strokeWidth={2} />
                                                    Reject
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                </div>
            )}

            <ConfirmDialog
                open={rejecting !== null}
                onOpenChange={(open) => {
                    if (!open) setRejecting(null);
                }}
                title="Reject this shipment?"
                description={
                    rejecting
                        ? `${rejecting.batch.medicineName} (${rejecting.batch.batchNumber}) will go back to ${rejecting.fromOrgName}.`
                        : ""
                }
                confirmLabel="Yes, reject"
                destructive
                onConfirm={() => {
                    if (rejecting) handleReject(rejecting);
                }}
            />
        </div>
    );
}