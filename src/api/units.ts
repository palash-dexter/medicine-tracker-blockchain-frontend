import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Unit } from "@/types/batch";
import { http } from "./http";

export async function fetchUnits(batchId: string): Promise<Unit[]> {
  const { data } = await http.get<(Unit | string)[]>(
    `/batches/${batchId}/units`,
  );
  return data.map((unit) =>
    typeof unit === "string" ? { serial: unit } : unit,
  );
}

export async function generateUnits(
  batchId: string,
): Promise<{ count: number }> {
  const { data } = await http.post<{ count: number }>(
    `/batches/${batchId}/units/generate`,
  );
  return data;
}

export function useUnits(batchId: string) {
  return useQuery({
    queryKey: ["batches", batchId, "units"],
    queryFn: () => fetchUnits(batchId),
    enabled: Boolean(batchId),
  });
}

export function useGenerateUnits(batchId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => generateUnits(batchId),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: ["batches", batchId, "units"],
      }),
  });
}

export interface DispenseResult {
  serialNumber: string;
  medicineName: string;
  soldBy: string;
  soldAt: string;
}

export function useDispenseUnit() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (serial: string) => {
      const { data } = await http.post<DispenseResult>(
        `/units/${encodeURIComponent(serial)}/dispense`,
      );
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["inventory"] }),
  });
}
