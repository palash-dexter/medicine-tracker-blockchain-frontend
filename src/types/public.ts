import type { Batch, TrailEntry } from "./batch";

export type VerifyState =
  "GENUINE" | "EXPIRED" | "RECALLED" | "SUSPICIOUS" | "NOT_FOUND";

export type PriceCheck = "FAIR" | "OVERCHARGED" | "NOT_AVAILABLE";

export interface PublicVerifyResult {
  state: VerifyState;
  message: string;
  result?: string;
  medicineName?: string | null;
  strength?: string | null;
  manufacture?: string | null;
  batchNumber?: string | null;
  expiryDate?: string | null;
  mrp?: number | null;
  priceStatus?: string | null;
  sold?: boolean | null;
  scanCount?: number | null;
  medicine?: Batch;
  trail?: TrailEntry[];
  priceCheck?: PriceCheck;
}

export type ReportStatus = "OPEN" | "INVESTIGATING" | "CLOSED";

export interface ConsumerReport {
  id: string;
  serial: string;
  description: string;
  status: ReportStatus;
  createdAt: string;
}

export interface CreateReportInput {
  serial: string;
  description: string;
}
