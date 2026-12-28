import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  BadgeCheck,
  Camera,
  CircleHelp,
  CircleX,
  ScanLine,
  TriangleAlert,
  X,
  type LucideIcon,
} from "lucide-react";
import { verifyPublicMedicine } from "@/api/public";
import QrScanner from "@/components/shared/qrScanner";
import Timeline from "@/components/batch/timeline";
import ErrorBox from "@/components/shared/ErrorBox";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { setActingOrgId } from "@/lib/acting-org";
import { serialFromQr } from "@/lib/serial";
import { formatCurrency, formatDate, formatNumber } from "@/lib/format";
import type { PublicVerifyResult, VerifyState } from "@/types/public";

const RESULT_PRESENTATION: Record<
  VerifyState,
  { heading: string; color: string; icon: LucideIcon }
> = {
  GENUINE: {
    heading: "Record matches",
    color: "#1F7A4D",
    icon: BadgeCheck,
  },
  RECALLED: {
    heading: "Do not use: recalled",
    color: "#B3261E",
    icon: CircleX,
  },
  EXPIRED: {
    heading: "Do not use: expired",
    color: "#B3261E",
    icon: X,
  },
  NOT_FOUND: {
    heading: "Serial not found",
    color: "#B3261E",
    icon: CircleHelp,
  },
  SUSPICIOUS: {
    heading: "Checked before",
    color: "#A96400",
    icon: TriangleAlert,
  },
};

function isPastExpiry(date?: string | null): boolean {
  if (!date) return false;
  const today = new Date().toISOString().slice(0, 10);
  return date < today;
}

function getPriceVerdict(status?: string | null) {
  if (status === "FAIR" || status === "WITHIN_MRP") return "within";
  if (status === "OVERCHARGED" || status === "ABOVE_MRP") return "above";
  return null;
}

interface SavedVerification {
  serial: string;
  pricePaid?: number;
  result: PublicVerifyResult;
}

interface VerificationRequest {
  id: number;
  serial: string;
  pricePaid?: number;
}

const SAVED_VERIFICATION_KEY = "public-verify:last";

function readSavedVerification(): SavedVerification | null {
  try {
    const raw = sessionStorage.getItem(SAVED_VERIFICATION_KEY);
    return raw ? (JSON.parse(raw) as SavedVerification) : null;
  } catch {
    return null;
  }
}

export default function Verify() {
  const { serial } = useParams();
  return <VerifyPage key={serial ?? "verify"} serialParam={serial} />;
}

