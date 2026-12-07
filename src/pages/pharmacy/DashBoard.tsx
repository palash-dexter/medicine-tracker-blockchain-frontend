import { useTransfers } from "@/api/transfers";
import IncomingTransfers from "@/components/transfers/incomingTransfer";
import InventoryPanel from "@/components/transfers/inventoryPanel";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function PharmacyDashboard() {
    const incoming = useTransfers("incoming");
    const pendingCount = incoming.data?.filter((t) => t.status === "PENDING").length ?? 0;

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
                <p className="mt-1 text-sm text-muted-foreground">
                    Receive deliveries and keep an eye on what you have in stock.
                </p>
            </div>

            <Tabs defaultValue="incoming">
                <TabsList>
                    <TabsTrigger value="incoming">
                        Incoming deliveries
                        {pendingCount > 0 && (
                            <span className="ml-2 rounded-full bg-primary px-1.5 text-[11px] font-medium tabular-nums text-primary-foreground">
                                {pendingCount}
                            </span>
                        )}
                    </TabsTrigger>
                    <TabsTrigger value="stock">Stock</TabsTrigger>
                </TabsList>

                <TabsContent value="incoming" className="mt-4">
                    <IncomingTransfers
                        emptyTitle="No incoming deliveries"
                        emptyDescription="When a distributor sends you a batch, it will show up here for you to confirm."
                    />
                </TabsContent>

                <TabsContent value="stock" className="mt-4">
                    <InventoryPanel
                        place="stock"
                        emptyTitle="No stock yet"
                        emptyDescription="Batches you receive will appear here."
                    />
                </TabsContent>
            </Tabs>
        </div>
    );
}