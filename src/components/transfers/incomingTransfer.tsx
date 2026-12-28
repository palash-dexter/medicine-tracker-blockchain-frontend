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

/** Normalize flat backend transfer fields and nested mock transfer fields. */
function getTransferDisplay(transfer: TransferItem) {
  const medicineName =
    transfer.batch?.medicineName ?? transfer.medicineName ?? "Unknown medicine";
  const strength = transfer.batch?.strength ?? transfer.strength;
  const batchNumber = transfer.batch?.batchNumber ?? transfer.batchNumber;
  const quantity = transfer.batch?.quantity ?? transfer.quantity;
  const fromOrgName =
    transfer.fromOrgName ?? transfer.fromOrg ?? "Unknown sender";
  const label = batchNumber ? `${medicineName} (${batchNumber})` : medicineName;

  return {
    medicineName,
    strength,
    batchNumber,
    quantity,
    fromOrgName,
    label,
  };
}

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

  const pending = (data ?? []).filter(
    (transfer) => transfer.status === "PENDING",
  );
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
    const { label } = getTransferDisplay(transfer);
    clearFeedback();
    confirm.mutate(transfer.id, {
      onSuccess: () =>
        setNotice(`Received ${label}. It is now in your stock.`),
    });
  };

  const handleReject = (transfer: TransferItem) => {
    const { label, fromOrgName } = getTransferDisplay(transfer);
    clearFeedback();
    reject.mutate(transfer.id, {
      onSuccess: () =>
        setNotice(`Rejected ${label}. It goes back to ${fromOrgName}.`),
    });
  };

  if (error)
    return <ErrorBox message={error.message} onRetry={() => refetch()} />;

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
        <EmptyState
          icon={Inbox}
          title={emptyTitle}
          description={emptyDescription}
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card">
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
                const {
                  medicineName,
                  strength,
                  batchNumber,
                  quantity,
                  fromOrgName,
                } = getTransferDisplay(transfer);
                return (
                  <TableRow key={transfer.id}>
                    <TableCell>
                      <div className="font-medium">{medicineName}</div>
                      {strength && (
                        <div className="text-xs text-muted-foreground">
                          {strength}
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {batchNumber ?? "—"}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {quantity != null ? formatNumber(quantity) : "—"}
                    </TableCell>
                    <TableCell>{fromOrgName}</TableCell>
                    <TableCell className="tabular-nums">
                      {formatDate(transfer.createdAt)}
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-2">
                        <Button
                          size="sm"
                          disabled={busy}
                          onClick={() => handleConfirm(transfer)}
                        >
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
            ? `${getTransferDisplay(rejecting).label} will go back to ${getTransferDisplay(rejecting).fromOrgName}.`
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