function VerifyPage({ serialParam }: { serialParam?: string }) {
  const [initialSaved] = useState(readSavedVerification);
  const initialSerial = serialParam
    ? serialFromQr(serialParam)
    : (initialSaved?.serial ?? "");
  const needsInitialRequest =
    Boolean(serialParam) && initialSaved?.serial !== initialSerial;
  const [request, setRequest] = useState<VerificationRequest | null>(() =>
    needsInitialRequest
      ? { id: 1, serial: initialSerial, pricePaid: undefined }
      : null,
  );
  const nextRequestId = useRef(needsInitialRequest ? 1 : 0);
  const activeRequestId = useRef<number | null>(request?.id ?? null);
  const handledRequestId = useRef<number | null>(null);
  const serialInputRef = useRef<HTMLInputElement>(null);
  const [serial, setSerial] = useState(initialSerial);
  const [pricePaid, setPricePaid] = useState(() => {
    return initialSaved?.serial === initialSerial
      ? (initialSaved.pricePaid?.toString() ?? "")
      : "";
  });
  const [scannerOpen, setScannerOpen] = useState(false);
  const [result, setResult] = useState<PublicVerifyResult | null>(() => {
    return initialSaved &&
      (!serialParam || initialSaved.serial === initialSerial)
      ? initialSaved.result
      : null;
  });
  const [error, setError] = useState<string | null>(null);

  const query = useQuery({
    queryKey: [
      "public-verify",
      request?.serial ?? "",
      request?.pricePaid ?? null,
      request?.id ?? 0,
    ],
    queryFn: () => verifyPublicMedicine(request!.serial, request?.pricePaid),
    enabled: false,
    staleTime: Infinity,
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchOnMount: false,
  });

  useEffect(() => {
    setActingOrgId(null);
  }, []);

  const loading = query.isFetching;

  useEffect(() => {
    if (!request || handledRequestId.current === request.id) return;
    handledRequestId.current = request.id;
    setError(null);
    setResult(null);
    void query.refetch().then(({ data, error: queryError }) => {
      if (activeRequestId.current !== request.id) return;
      if (queryError) {
        setError(
          queryError instanceof Error
            ? queryError.message
            : "Could not verify this medicine.",
        );
        return;
      }
      if (!data) return;
      setResult(data);
      try {
        sessionStorage.setItem(
          SAVED_VERIFICATION_KEY,
          JSON.stringify({
            serial: request.serial,
            pricePaid: request.pricePaid,
            result: data,
          } satisfies SavedVerification),
        );
      } catch {
        setError("Could not save this result for the current tab.");
      }
    });
    // A request is intentionally issued once for each new action identifier.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [request]);

  function requestVerification(rawSerial: string, paidValue = pricePaid) {
    const cleaned = rawSerial.trim();
    if (!cleaned) {
      setError("Enter or scan a serial number first.");
      return;
    }
    const paid = paidValue.trim() === "" ? undefined : Number(paidValue);
    const id = ++nextRequestId.current;
    activeRequestId.current = id;
    setRequest({ id, serial: cleaned, pricePaid: paid });
  }

  function runCheck(rawSerial = serial) {
    requestVerification(rawSerial);
  }

  function checkAnotherPack() {
    try {
      sessionStorage.removeItem(SAVED_VERIFICATION_KEY);
    } catch {
      setError("Could not clear the saved result for this tab.");
    }
    setResult(null);
    setError(null);
    setSerial("");
    setPricePaid("");
    serialInputRef.current?.focus();
  }

  const notFound = result?.state === "NOT_FOUND";
  const priceStatus =
    result?.priceStatus !== undefined ? result.priceStatus : result?.priceCheck;
  const priceVerdict = getPriceVerdict(priceStatus);
  const presentation = result ? RESULT_PRESENTATION[result.state] : null;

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
                  requestVerification(scanned);
                }}
              />
            )}

            <div className="space-y-2">
              <Label htmlFor="serial">Serial number</Label>
              <Input
                id="serial"
                ref={serialInputRef}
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
          <section className="space-y-4" aria-live="polite">
            {presentation && (
              <div
                className="rounded-xl p-5 text-white sm:p-7"
                style={{ backgroundColor: presentation.color }}
                role="status"
              >
                <div className="flex items-center gap-4 sm:gap-6">
                  <span className="seal-stamp flex size-20 shrink-0 items-center justify-center rounded-full bg-white text-[#14232B] ring-4 ring-white/30 sm:size-24">
                    <presentation.icon
                      className="size-10 sm:size-12"
                      style={{ color: presentation.color }}
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/90">
                      {result.result ?? result.state}
                    </p>
                    <h1 className="mt-1 text-2xl font-bold leading-tight sm:text-3xl">
                      {presentation.heading}
                    </h1>
                    <p className="mt-2 text-sm leading-relaxed text-white sm:text-base">
                      {result.message}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {notFound ? (
              <Card className="p-4">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Serial number
                </p>
                <p className="mt-1 break-all font-mono text-base font-semibold">
                  {serial || "—"}
                </p>
              </Card>
            ) : (
              <>
                <Card>
                  <CardHeader>
                    <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                      Medicine label
                    </p>
                    <CardTitle className="pt-1 text-2xl font-bold leading-tight sm:text-3xl">
                      {result.medicineName ??
                        result.medicine?.medicineName ??
                        "Medicine details unavailable"}
                    </CardTitle>
                    <p className="text-base text-muted-foreground">
                      {result.strength ??
                        result.medicine?.strength ??
                        "Strength unavailable"}
                    </p>
                  </CardHeader>
                  <CardContent>
                    <dl className="grid gap-4 text-sm sm:grid-cols-2">
                      <div>
                        <dt className="text-muted-foreground">Manufacturer</dt>
                        <dd className="mt-1 font-medium">
                          {result.manufacture ??
                            result.medicine?.manufacturerName ??
                            "—"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Batch number</dt>
                        <dd className="mt-1 break-all font-mono font-medium">
                          {result.batchNumber ??
                            result.medicine?.batchNumber ??
                            "—"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Serial number</dt>
                        <dd className="mt-1 break-all font-mono font-medium">
                          {serial || "—"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Expiry date</dt>
                        <dd
                          className={`mt-1 font-medium ${
                            isPastExpiry(result.expiryDate) ||
                            result.state === "EXPIRED"
                              ? "text-[#B3261E]"
                              : ""
                          }`}
                        >
                          {result.expiryDate
                            ? formatDate(result.expiryDate)
                            : result.medicine?.expiryDate
                              ? formatDate(result.medicine.expiryDate)
                              : "—"}
                          {(isPastExpiry(result.expiryDate) ||
                            result.state === "EXPIRED") &&
                            " · Expired"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">MRP</dt>
                        <dd className="mt-1 font-medium">
                          {result.mrp != null
                            ? formatCurrency(result.mrp)
                            : result.medicine
                              ? formatCurrency(result.medicine.mrp)
                              : "—"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Pack status</dt>
                        <dd className="mt-1 font-medium">
                          {result.sold == null
                            ? "—"
                            : result.sold
                              ? "Sold"
                              : "Not sold"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Scan count</dt>
                        <dd className="mt-1 font-medium tabular-nums">
                          {result.scanCount == null
                            ? "—"
                            : formatNumber(result.scanCount)}
                        </dd>
                      </div>
                    </dl>
                  </CardContent>
                </Card>

                {pricePaid.trim() !== "" && priceVerdict && (
                  <div
                    className={`rounded-lg border p-4 text-sm font-semibold ${
                      priceVerdict === "within"
                        ? "border-[#BAD8C6] bg-[#EDF7F1] text-[#1F7A4D]"
                        : "border-[#E0AAA5] bg-[#FDEEEB] text-[#B3261E]"
                    }`}
                  >
                    {priceVerdict === "within" ? "Within MRP" : "Above MRP"}
                  </div>
                )}

                <Card>
                  <CardHeader>
                    <CardTitle>Journey</CardTitle>
                    <p className="text-sm text-muted-foreground">
                      Recorded handoffs from manufacturer to pharmacy, with sale
                      events when available.
                    </p>
                  </CardHeader>
                  <CardContent>
                    {result.trail?.length ? (
                      <Timeline entries={result.trail} />
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        No journey has been recorded.
                      </p>
                    )}
                  </CardContent>
                </Card>
              </>
            )}

            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={checkAnotherPack}
            >
              Check another pack
            </Button>
          </section>
        )}
      </div>
    </main>
  );
}
