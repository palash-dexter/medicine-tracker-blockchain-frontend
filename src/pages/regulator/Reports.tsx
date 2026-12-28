import { Card } from "@/components/ui/card";

export default function RegulatorReports() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Consumer reports
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Problem report management is not exposed by the connected backend.
        </p>
      </div>
      <Card className="p-10 text-center text-sm text-muted-foreground">
        The reports API is not available in the connected backend.
      </Card>
    </div>
  );
}
