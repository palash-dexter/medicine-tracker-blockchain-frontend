import { ArrowLeft } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { useBatch, useBatchTrail } from "@/api/batches";
import RecallCard from "@/components/batch/recallCard";
import Timeline from "@/components/batch/timeline";
import StatusBadge from "@/components/batch/statusBadge";
import ChainBadge from "@/components/batch/chainBadge";
import ErrorBox from "@/components/shared/ErrorBox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency, formatDate, formatNumber } from "@/lib/format";

export default function RegulatorBatchTrail() {
  const { id = "" } = useParams();
  const batchQuery = useBatch(id);
  const trailQuery = useBatchTrail(id);

  if (batchQuery.error) {
    return (
      <ErrorBox
        message={batchQuery.error.message}
        onRetry={() => batchQuery.refetch()}
      />
    );
  }
  if (batchQuery.isLoading || !batchQuery.data) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-9 w-72" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  const batch = batchQuery.data;
  return (
    <div className="space-y-6">
      <Link
        to="/regulator"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> Back to dashboard
      </Link>
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          {batch.medicineName}
          {batch.strength && (
            <span className="font-normal text-muted-foreground">
              {" "}
              {batch.strength}
            </span>
          )}
        </h1>
        <p className="mt-1 font-mono text-xs text-muted-foreground">
          {batch.batchNumber}
        </p>
        <div className="mt-3 flex gap-2">
          <StatusBadge status={batch.status} />
          <ChainBadge status={batch.chainStatus} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Batch details</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid gap-5 sm:grid-cols-2">
                <div>
                  <dt className="text-sm text-muted-foreground">
                    Manufacturer
                  </dt>
                  <dd className="font-medium">{batch.manufacturerName}</dd>
                </div>
                <div>
                  <dt className="text-sm text-muted-foreground">
                    Current holder
                  </dt>
                  <dd className="font-medium">{batch.currentOwnerName}</dd>
                </div>
                <div>
                  <dt className="text-sm text-muted-foreground">Quantity</dt>
                  <dd className="font-medium">
                    {formatNumber(batch.quantity)}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-muted-foreground">MRP</dt>
                  <dd className="font-medium">{formatCurrency(batch.mrp)}</dd>
                </div>
                <div>
                  <dt className="text-sm text-muted-foreground">
                    Manufactured
                  </dt>
                  <dd className="font-medium">
                    {formatDate(batch.manufactureDate)}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-muted-foreground">Expires</dt>
                  <dd className="font-medium">
                    {formatDate(batch.expiryDate)}
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>
          <RecallCard batch={batch} />
        </div>

        <Card className="self-start">
          <CardHeader>
            <CardTitle>Full timeline</CardTitle>
          </CardHeader>
          <CardContent>
            {trailQuery.isLoading ? (
              <Skeleton className="h-48 w-full" />
            ) : trailQuery.error ? (
              <ErrorBox
                message={trailQuery.error.message}
                onRetry={() => trailQuery.refetch()}
              />
            ) : (
              <Timeline entries={trailQuery.data ?? []} />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
