import { useQuery } from "@tanstack/react-query";
import type { Batch } from "@/types/batch";
import { http } from "./http";

interface InventoryItem {
  id: string;
  medicineName: string;
  strength?: string;
  batchNumber: string;
  expiryDate: string;
  quantity: number;
  mrp: number;
  status: Batch["status"];
  manufacturerName: string;
  daysToExpiry?: number;
  expired?: boolean;
  expiringSoon?: boolean;
}

export async function fetchInventory(): Promise<Batch[]> {
  const { data } = await http.get<InventoryItem[]>("/inventory");
  return data.map((item) => ({
    ...item,
    manufactureDate: "",
    currentOwnerName: "",
  }));
}

export function useInventory() {
  return useQuery({ queryKey: ["inventory"], queryFn: fetchInventory });
}
