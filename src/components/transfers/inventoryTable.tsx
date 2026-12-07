import { Send } from "lucide-react";
import ExpiryCell from "@/components/transfers/expiryCell";
import StatusBadge from "@/components/batch/statusBadge";
import { Button } from "@/components/ui/button";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { formatNumber } from "@/lib/format";
import type { Batch } from "@/types/batch";

export default function InventoryTable({
    batches,
    onSend,
}: {
    batches: Batch[];
    /** When given, received batches get a "Send to pharmacy" button */
    onSend?: (batch: Batch) => void;
}) {
    return (
        <div className="rounded-xl border bg-card">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Medicine</TableHead>
                        <TableHead>Batch number</TableHead>
                        <TableHead className="text-right">Quantity</TableHead>
                        <TableHead>Expiry</TableHead>
                        <TableHead>Status</TableHead>
                        {onSend && <TableHead className="w-44" />}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {batches.map((batch) => {
                        const recalled = batch.status === "RECALLED";
                        return (
                            <TableRow key={batch.id} className={recalled ? "bg-destructive/5" : undefined}>
                                <TableCell>
                                    <div className="font-medium">{batch.medicineName}</div>
                                    {batch.strength && (
                                        <div className="text-xs text-muted-foreground">{batch.strength}</div>
                                    )}
                                </TableCell>
                                <TableCell className="font-mono text-xs">{batch.batchNumber}</TableCell>
                                <TableCell className="text-right tabular-nums">
                                    {formatNumber(batch.quantity)}
                                </TableCell>
                                <TableCell>
                                    <ExpiryCell date={batch.expiryDate} />
                                </TableCell>
                                <TableCell>
                                    {recalled ? (
                                        <span className="text-xs font-semibold tracking-wide text-destructive">
                                            RECALLED
                                        </span>
                                    ) : (
                                        <StatusBadge status={batch.status} />
                                    )}
                                </TableCell>
                                {onSend && (
                                    <TableCell className="text-right">
                                        {batch.status === "RECEIVED" ? (
                                            <Button size="sm" variant="outline" onClick={() => onSend(batch)}>
                                                <Send strokeWidth={1.75} />
                                                Send to pharmacy
                                            </Button>
                                        ) : batch.status === "IN_TRANSIT" ? (
                                            <span className="text-xs text-muted-foreground">Awaiting confirmation</span>
                                        ) : null}
                                    </TableCell>
                                )}
                            </TableRow>
                        );
                    })}
                </TableBody>
            </Table>
        </div>
    );
}