import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  BadgeCheck,
  Camera,
  CircleHelp,
  OctagonAlert,
  ScanLine,
  ShieldAlert,
  ShieldX,
} from "lucide-react";
import { createPublicReport, verifyPublicMedicine } from "@/api/public";
import QrScanner from "@/components/shared/qrScanner";
import Timeline from "@/components/batch/timeline";
import ErrorBox from "@/components/shared/ErrorBox";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { setActingOrgId } from "@/lib/acting-org";
import { serialFromQr } from "@/lib/serial";
import { formatCurrency, formatDate } from "@/lib/format";
import type { PublicVerifyResult } from "@/types/public";

const STATE_STYLES = {
  GENUINE: "border-emerald-200 bg-emerald-50 text-emerald-950",
  EXPIRED: "border-amber-200 bg-amber-50 text-amber-950",
  RECALLED: "border-red-200 bg-red-50 text-red-950",
  SUSPICIOUS: "border-red-200 bg-red-50 text-red-950",
  NOT_FOUND: "border-slate-200 bg-slate-50 text-slate-900",
};

const STATE_ICONS = {
  GENUINE: BadgeCheck,
  EXPIRED: CircleHelp,
  RECALLED: OctagonAlert,
  SUSPICIOUS: ShieldX,
  NOT_FOUND: ShieldAlert,
};

export default function Verify() {
  const { serial: serialParam } = useParams();
  const [serial, setSerial] = useState(
    serialParam ? serialFromQr(serialParam) : "",
  );
  const [pricePaid, setPricePaid] = useState("");
  const [scannerOpen, setScannerOpen] = useState(false);
  const [result, setResult] = useState<PublicVerifyResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reportText, setReportText] = useState("");
  const [reportStatus, setReportStatus] = useState<string | null>(null);

  useEffect(() => {
    setActingOrgId(null);
    if (serialParam) void runCheck(serialParam);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serialParam]);

  async function runCheck(rawSerial = serial) {
    const cleaned = rawSerial.trim();
    if (!cleaned) {
      setError("Enter or scan a serial number first.");
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);
    setReportStatus(null);
    try {
      const paid = pricePaid.trim() === "" ? undefined : Number(pricePaid);
      setResult(await verifyPublicMedicine(cleaned, paid));
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Could not verify this medicine.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function submitReport() {
    if (!serial.trim() || !reportText.trim()) return;
    try {
      await createPublicReport({
        serial: serial.trim(),
        description: reportText.trim(),
      });
      setReportStatus(
        "Report submitted. A regulator can review it in the reports queue.",
      );
      setReportText("");
    } catch (caught) {
      setReportStatus(
        caught instanceof Error
          ? caught.message
          : "Could not submit the report.",
      );
    }
  }

  const Icon = result ? STATE_ICONS[result.state] : null;

  return (
    <main className="min-h-screen bg-background px-4 py-6 sm:px-6">
      <div className="mx-auto max-w-2xl space-y-5">
        <header className="flex items-center justify-between">
          <Link to="/" className="font-bold tracking-tight">
            Vayro
          </Link>
          <Link
            to="/"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            Back to home
          </Link>
        </header>

        <section>
          <h1 className="text-3xl font-semibold tracking-tight">
            Check a medicine
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Scan the QR code or enter the pack serial number.
          </p>
        </section>

        <Card>
          <CardContent className="space-y-4 pt-6">
            <Button
              type="button"
              size="lg"
              className="h-14 w-full"
              onClick={() => setScannerOpen((open) => !open)}
              aria-expanded={scannerOpen}
            >
              <Camera /> {scannerOpen ? "Close camera" : "Scan QR code"}
            </Button>
            {scannerOpen && (
              <QrScanner
                onScan={(text) => {
                  const scanned = serialFromQr(text);
                  setSerial(scanned);
                  setScannerOpen(false);
                  void runCheck(scanned);
                }}
              />
            )}

            <div className="space-y-2">
              <Label htmlFor="serial">Serial number</Label>
              <Input
                id="serial"
                value={serial}
                onChange={(event) => setSerial(event.target.value)}
                placeholder="e.g. CTZ-2026-031-00012"
                autoComplete="off"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="price-paid">
                Price you paid{" "}
                <span className="text-muted-foreground">(optional)</span>
              </Label>
              <Input
                id="price-paid"
                type="number"
                min="0"
                step="0.01"
                value={pricePaid}
                onChange={(event) => setPricePaid(event.target.value)}
                placeholder="Enter amount"
              />
            </div>

            <Button
              type="button"
              size="lg"
              className="w-full"
              disabled={loading || !serial.trim()}
              onClick={() => void runCheck()}
            >
              <ScanLine /> {loading ? "Checking..." : "Check medicine"}
            </Button>
            {error && <ErrorBox message={error} />}
          </CardContent>
        </Card>

        {loading && (
          <div className="space-y-3" aria-label="Checking medicine">
            <Skeleton className="h-28 w-full rounded-xl" />
            <Skeleton className="h-52 w-full rounded-xl" />
          </div>
        )}

        {result && !loading && (
          <div className="space-y-5">
            <Card className={STATE_STYLES[result.state]}>
              <CardHeader>
                <div className="flex items-start gap-3">
                  {Icon && <Icon className="mt-0.5 size-7 shrink-0" />}
                  <div>
                    <CardTitle className="text-xl">
                      {result.state === "GENUINE" && "Genuine"}
                      {result.state === "EXPIRED" && "Expired"}
                      {result.state === "RECALLED" && "Recalled"}
                      {result.state === "SUSPICIOUS" && "Suspicious"}
                      {result.state === "NOT_FOUND" && "Not found"}
                    </CardTitle>
                    <p className="mt-1 text-sm opacity-80">{result.message}</p>
                  </div>
                </div>
              </CardHeader>
            </Card>

            {result.medicine && (
              <Card>
                <CardHeader>
                  <CardTitle>{result.medicine.medicineName}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-5">
                  <dl className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <dt className="text-muted-foreground">Strength</dt>
                      <dd className="font-medium">
                        {result.medicine.strength ?? "—"}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">MRP</dt>
                      <dd className="font-medium">
                        {formatCurrency(result.medicine.mrp)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Batch</dt>
                      <dd className="font-medium">
                        {result.medicine.batchNumber}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Expiry</dt>
                      <dd className="font-medium">
                        {formatDate(result.medicine.expiryDate)}
                      </dd>
                    </div>
                  </dl>
                  {result.priceCheck !== "NOT_AVAILABLE" && (
                    <div
                      className={
                        result.priceCheck === "OVERCHARGED"
                          ? "rounded-lg bg-destructive/10 p-3 text-sm text-destructive"
                          : "rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800"
                      }
                    >
                      {result.priceCheck === "OVERCHARGED"
                        ? "Overcharged — you paid above MRP."
                        : "Price is fair — you paid at or below MRP."}
                    </div>
                  )}
                  <div>
                    <h2 className="mb-4 text-sm font-medium">Supply journey</h2>
                    <Timeline entries={result.trail ?? []} />
                  </div>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Report a problem</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Label htmlFor="report-description">What did you notice?</Label>
                <Textarea
                  id="report-description"
                  value={reportText}
                  onChange={(event) => setReportText(event.target.value)}
                  rows={3}
                  placeholder="Describe the pack, label, seal or purchase"
                />
                <Button
                  type="button"
                  variant="outline"
                  disabled={!reportText.trim()}
                  onClick={() => void submitReport()}
                >
                  Submit report
                </Button>
                {reportStatus && (
                  <p role="status" className="text-sm text-muted-foreground">
                    {reportStatus}
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </main>
  );
}
