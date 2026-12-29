import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  Batch,
  ChainStatus,
  CreateBatchInput,
  TrailEntry,
} from "@/types/batch";
import { http } from "./http";

const isConfirming = (status?: ChainStatus) =>
  status === "PENDING" || status === "SUBMITTED";

export async function fetchBatches(): Promise<Batch[]> {
  const { data } = await http.get<Batch[]>("/batches");
  return data;
}

export async function fetchRegulatorBatches(): Promise<Batch[]> {
  const { data } = await http.get<Batch[]>("/regulator/batches");
  return data;
}

export async function fetchBatch(id: string): Promise<Batch> {
  const { data } = await http.get<Batch>(`/batches/${id}`);
  return data;
}

export async function fetchTrail(id: string): Promise<TrailEntry[]> {
  const { data } = await http.get<TrailEntry[]>(`/batches/${id}/trail`);
  return data;
}

export async function createBatch(input: CreateBatchInput): Promise<Batch> {
  const { data } = await http.post<Batch>("/batches", input);
  return data;
}

export function useBatches() {
  return useQuery({
    queryKey: ["batches"],
    queryFn: fetchBatches,
    // While any batch is still confirming on the blockchain, refresh every few seconds
    refetchInterval: (query) =>
      query.state.data?.some((batch) => isConfirming(batch.chainStatus))
        ? 3000
        : false,
  });
}

export function useRegulatorBatches() {
  return useQuery({
    queryKey: ["regulator", "batches"],
    queryFn: fetchRegulatorBatches,
  });
}

export function useBatch(id: string) {
  return useQuery({
    queryKey: ["batches", id],
    queryFn: () => fetchBatch(id),
    enabled: Boolean(id),
    refetchInterval: (query) =>
      isConfirming(query.state.data?.chainStatus) ? 3000 : false,
  });
}

export function useBatchTrail(id: string) {
  return useQuery({
    queryKey: ["batches", id, "trail"],
    queryFn: () => fetchTrail(id),
    enabled: Boolean(id),
  });
}

export function useCreateBatch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createBatch,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["batches"] }),
  });
}

export function useRecallBatch(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (reason: string) => {
      const { data } = await http.post<Batch>(`/batches/${id}/recall`, {
        reason,
      });
      return data;
    },
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ["batches"] }),
        queryClient.invalidateQueries({ queryKey: ["regulator", "batches"] }),
      ]),
  });
}
