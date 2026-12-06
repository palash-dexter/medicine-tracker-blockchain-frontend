import { useMutation, useQueryClient } from "@tanstack/react-query";
import { http } from "./http";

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

export function useCreateTransfer() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: createTransfer,
        // Refreshes the batch list, the batch itself and its trail
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["batches"] }),
    });
}