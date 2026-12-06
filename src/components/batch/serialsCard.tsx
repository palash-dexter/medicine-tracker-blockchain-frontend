import { ChevronLeft, ChevronRight, Download, LoaderCircle, QrCode } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useState } from "react";
import { useGenerateUnits, useUnits } from "../../api/units";
import ErrorBox from "@/components/shared/ErrorBox";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { downloadCsv } from "@/lib/csv";
import { formatNumber } from "@/lib/format";
import { verifyUrl } from "@/lib/verifyURL";
import type { Batch } from "@/types/batch";

const PAGE_SIZE = 12;

export default function SerialsCard({ batch }: { batch: Batch }) {
    const unitsQuery = useUnits(batch.id);
    const generate = useGenerateUnits(batch.id);
    const [page, setPage] = useState(0);

    const units = unitsQuery.data ?? [];
    const pageCount = Math.max(1, Math.ceil(units.length / PAGE_SIZE));
    const current = Math.min(page, pageCount - 1);
    const start = current * PAGE_SIZE;
    const visible = units.slice(start, start + PAGE_SIZE);

    const handleDownload = () =>
        downloadCsv(`${batch.batchNumber}-serials.csv`, [
            ["serial", "verify_url"],
            ...units.map((unit) => [unit.serial, verifyUrl(unit.serial)]),
        ]);

    return (
        <Card>
            <CardHeader>
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1.5">
                        <CardTitle>Serials and QR codes</CardTitle>
                        <CardDescription>
                            Each pack gets a unique serial. Scanning its QR code opens the public check page.
                        </CardDescription>
                    </div>
                    {units.length > 0 && (
                        <Button variant="outline" size="sm" onClick={handleDownload}>
                            <Download strokeWidth={1.75} />
                            Download CSV
                        </Button>
                    )}
                </div>
            </CardHeader>

            <CardContent className="space-y-5">
                {unitsQuery.error ? (
                    <ErrorBox message={unitsQuery.error.message} onRetry={() => unitsQuery.refetch()} />
                ) : unitsQuery.isLoading ? (
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                        {[0, 1, 2].map((i) => (
                            <Skeleton key={i} className="h-36 rounded-lg" />
                        ))}
                    </div>
                ) : units.length === 0 ? (
                    <div className="flex flex-col items-start gap-4 rounded-xl border border-dashed p-6">
                        <div className="flex items-center gap-3 text-sm text-muted-foreground">
                            <QrCode className="size-5" strokeWidth={1.5} />
                            No serials generated for this batch yet.
                        </div>
                        {generate.error && <ErrorBox message={generate.error.message} />}
                        <Button
                            onClick={() => generate.mutate()}
                            disabled={generate.isPending || batch.status === "RECALLED"}
                        >
                            {generate.isPending && (
                                <LoaderCircle className="animate-spin motion-reduce:animate-none" />
                            )}
                            {generate.isPending ? "Generating..." : "Generate serials / QR"}
                        </Button>
                    </div>
                ) : (
                    <>
                        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                            {visible.map((unit) => (
                                <li
                                    key={unit.serial}
                                    className="flex flex-col items-center gap-2 rounded-lg border p-3"
                                >
                                    {/* Always black on white so it scans in dark mode too */}
                                    <div className="rounded-md bg-white p-2">
                                        <QRCodeSVG
                                            value={verifyUrl(unit.serial)}
                                            size={96}
                                            title={`QR code for ${unit.serial}`}
                                        />
                                    </div>
                                    <span className="break-all text-center font-mono text-[11px] text-muted-foreground">
                                        {unit.serial}
                                    </span>
                                </li>
                            ))}
                        </ul>

                        <div className="flex items-center justify-between gap-3">
                            <p className="text-xs text-muted-foreground tabular-nums">
                                Showing {formatNumber(start + 1)}-{formatNumber(start + visible.length)} of{" "}
                                {formatNumber(units.length)}
                            </p>
                            {pageCount > 1 && (
                                <div className="flex items-center gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        aria-label="Previous page"
                                        disabled={current === 0}
                                        onClick={() => setPage(current - 1)}
                                    >
                                        <ChevronLeft strokeWidth={1.75} />
                                    </Button>
                                    <span className="text-xs text-muted-foreground tabular-nums">
                                        {current + 1} / {pageCount}
                                    </span>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        aria-label="Next page"
                                        disabled={current >= pageCount - 1}
                                        onClick={() => setPage(current + 1)}
                                    >
                                        <ChevronRight strokeWidth={1.75} />
                                    </Button>
                                </div>
                            )}
                        </div>
                    </>
                )}
            </CardContent>
        </Card>
    );
}