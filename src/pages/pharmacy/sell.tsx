import { LoaderCircle, ScanLine, ShoppingBag, X } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { useDispenseUnit } from "@/api/units";
import ConfirmDialog from "@/components/batch/confirmDialog";
import ErrorBox from "@/components/shared/ErrorBox";
import QrScanner from "@/components/shared/qrScanner";
import SuccessBanner from "@/components/batch/successBanner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { serialFromQr } from "@/lib/serial";

export default function Sell() {
    const dispense = useDispenseUnit();
    const inputRef = useRef<HTMLInputElement>(null);

    const [serial, setSerial] = useState("");
    const [scanning, setScanning] = useState(false);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [soldMessage, setSoldMessage] = useState<string | null>(null);

    const trimmed = serial.trim();

    const clearFeedback = () => {
        dispense.reset();
        setSoldMessage(null);
    };

    const handleScan = (text: string) => {
        setScanning(false);
        clearFeedback();
        setSerial(serialFromQr(text));
    };

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        if (trimmed) setConfirmOpen(true);
    };

    const sell = () => {
        clearFeedback();
        dispense.mutate(trimmed, {
            onSuccess: (result) => {
                setSoldMessage(
                    `${result.medicineName} (${result.batchNumber}): pack ${result.serial} marked as sold.`,
                );
                setSerial("");
                inputRef.current?.focus();
            },
        });
    };

    return (
        <div className="mx-auto max-w-xl space-y-6">
            <div>
                <h1 className="text-2xl font-semibold tracking-tight">Mark as sold</h1>
                <p className="mt-1 text-sm text-muted-foreground">
                    Scan a pack&apos;s QR code or type its serial number when you sell it.
                </p>
            </div>

            {soldMessage && <SuccessBanner>{soldMessage}</SuccessBanner>}

            <Card>
                <CardHeader>
                    <CardTitle>Pack serial number</CardTitle>
                    <CardDescription>Each pack has its own serial, printed under its QR code.</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="space-y-2">
                            <Label htmlFor="serial">Serial number</Label>
                            <div className="flex gap-2">
                                <Input
                                    id="serial"
                                    ref={inputRef}
                                    value={serial}
                                    onChange={(event) => {
                                        setSerial(event.target.value);
                                        if (dispense.isError) dispense.reset();
                                    }}
                                    placeholder="e.g. CTZ-2026-031-00001"
                                    autoComplete="off"
                                    autoCapitalize="characters"
                                    spellCheck={false}
                                    className="font-mono"
                                />
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => {
                                        clearFeedback();
                                        setScanning((value) => !value);
                                    }}
                                >
                                    {scanning ? <X strokeWidth={1.75} /> : <ScanLine strokeWidth={1.75} />}
                                    {scanning ? "Close" : "Scan QR"}
                                </Button>
                            </div>
                        </div>

                        {scanning && <QrScanner onScan={handleScan} />}

                        {dispense.error && <ErrorBox message={dispense.error.message} />}

                        <Button type="submit" disabled={!trimmed || dispense.isPending}>
                            {dispense.isPending ? (
                                <LoaderCircle className="animate-spin motion-reduce:animate-none" />
                            ) : (
                                <ShoppingBag strokeWidth={1.75} />
                            )}
                            {dispense.isPending ? "Marking..." : "Mark as sold"}
                        </Button>
                    </form>
                </CardContent>
            </Card>

            <ConfirmDialog
                open={confirmOpen}
                onOpenChange={setConfirmOpen}
                title="Mark this pack as sold?"
                description={`Pack ${trimmed} will be marked as sold. This can't be undone.`}
                confirmLabel="Yes, mark as sold"
                onConfirm={sell}
            />
        </div>
    );
}