import { useEffect, useState } from "react";
import { fetchRegulatorReports, updateRegulatorReport } from "@/api/public";
import ErrorBox from "@/components/shared/ErrorBox";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDateTime } from "@/lib/format";
import type { ConsumerReport, ReportStatus } from "@/types/public";

export default function RegulatorReports() {
  const [reports, setReports] = useState<ConsumerReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updating, setUpdating] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      setReports(await fetchRegulatorReports());
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Could not load reports.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void fetchRegulatorReports()
      .then(setReports)
      .catch((caught) =>
        setError(
          caught instanceof Error ? caught.message : "Could not load reports.",
        ),
      )
      .finally(() => setLoading(false));
  }, []);

  async function changeStatus(report: ConsumerReport, status: ReportStatus) {
    setUpdating(report.id);
    try {
      const updated = await updateRegulatorReport(report.id, status);
      setReports((items) =>
        items.map((item) => (item.id === updated.id ? updated : item)),
      );
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Could not update report.",
      );
    } finally {
      setUpdating(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Consumer reports
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Review and update problem reports from medicine verification.
        </p>
      </div>
      {error && <ErrorBox message={error} onRetry={() => void load()} />}
      {loading ? (
        <Skeleton className="h-64 w-full rounded-xl" />
      ) : reports.length === 0 ? (
        <Card className="p-10 text-center text-sm text-muted-foreground">
          No consumer reports yet.
        </Card>
      ) : (
        <div className="overflow-hidden rounded-xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Serial</TableHead>
                <TableHead>Report</TableHead>
                <TableHead>Received</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reports.map((report) => (
                <TableRow key={report.id}>
                  <TableCell className="font-mono text-xs">
                    {report.serial}
                  </TableCell>
                  <TableCell className="max-w-md">
                    {report.description}
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-muted-foreground">
                    {formatDateTime(report.createdAt)}
                  </TableCell>
                  <TableCell>
                    <Label className="sr-only" htmlFor={`status-${report.id}`}>
                      Status for report {report.serial}
                    </Label>
                    <Select
                      value={report.status}
                      disabled={updating === report.id}
                      onValueChange={(value) =>
                        value &&
                        void changeStatus(report, value as ReportStatus)
                      }
                    >
                      <SelectTrigger id={`status-${report.id}`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="OPEN">Open</SelectItem>
                        <SelectItem value="INVESTIGATING">
                          Investigating
                        </SelectItem>
                        <SelectItem value="CLOSED">Closed</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
