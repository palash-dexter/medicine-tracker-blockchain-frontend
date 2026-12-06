export type BatchStatus = "CREATED" | "IN_TRANSIT" | "RECEIVED" | "RECALLED";
export type ChainStatus = "PENDING" | "SUBMITTED" | "CONFIRMED" | "FAILED";

export interface Batch {
    id: string;
    medicineName: string;
    strength?: string;
    batchNumber: string;
    manufactureDate: string; // YYYY-MM-DD
    expiryDate: string; // YYYY-MM-DD
    quantity: number;
    mrp: number;
    status: BatchStatus;
    chainStatus: ChainStatus;
    manufacturerName: string;
    currentOwnerName: string;
}

export interface CreateBatchInput {
    medicineName: string;
    strength?: string;
    batchNumber: string;
    manufactureDate: string;
    expiryDate: string;
    quantity: number;
    mrp: number;
}

export interface TrailEntry {
    organization: string;
    action: string;
    at: string; // ISO timestamp
}

export interface Unit {
    serial: string;
    status?: string;
}