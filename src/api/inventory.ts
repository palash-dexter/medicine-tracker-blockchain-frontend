import { useQuery } from "@tanstack/react-query";
import type { Batch } from "@/types/batch";
import { http } from "./http";

export async function fetchInventory(): Promise<Batch[]> {
    const { data } = await http.get<Batch[]>("/inventory");
    return data;
}

export function useInventory() {
    return useQuery({ queryKey: ["inventory"], queryFn: fetchInventory });
}