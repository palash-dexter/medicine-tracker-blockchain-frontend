import { useEffect, useState } from "react";
import { Package, OctagonAlert, Flag } from "lucide-react";

import { useBatches } from "@/api/batches";
import { fetchRegulatorReports } from "@/api/public";
import BatchTable from "@/components/batch/batchTable";
import SummaryCard from "@/components/batch/summaryCard";
import ErrorBox from "@/components/shared/ErrorBox";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import type { BatchStatus } from "@/types/batch";

export default function RegulatorDashboard() {
  const query = useBatches();
  const [status, setStatus] = useState<BatchStatus | "ALL">("ALL");
  const [openReports, setOpenReports] = useState(0);

  useEffect(() => {
    void fetchRegulatorReports()
      .then((reports) =>
        setOpenReports(
          reports.filter((report) => report.status === "OPEN").length,
        ),
      )
      .catch(() => setOpenReports(0));
  }, []);

  if (query.error)
    return (
      <ErrorBox message={query.error.message} onRetry={() => query.refetch()} />
    );

  const batches = query.data ?? [];
  const filtered =
    status === "ALL"
      ? batches
      : batches.filter((batch) => batch.status === status);
  const recalled = batches.filter(
    (batch) => batch.status === "RECALLED",
  ).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Regulator dashboard
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Monitor batches across the supply chain.
        </p>
      </div>
      {query.isLoading ? (
        <div className="grid gap-4 sm:grid-cols-3">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-3">
          <SummaryCard
            label="Total batches"
            value={batches.length}
            icon={Package}
          />
          <SummaryCard
            label="Recalled batches"
            value={recalled}
            icon={OctagonAlert}
          />
          <SummaryCard label="Open reports" value={openReports} icon={Flag} />
        </div>
      )}

      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">All batches</h2>
          <div className="flex items-center gap-2">
            <Label htmlFor="batch-status">Status</Label>
            <Select
              value={status}
              onValueChange={(value) =>
                setStatus((value as BatchStatus | "ALL") ?? "ALL")
              }
            >
              <SelectTrigger id="batch-status" className="w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All statuses</SelectItem>
                <SelectItem value="CREATED">Created</SelectItem>
                <SelectItem value="IN_TRANSIT">In transit</SelectItem>
                <SelectItem value="RECEIVED">Received</SelectItem>
                <SelectItem value="RECALLED">Recalled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        {query.isLoading ? (
          <Skeleton className="h-72 w-full rounded-xl" />
        ) : filtered.length === 0 ? (
          <div className="rounded-xl border p-10 text-center text-sm text-muted-foreground">
            No batches match this status.
          </div>
        ) : (
          <BatchTable
            batches={filtered}
            getHref={(batch) => `/regulator/batches/${batch.id}`}
          />
        )}
      </div>
    </div>
  );
}
