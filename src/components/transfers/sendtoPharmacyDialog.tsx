import TransferForm from "@/components/transfers/transferForm";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import type { Batch } from "@/types/batch";

export default function SendToPharmacyDialog({
    batch,
    onClose,
    onSent,
}: {
    batch: Batch | null;
    onClose: () => void;
    onSent: (pharmacyName: string, batch: Batch) => void;
}) {
    return (
        <Dialog
            open={batch !== null}
            onOpenChange={(open) => {
                if (!open) onClose();
            }}
        >
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Send to pharmacy</DialogTitle>
                    <DialogDescription>
                        {batch
                            ? `${batch.medicineName}${batch.strength ? ` ${batch.strength}` : ""} · ${batch.batchNumber}`
                            : ""}
                    </DialogDescription>
                </DialogHeader>
                {batch && (
                    <TransferForm
                        bare
                        batchId={batch.id}
                        toType="PHARMACY"
                        title="Send to pharmacy"
                        recipientLabel="pharmacy"
                        onSent={(name) => {
                            onSent(name, batch);
                            onClose();
                        }}
                    />
                )}
            </DialogContent>
        </Dialog>
    );
}