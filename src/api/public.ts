import type { PublicVerifyResult } from "@/types/public";
import type { Batch, TrailEntry } from "@/types/batch";
import { http } from "./http";

interface LiveVerifyResponse {
  result: string;
  message: string;
  medicineName?: string | null;
  strength?: string | null;
  manufacture?: string | null;
  batchNumber?: string | null;
  expiryDate?: string | null;
  mrp?: number | null;
  priceStatus?: string | null;
  sold?: boolean | null;
  scanCount?: number | null;
  trail?: Array<{ organization: string; action: string; time: string }>;
}

const VERIFY_STATES: PublicVerifyResult["state"][] = [
  "GENUINE",
  "EXPIRED",
  "RECALLED",
  "SUSPICIOUS",
  "NOT_FOUND",
];

export async function verifyPublicMedicine(
  serial: string,
  pricePaid?: number,
): Promise<PublicVerifyResult> {
  const params = pricePaid === undefined ? undefined : { pricePaid };
  const { data } = await http.get<LiveVerifyResponse>(
    `/public/verify/${encodeURIComponent(serial)}`,
    { params },
  );

  const state = VERIFY_STATES.includes(
    data.result as PublicVerifyResult["state"],
  )
    ? (data.result as PublicVerifyResult["state"])
    : "NOT_FOUND";

  const medicine =
    data.medicineName && data.batchNumber
      ? ({
          id: "",
          medicineName: data.medicineName,
          strength: data.strength ?? undefined,
          batchNumber: data.batchNumber,
          manufactureDate: "",
          expiryDate: data.expiryDate ?? "",
          quantity: 0,
          mrp: data.mrp ?? 0,
          status: "RECEIVED",
          manufacturerName: data.manufacture ?? "",
          currentOwnerName: "",
        } satisfies Batch)
      : undefined;

  const trail: TrailEntry[] | undefined = data.trail?.map((entry) => ({
    organization: entry.organization,
    action: entry.action,
    at: entry.time,
  }));

  const priceCheck =
    data.priceStatus &&
    ["FAIR", "OVERCHARGED", "NOT_AVAILABLE"].includes(data.priceStatus)
      ? (data.priceStatus as PublicVerifyResult["priceCheck"])
      : "NOT_AVAILABLE";

  return {
    state,
    message: data.message,
    result: data.result,
    medicineName: data.medicineName,
    strength: data.strength,
    manufacture: data.manufacture,
    batchNumber: data.batchNumber,
    expiryDate: data.expiryDate,
    mrp: data.mrp,
    priceStatus: data.priceStatus,
    sold: data.sold,
    scanCount: data.scanCount,
    medicine,
    trail,
    priceCheck,
  };
}
