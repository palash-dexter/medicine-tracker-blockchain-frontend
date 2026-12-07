import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { TransferItem } from "@/types/transfer";
import { http } from "./http";

export type TransferDirection = "incoming" | "outgoing";

export interface CreateTransferInput {
    batchId: string;
    toOrgId: string;
}

export interface Transfer {
    id: string;
    batchId: string;
    toOrgId: string;
    status: string;
}

export async function createTransfer(input: CreateTransferInput): Promise<Transfer> {
    const { data } = await http.post<Transfer>("/transfers", input);
    return data;
}

export async function fetchTransfers(direction: TransferDirection): Promise<TransferItem[]> {
    const { data } = await http.get<TransferItem[]>("/transfers", { params: { direction } });
    return data;
}

export function useTransfers(direction: TransferDirection) {
    return useQuery({
        queryKey: ["transfers", direction],
        queryFn: () => fetchTransfers(direction),
    });
}

/** A transfer changes batches, inventories and transfer lists, so refresh them all. */
function useRefreshAfterTransfer() {
    const queryClient = useQueryClient();
    return () =>
        Promise.all([
            queryClient.invalidateQueries({ queryKey: ["batches"] }),
            queryClient.invalidateQueries({ queryKey: ["transfers"] }),
            queryClient.invalidateQueries({ queryKey: ["inventory"] }),
        ]);
}

export function useCreateTransfer() {
    const refresh = useRefreshAfterTransfer();
    return useMutation({ mutationFn: createTransfer, onSuccess: refresh });
}

export function useConfirmTransfer() {
    const refresh = useRefreshAfterTransfer();
    return useMutation({
        mutationFn: async (transferId: string) => {
            const { data } = await http.post<Transfer>(`/transfers/${transferId}/confirm`);
            return data;
        },
        onSuccess: refresh,
    });
}

export function useRejectTransfer() {
    const refresh = useRefreshAfterTransfer();
    return useMutation({
        mutationFn: async (transferId: string) => {
            const { data } = await http.post<Transfer>(`/transfers/${transferId}/reject`);
            return data;
        },
        onSuccess: refresh,
    });
}