import type {
  ConsumerReport,
  CreateReportInput,
  PublicVerifyResult,
} from "@/types/public";
import { http } from "./http";

export async function verifyPublicMedicine(
  serial: string,
  pricePaid?: number,
): Promise<PublicVerifyResult> {
  const params = pricePaid === undefined ? undefined : { pricePaid };
  const { data } = await http.get<PublicVerifyResult>(
    `/public/verify/${encodeURIComponent(serial)}`,
    { params },
  );
  return data;
}

export async function createPublicReport(
  input: CreateReportInput,
): Promise<ConsumerReport> {
  const { data } = await http.post<ConsumerReport>("/public/reports", input);
  return data;
}

export async function fetchRegulatorReports(): Promise<ConsumerReport[]> {
  const { data } = await http.get<ConsumerReport[]>("/regulator/reports");
  return data;
}

export async function updateRegulatorReport(
  id: string,
  status: ConsumerReport["status"],
): Promise<ConsumerReport> {
  const { data } = await http.patch<ConsumerReport>(
    `/regulator/reports/${encodeURIComponent(id)}`,
    { status },
  );
  return data;
}
