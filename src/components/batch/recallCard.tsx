import { OctagonAlert } from "lucide-react";
import { useState } from "react";
import { useRecallBatch } from "@/api/batches";
import ConfirmDialog from "@/components/batch/confirmDialog";
import ErrorBox from "@/components/shared/ErrorBox";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Batch } from "@/types/batch";

export default function RecallCard({
    batch,
    onRecalled,
}: {
    batch: Batch;
    onRecalled?: () => void;
}) {
    const recall = useRecallBatch(batch.id);
    const [reason, setReason] = useState("");
    const [open, setOpen] = useState(false);

    if (batch.status === "RECALLED") return null;

    const canRecall = reason.trim().length > 0 && !recall.isPending;

    return (
        <Card className="border-destructive/30">
            <CardHeader>
                <CardTitle>Recall batch</CardTitle>
                <CardDescription>
                    Anyone who scans a pack from this batch will be told not to use it. This can&apos;t be
                    undone.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="recall-reason">Reason for recall</Label>
                    <Textarea
                        id="recall-reason"
                        value={reason}
                        onChange={(event) => setReason(event.target.value)}
                        placeholder="e.g. Failed quality check on batch sample"
                        rows={3}
                    />
                </div>

                {recall.error && <ErrorBox message={recall.error.message} />}

                <Button variant="destructive" disabled={!canRecall} onClick={() => setOpen(true)}>
                    <OctagonAlert strokeWidth={1.75} />
                    {recall.isPending ? "Recalling..." : "Recall batch"}
                </Button>
            </CardContent>

            <ConfirmDialog
                open={open}
                onOpenChange={setOpen}
                title="Recall this batch?"
                description={`Batch ${batch.batchNumber} (${batch.medicineName}) will be marked as recalled everywhere. This can't be undone.`}
                confirmLabel="Yes, recall batch"
                destructive
                onConfirm={() =>
                    recall.mutate(reason.trim(), {
                        onSuccess: () => {
                            setReason("");
                            onRecalled?.();
                        },
                    })
                }
            />
        </Card>
    );
}