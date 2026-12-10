import type { Batch, TrailEntry } from "./batch";

export type VerifyState =
  "GENUINE" | "EXPIRED" | "RECALLED" | "SUSPICIOUS" | "NOT_FOUND";

export type PriceCheck = "FAIR" | "OVERCHARGED" | "NOT_AVAILABLE";

export interface PublicVerifyResult {
  state: VerifyState;
  message: string;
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
