import { useState } from "react";
import { useTransfers } from "@/api/transfers";
import IncomingTransfers from "@/components/transfers/incomingTransfer";
import InventoryPanel from "@/components/transfers/inventoryPanel";
import SendToPharmacyDialog from "@/components/transfers/sendtoPharmacyDialog";
import SuccessBanner from "@/components/batch/successBanner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Batch } from "@/types/batch";

export default function DistributorDashboard() {
  const incoming = useTransfers("incoming");
  const pendingCount =
    incoming.data?.filter((t) => t.status === "PENDING").length ?? 0;

  const [sendBatch, setSendBatch] = useState<Batch | null>(null);
  const [sentMessage, setSentMessage] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Receive stock from manufacturers and pass it on to pharmacies.
        </p>
      </div>

      {sentMessage && <SuccessBanner>{sentMessage}</SuccessBanner>}

      <Tabs defaultValue="incoming">
        <TabsList>
          <TabsTrigger value="incoming">
            Incoming shipments
            {pendingCount > 0 && (
              <span className="ml-2 rounded-full bg-primary px-1.5 text-[11px] font-medium tabular-nums text-primary-foreground">
                {pendingCount}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="inventory">Inventory</TabsTrigger>
        </TabsList>

        <TabsContent value="incoming" className="mt-4">
          <IncomingTransfers
            emptyTitle="No incoming shipments"
            emptyDescription="When a manufacturer sends you a batch, it will show up here for you to confirm."
          />
        </TabsContent>

        <TabsContent value="inventory" className="mt-4">
          <InventoryPanel
            place="inventory"
            emptyTitle="No stock yet"
            emptyDescription="Batches you receive will appear here."
            onSend={(batch) => {
              setSentMessage(null);
              setSendBatch(batch);
            }}
          />
        </TabsContent>
      </Tabs>

      <SendToPharmacyDialog
        batch={sendBatch}
        onClose={() => setSendBatch(null)}
        onSent={(pharmacyName, batch) =>
          setSentMessage(
            `${batch.medicineName} (${batch.batchNumber}) sent to ${pharmacyName}. They will need to confirm receipt.`,
          )
        }
      />
    </div>
  );
}
