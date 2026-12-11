export type TransferStatus = "PENDING" | "CONFIRMED" | "REJECTED";

export interface TransferBatchInfo {
  id: string;
  medicineName: string;
  strength?: string;
  batchNumber: string;
  quantity: number;
  expiryDate: string;
}

export interface TransferItem {
  id: string;
  status: TransferStatus;
  createdAt: string;
  fromOrgName?: string;
  toOrgName?: string;
  fromOrg?: string;
  toOrg?: string;
  batchId?: string;
  medicineName?: string;
  strength?: string;
  batchNumber?: string;
  quantity?: number;
  batch?: TransferBatchInfo;
}
