import { Link, useNavigate } from "react-router-dom";
import { buttonVariants } from "@/components/ui/button";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import ChainBadge from "../batch/chainBadge";
import StatusBadge from "../batch/statusBadge";
import { EXPIRY_WARNING_DAYS, daysUntil, formatDate, formatNumber } from "@/lib/format";
import type { Batch } from "@/types/batch";

export default function BatchTable({
    batches,
    getHref,
}: {
    batches: Batch[];
    /** Where the View button (and the row) should go */
    getHref: (batch: Batch) => string;
}) {
    const navigate = useNavigate();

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
                        <TableHead>Blockchain</TableHead>
                        <TableHead className="w-24" />
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {batches.map((batch) => {
                        const href = getHref(batch);
                        const days = daysUntil(batch.expiryDate);
                        const expired = days < 0;
                        const expiringSoon = !expired && days <= EXPIRY_WARNING_DAYS;

                        return (
                            <TableRow
                                key={batch.id}
                                onClick={() => navigate(href)}
                                className="cursor-pointer"
                            >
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
                                    <div className={expired || expiringSoon ? "text-destructive" : undefined}>
                                        {formatDate(batch.expiryDate)}
                                    </div>
                                    {(expired || expiringSoon) && (
                                        <div className="text-xs text-destructive">
                                            {expired ? "Expired" : `Expires in ${days} days`}
                                        </div>
                                    )}
                                </TableCell>
                                <TableCell>
                                    <StatusBadge status={batch.status} />
                                </TableCell>
                                <TableCell>
                                    <ChainBadge status={batch.chainStatus} />
                                </TableCell>
                                <TableCell className="text-right">
                                    <Link
                                        to={href}
                                        className={buttonVariants({ variant: "outline", size: "sm" })}
                                    >
                                        View
                                    </Link>
                                </TableCell>
                            </TableRow>
                        );
                    })}
                </TableBody>
            </Table>
        </div>
    );
}