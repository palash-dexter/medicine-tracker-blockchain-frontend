import { delay, http, HttpResponse } from "msw";
import { API_URL } from "@/api/config";
import type { Organization } from "@/api/organization";
import type { Batch, CreateBatchInput, TrailEntry } from "@/types/batch";
import type { TransferItem, TransferStatus } from "@/types/transfer";
import type { ConsumerReport, PublicVerifyResult } from "@/types/public";

/* ------------------------------------------------------------------ */
/* Organizations                                                       */
/* ------------------------------------------------------------------ */

const ABC_PHARMA = "0a000000-0000-4000-8000-000000000001";
const ZENITH_LABS = "0a000000-0000-4000-8000-000000000002";
const MEDIDIST = "0b000000-0000-4000-8000-000000000001";
const QUICKMEDS = "0b000000-0000-4000-8000-000000000002";
const CITYCARE = "0c000000-0000-4000-8000-000000000001";
const HEALTHPLUS = "0c000000-0000-4000-8000-000000000002";

const ORGANIZATIONS: Organization[] = [
  { id: ABC_PHARMA, name: "ABC Pharma", type: "MANUFACTURER" },
  { id: ZENITH_LABS, name: "Zenith Labs", type: "MANUFACTURER" },
  { id: MEDIDIST, name: "MediDist", type: "DISTRIBUTOR" },
  { id: QUICKMEDS, name: "QuickMeds Distribution", type: "DISTRIBUTOR" },
  { id: CITYCARE, name: "CityCare Pharmacy", type: "PHARMACY" },
  { id: HEALTHPLUS, name: "HealthPlus Pharmacy", type: "PHARMACY" },
];

const orgName = (id: string) =>
  ORGANIZATIONS.find((org) => org.id === id)?.name ?? "Unknown";
const orgIdOf = (request: Request) =>
  request.headers.get("X-Org-Id") ?? ABC_PHARMA;
const hasOrgHeader = (request: Request) =>
  Boolean(request.headers.get("X-Org-Id"));

const apiError = (status: number, title: string, detail: string) =>
  HttpResponse.json({ status, title, detail }, { status });
const notFound = (what = "Batch") =>
  apiError(404, "Not Found", `${what} not found`);

/* ------------------------------------------------------------------ */
/* Seed batches                                                        */
/* ------------------------------------------------------------------ */

const startedAt = Date.now();

/** Dates relative to today so the "expiring soon" highlight always demos */
function daysFromNow(days: number): string {
  return new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);
}
const daysAgoIso = (days: number) =>
  new Date(Date.now() - days * 86_400_000).toISOString();

function seedBatches(orgId: string): Batch[] {
  // One batch stays "confirming" for ~8s, then flips, to demo the live refresh
  const lateConfirm = Date.now() - startedAt > 8000 ? "CONFIRMED" : "SUBMITTED";

  if (orgId === ZENITH_LABS) {
    return [
      {
        id: "b1f1c0de-0000-4000-8000-000000000101",
        medicineName: "Omeprazole",
        strength: "20 mg",
        batchNumber: "OMP-2026-007",
        manufactureDate: daysFromNow(-120),
        expiryDate: daysFromNow(610),
        quantity: 8000,
        mrp: 82,
        status: "RECEIVED",
        chainStatus: "CONFIRMED",
        manufacturerName: "Zenith Labs",
        currentOwnerName: "MediDist",
      },
      {
        id: "b1f1c0de-0000-4000-8000-000000000102",
        medicineName: "Atorvastatin",
        strength: "10 mg",
        batchNumber: "ATV-2026-044",
        manufactureDate: daysFromNow(-60),
        expiryDate: daysFromNow(670),
        quantity: 15000,
        mrp: 120,
        status: "IN_TRANSIT",
        chainStatus: "CONFIRMED",
        manufacturerName: "Zenith Labs",
        currentOwnerName: "MediDist",
      },
      {
        id: "b1f1c0de-0000-4000-8000-000000000103",
        medicineName: "Pantoprazole",
        strength: "40 mg",
        batchNumber: "PAN-2026-012",
        manufactureDate: daysFromNow(-150),
        expiryDate: daysFromNow(560),
        quantity: 6000,
        mrp: 95,
        status: "RECALLED",
        chainStatus: "CONFIRMED",
        manufacturerName: "Zenith Labs",
        currentOwnerName: "CityCare Pharmacy",
      },
    ];
  }

  return [
    {
      id: "b1f1c0de-0000-4000-8000-000000000001",
      medicineName: "Paracetamol",
      strength: "500 mg",
      batchNumber: "PCM-2026-114",
      manufactureDate: daysFromNow(-90),
      expiryDate: daysFromNow(640),
      quantity: 10000,
      mrp: 45,
      status: "IN_TRANSIT",
      chainStatus: "CONFIRMED",
      manufacturerName: "ABC Pharma",
      currentOwnerName: "ABC Pharma",
    },
    {
      id: "b1f1c0de-0000-4000-8000-000000000002",
      medicineName: "Amoxicillin",
      strength: "250 mg",
      batchNumber: "AMX-2026-052",
      manufactureDate: daysFromNow(-2),
      expiryDate: daysFromNow(700),
      quantity: 5000,
      mrp: 96,
      status: "CREATED",
      chainStatus: lateConfirm,
      manufacturerName: "ABC Pharma",
      currentOwnerName: "ABC Pharma",
    },
    {
      id: "b1f1c0de-0000-4000-8000-000000000003",
      medicineName: "Cetirizine",
      strength: "10 mg",
      batchNumber: "CTZ-2026-031",
      manufactureDate: daysFromNow(-200),
      expiryDate: daysFromNow(520),
      quantity: 12000,
      mrp: 28,
      status: "RECEIVED",
      chainStatus: "CONFIRMED",
      manufacturerName: "ABC Pharma",
      currentOwnerName: "CityCare Pharmacy",
    },
    {
      id: "b1f1c0de-0000-4000-8000-000000000004",
      medicineName: "Ibuprofen",
      strength: "400 mg",
      batchNumber: "IBU-2025-207",
      manufactureDate: daysFromNow(-300),
      expiryDate: daysFromNow(430),
      quantity: 7500,
      mrp: 38,
      status: "RECALLED",
      chainStatus: "CONFIRMED",
      manufacturerName: "ABC Pharma",
      currentOwnerName: "MediDist",
    },
    {
      id: "b1f1c0de-0000-4000-8000-000000000005",
      medicineName: "Metformin",
      strength: "500 mg",
      batchNumber: "MET-2025-088",
      manufactureDate: daysFromNow(-690),
      expiryDate: daysFromNow(45),
      quantity: 3000,
      mrp: 52,
      status: "IN_TRANSIT",
      chainStatus: "CONFIRMED",
      manufacturerName: "ABC Pharma",
      currentOwnerName: "ABC Pharma",
    },
    {
      id: "b1f1c0de-0000-4000-8000-000000000006",
      medicineName: "Azithromycin",
      strength: "500 mg",
      batchNumber: "AZI-2026-019",
      manufactureDate: daysFromNow(-10),
      expiryDate: daysFromNow(720),
      quantity: 2000,
      mrp: 135,
      status: "CREATED",
      chainStatus: "FAILED",
      manufacturerName: "ABC Pharma",
      currentOwnerName: "ABC Pharma",
    },
  ];
}

/* ------------------------------------------------------------------ */
/* In-memory state (resets on page reload)                             */
/* ------------------------------------------------------------------ */

/** Changes made during this session: status and owner */
interface Override {
  status?: Batch["status"];
  ownerName?: string;
}
const overrides = new Map<string, Override>();
const createdAtById = new Map<string, string>();
const events = new Map<string, TrailEntry[]>();
/** Serials generated this session (the mock caps each batch at 60 serials) */
const makeSerials = (batchNumber: string, count: number) =>
  Array.from(
    { length: count },
    (_, i) => `${batchNumber}-${String(i + 1).padStart(5, "0")}`,
  );
// Two pharmacy batches come with serials so Mark as sold can be tried straight away
const generated = new Map<string, string[]>([
  ["b1f1c0de-0000-4000-8000-000000000003", makeSerials("CTZ-2026-031", 60)], // Cetirizine, in stock
  ["b1f1c0de-0000-4000-8000-000000000103", makeSerials("PAN-2026-012", 60)], // Pantoprazole, recalled
]);
/** Serials already sold to a customer */
const sold = new Set<string>();

interface CreatedBatch {
  at: number;
  batch: Batch;
}
const created: CreatedBatch[] = [];

interface TransferRecord {
  id: string;
  batchId: string;
  fromOrgId: string;
  toOrgId: string;
  status: TransferStatus;
  createdAt: string;
}

const transfers: TransferRecord[] = [
  {
    id: "7a000000-0000-4000-8000-000000000001",
    batchId: "b1f1c0de-0000-4000-8000-000000000001",
    fromOrgId: ABC_PHARMA,
    toOrgId: MEDIDIST,
    status: "PENDING",
    createdAt: daysAgoIso(1),
  },
  {
    id: "7a000000-0000-4000-8000-000000000002",
    batchId: "b1f1c0de-0000-4000-8000-000000000005",
    fromOrgId: ABC_PHARMA,
    toOrgId: MEDIDIST,
    status: "PENDING",
    createdAt: daysAgoIso(2),
  },
  {
    id: "7a000000-0000-4000-8000-000000000003",
    batchId: "b1f1c0de-0000-4000-8000-000000000102",
    fromOrgId: MEDIDIST,
    toOrgId: CITYCARE,
    status: "PENDING",
    createdAt: daysAgoIso(1),
  },
];

const reports: ConsumerReport[] = [
  {
    id: "8a000000-0000-4000-8000-000000000001",
    serial: "CTZ-2026-031-00012",
    description:
      "The pack label looks damaged and I am not sure the seal is genuine.",
    status: "OPEN",
    createdAt: daysAgoIso(1),
  },
  {
    id: "8a000000-0000-4000-8000-000000000002",
    serial: "PAN-2026-012-00004",
    description:
      "The pharmacy sold a pack after the recall notice was published.",
    status: "INVESTIGATING",
    createdAt: daysAgoIso(3),
  },
];

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

/** New batches walk PENDING -> SUBMITTED -> CONFIRMED over ~8s to demo live refresh */
function chainStatusFor(at: number): Batch["chainStatus"] {
  const age = Date.now() - at;
  if (age < 4000) return "PENDING";
  if (age < 8000) return "SUBMITTED";
  return "CONFIRMED";
}

function applyOverride(batch: Batch): Batch {
  const override = overrides.get(batch.id);
  if (!override) return batch;
  return {
    ...batch,
    status: override.status ?? batch.status,
    currentOwnerName: override.ownerName ?? batch.currentOwnerName,
  };
}

/** Every batch in the system, newest created first */
function allBatches(): Batch[] {
  const mine = created
    .map((entry) => ({ ...entry.batch, chainStatus: chainStatusFor(entry.at) }))
    .reverse();
  return [...mine, ...seedBatches(ABC_PHARMA), ...seedBatches(ZENITH_LABS)].map(
    applyOverride,
  );
}

/** A manufacturer's own batches, wherever they currently are */
function batchesFor(orgId: string): Batch[] {
  const name = orgName(orgId);
  return allBatches().filter((batch) => batch.manufacturerName === name);
}

function addDays(iso: string, days: number): string {
  return new Date(new Date(iso).getTime() + days * 86_400_000).toISOString();
}

/** Journey for batches nobody has touched this session */
function baseTrail(batch: Batch): TrailEntry[] {
  const createdAt =
    createdAtById.get(batch.id) ?? `${batch.manufactureDate}T09:00:00.000Z`;
  const trail: TrailEntry[] = [
    {
      organization: batch.manufacturerName,
      action: "Created batch",
      at: createdAt,
    },
  ];
  if (batch.status === "CREATED") return trail;

  const held = batch.currentOwnerName !== batch.manufacturerName;
  const shipped =
    held || batch.status === "IN_TRANSIT" || batch.status === "RECEIVED";
  const sentAt = addDays(createdAt, 2);

  if (shipped) {
    const receiver = held ? batch.currentOwnerName : "MediDist";
    trail.push({
      organization: batch.manufacturerName,
      action: `Sent to ${receiver}`,
      at: sentAt,
    });
    if (held) {
      trail.push({
        organization: batch.currentOwnerName,
        action: "Received",
        at: addDays(sentAt, 2),
      });
    }
  }
  if (batch.status === "RECALLED") {
    trail.push({
      organization: batch.manufacturerName,
      action: "Batch recalled",
      at: addDays(sentAt, 6),
    });
  }
  return trail;
}

const trailFor = (batch: Batch): TrailEntry[] =>
  events.get(batch.id) ?? baseTrail(batch);

/** Call BEFORE changing the batch, so the starting journey is captured first */
function recordEvent(batch: Batch, organization: string, action: string): void {
  const list = events.get(batch.id) ?? baseTrail(batch);
  events.set(batch.id, [
    ...list,
    { organization, action, at: new Date().toISOString() },
  ]);
}

function transferItems(records: TransferRecord[]): TransferItem[] {
  const all = allBatches();
  return records
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .flatMap((record) => {
      const batch = all.find((b) => b.id === record.batchId);
      if (!batch) return [];
      return [
        {
          id: record.id,
          status: record.status,
          createdAt: record.createdAt,
          fromOrgName: orgName(record.fromOrgId),
          toOrgName: orgName(record.toOrgId),
          batch: {
            id: batch.id,
            medicineName: batch.medicineName,
            strength: batch.strength,
            batchNumber: batch.batchNumber,
            quantity: batch.quantity,
            expiryDate: batch.expiryDate,
          },
        },
      ];
    });
}

/* ------------------------------------------------------------------ */
/* Handlers                                                            */
/* ------------------------------------------------------------------ */

export const handlers = [
  http.get(`${API_URL}/organizations`, async ({ request }) => {
    await delay(300);
    const type = new URL(request.url).searchParams.get("type");
    return HttpResponse.json(
      type ? ORGANIZATIONS.filter((org) => org.type === type) : ORGANIZATIONS,
    );
  }),

  /* ---- batches (manufacturer) ---- */

  http.get(`${API_URL}/batches`, async ({ request }) => {
    await delay(500);
    return HttpResponse.json(
      hasOrgHeader(request) ? batchesFor(orgIdOf(request)) : allBatches(),
    );
  }),

  http.post(`${API_URL}/batches`, async ({ request }) => {
    await delay(600);
    const orgId = orgIdOf(request);
    const body = (await request.json()) as CreateBatchInput;

    const duplicate = batchesFor(orgId).some(
      (b) => b.batchNumber.toLowerCase() === body.batchNumber.toLowerCase(),
    );
    if (duplicate) {
      return apiError(
        409,
        "Conflict",
        `Batch number ${body.batchNumber} already exists`,
      );
    }

    const name = orgName(orgId);
    const batch: Batch = {
      ...body,
      id: crypto.randomUUID(),
      status: "CREATED",
      chainStatus: "PENDING",
      manufacturerName: name,
      currentOwnerName: name,
    };
    created.push({ at: Date.now(), batch });
    createdAtById.set(batch.id, new Date().toISOString());
    return HttpResponse.json(batch, { status: 201 });
  }),

  http.get(`${API_URL}/batches/:id`, async ({ request, params }) => {
    await delay(400);
    const batch = (
      hasOrgHeader(request) ? batchesFor(orgIdOf(request)) : allBatches()
    ).find((b) => b.id === params.id);
    return batch ? HttpResponse.json(batch) : notFound();
  }),

  http.get(`${API_URL}/batches/:id/trail`, async ({ request, params }) => {
    await delay(600);
    const batch = (
      hasOrgHeader(request) ? batchesFor(orgIdOf(request)) : allBatches()
    ).find((b) => b.id === params.id);
    return batch ? HttpResponse.json(trailFor(batch)) : notFound();
  }),

  http.post(`${API_URL}/batches/:id/recall`, async ({ request, params }) => {
    await delay(600);
    const orgId = orgIdOf(request);
    const body = (await request.json()) as { reason?: string };
    const batch = (
      hasOrgHeader(request) ? batchesFor(orgId) : allBatches()
    ).find((b) => b.id === params.id);

    if (!batch) return notFound();
    if (batch.status === "RECALLED")
      return apiError(409, "Conflict", "Batch is already recalled");
    if (!body.reason?.trim())
      return apiError(
        400,
        "Bad Request",
        "A reason is required to recall a batch",
      );

    recordEvent(
      batch,
      hasOrgHeader(request) ? orgName(orgId) : "Regulator",
      "Batch recalled",
    );
    overrides.set(batch.id, { ...overrides.get(batch.id), status: "RECALLED" });
    return HttpResponse.json({ ...batch, status: "RECALLED" });
  }),

  http.get(`${API_URL}/batches/:id/units`, async ({ request, params }) => {
    await delay(400);
    const batch = batchesFor(orgIdOf(request)).find((b) => b.id === params.id);
    if (!batch) return notFound();
    const serials = generated.get(batch.id) ?? [];
    return HttpResponse.json(
      serials.map((serial) => ({ serial, status: "AVAILABLE" })),
    );
  }),

  http.post(
    `${API_URL}/batches/:id/units/generate`,
    async ({ request, params }) => {
      await delay(900);
      const batch = batchesFor(orgIdOf(request)).find(
        (b) => b.id === params.id,
      );
      if (!batch) return notFound();
      if (batch.status === "RECALLED")
        return apiError(409, "Conflict", "Batch has been recalled");
      if (generated.has(batch.id)) {
        return apiError(
          409,
          "Conflict",
          "Serials have already been generated for this batch",
        );
      }
      const count = Math.min(batch.quantity, 60);
      generated.set(
        batch.id,
        Array.from(
          { length: count },
          (_, i) => `${batch.batchNumber}-${String(i + 1).padStart(5, "0")}`,
        ),
      );
      return HttpResponse.json({ count }, { status: 201 });
    },
  ),

  /* ---- transfers ---- */

  http.post(`${API_URL}/transfers`, async ({ request }) => {
    await delay(600);
    const orgId = orgIdOf(request);
    const me = orgName(orgId);
    const body = (await request.json()) as { batchId: string; toOrgId: string };
    const batch = allBatches().find((b) => b.id === body.batchId);

    if (!batch || batch.currentOwnerName !== me) {
      return apiError(409, "Conflict", "Batch is not owned by your company");
    }
    if (batch.status === "RECALLED")
      return apiError(409, "Conflict", "Batch has been recalled");
    if (batch.status === "IN_TRANSIT") {
      return apiError(409, "Conflict", "Batch is already in transit");
    }

    const target = ORGANIZATIONS.find((org) => org.id === body.toOrgId);
    if (!target)
      return apiError(400, "Bad Request", "Receiving company not found");

    recordEvent(batch, me, `Sent to ${target.name}`);
    overrides.set(batch.id, {
      ...overrides.get(batch.id),
      status: "IN_TRANSIT",
    });
    const record: TransferRecord = {
      id: crypto.randomUUID(),
      batchId: batch.id,
      fromOrgId: orgId,
      toOrgId: target.id,
      status: "PENDING",
      createdAt: new Date().toISOString(),
    };
    transfers.push(record);
    return HttpResponse.json(
      {
        id: record.id,
        batchId: batch.id,
        toOrgId: target.id,
        status: record.status,
      },
      { status: 201 },
    );
  }),

  http.get(`${API_URL}/transfers`, async ({ request }) => {
    await delay(500);
    const orgId = orgIdOf(request);
    const direction =
      new URL(request.url).searchParams.get("direction") ?? "incoming";
    const mine = transfers.filter((t) =>
      direction === "outgoing" ? t.fromOrgId === orgId : t.toOrgId === orgId,
    );
    return HttpResponse.json(transferItems(mine));
  }),

  http.post(`${API_URL}/transfers/:id/confirm`, async ({ request, params }) => {
    await delay(600);
    const orgId = orgIdOf(request);
    const transfer = transfers.find(
      (t) => t.id === params.id && t.toOrgId === orgId,
    );
    if (!transfer) return notFound("Transfer");
    if (transfer.status !== "PENDING") {
      return apiError(409, "Conflict", "Transfer is no longer pending");
    }

    const batch = allBatches().find((b) => b.id === transfer.batchId);
    if (!batch) return notFound();

    recordEvent(
      batch,
      orgName(orgId),
      `Received from ${orgName(transfer.fromOrgId)}`,
    );
    overrides.set(batch.id, { ...overrides.get(batch.id), status: "RECEIVED" });
    transfer.status = "CONFIRMED";

    return HttpResponse.json(transfer);
  }),

  http.post(`${API_URL}/transfers/:id/cancel`, async ({ request, params }) => {
    await delay(600);
    const orgId = orgIdOf(request);
    const transfer = transfers.find(
      (t) => t.id === params.id && t.toOrgId === orgId,
    );
    if (!transfer) return notFound("Transfer");
    if (transfer.status !== "PENDING") {
      return apiError(409, "Conflict", "Transfer is no longer pending");
    }

    const batch = allBatches().find((b) => b.id === transfer.batchId);
    if (!batch) return notFound();

    recordEvent(
      batch,
      orgName(orgId),
      `Transfer to ${orgName(transfer.toOrgId)} canceled`,
    );
    overrides.set(batch.id, {
      ...overrides.get(batch.id),
      status: "IN_TRANSIT",
    });
    transfer.status = "REJECTED";

    return HttpResponse.json(transfer);
  }),

  /* ---- reports ---- */

  http.get(`${API_URL}/reports`, async () => {
    await delay(500);
    return HttpResponse.json(reports);
  }),

  http.post(`${API_URL}/reports`, async ({ request }) => {
    await delay(600);
    const body = (await request.json()) as Omit<
      ConsumerReport,
      "id" | "createdAt"
    >;
    const report: ConsumerReport = {
      ...body,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    reports.push(report);
    return HttpResponse.json(report, { status: 201 });
  }),

  http.get(`${API_URL}/reports/:id`, async ({ params }) => {
    await delay(400);
    const report = reports.find((r) => r.id === params.id);
    return report ? HttpResponse.json(report) : notFound("Report");
  }),

  http.patch(`${API_URL}/reports/:id`, async ({ request, params }) => {
    await delay(500);
    const body = (await request.json()) as Partial<ConsumerReport>;
    const report = reports.find((r) => r.id === params.id);
    if (!report) return notFound("Report");

    Object.assign(report, body);
    return HttpResponse.json(report);
  }),

  http.delete(`${API_URL}/reports/:id`, async ({ params }) => {
    await delay(500);
    const index = reports.findIndex((r) => r.id === params.id);
    if (index === -1) return notFound("Report");

    reports.splice(index, 1);
    return HttpResponse.json({ success: true });
  }),

  /* ---- verify ---- */

  http.post(`${API_URL}/verify`, async ({ request }) => {
    await delay(600);
    const body = (await request.json()) as { serials: string[] };
    const result: PublicVerifyResult[] = body.serials.map((serial) =>
      sold.has(serial)
        ? {
            state: "SUSPICIOUS",
            message: "This serial has already been marked as sold.",
          }
        : {
            state: "NOT_FOUND",
            message: "This serial was not found in the supply-chain record.",
          },
    );
    return HttpResponse.json(result);
  }),

  http.get(`${API_URL}/public/verify/:serial`, async ({ request, params }) => {
    await delay(600);
    const serial = decodeURIComponent(String(params.serial))
      .trim()
      .toLowerCase();
    let batchId: string | undefined;
    let foundSerial: string | undefined;

    for (const [id, list] of generated) {
      const match = list.find((item) => item.toLowerCase() === serial);
      if (match) {
        batchId = id;
        foundSerial = match;
        break;
      }
    }
    if (!batchId || !foundSerial) {
      const result: PublicVerifyResult = {
        state: "NOT_FOUND",
        message: "This serial was not found in the supply-chain record.",
      };
      return HttpResponse.json(result);
    }

    const batch = allBatches().find((item) => item.id === batchId);
    if (!batch) {
      const result: PublicVerifyResult = {
        state: "NOT_FOUND",
        message: "This serial was not found in the supply-chain record.",
      };
      return HttpResponse.json(result);
    }

    const url = new URL(request.url);
    const paidValue = Number(url.searchParams.get("pricePaid"));
    const pricePaid =
      Number.isFinite(paidValue) && paidValue > 0 ? paidValue : undefined;
    const priceCheck =
      pricePaid === undefined
        ? "NOT_AVAILABLE"
        : pricePaid <= batch.mrp
          ? "FAIR"
          : "OVERCHARGED";

    let state: PublicVerifyResult["state"];
    let message: string;
    if (batch.status === "RECALLED") {
      state = "RECALLED";
      message = "This medicine batch has been recalled. Do not use it.";
    } else if (new Date(batch.expiryDate).getTime() < Date.now()) {
      state = "EXPIRED";
      message = "This medicine has expired. Do not use it.";
    } else if (sold.has(foundSerial)) {
      state = "SUSPICIOUS";
      message = "This serial has already been marked as sold.";
    } else {
      state = "GENUINE";
      message = "This medicine is genuine and was found in the supply chain.";
    }

    const result: PublicVerifyResult = {
      state,
      message,
      medicine: batch,
      trail: trailFor(batch),
      priceCheck,
    };
    return HttpResponse.json(result);
  }),

  http.post(`${API_URL}/public/reports`, async ({ request }) => {
    await delay(500);
    const body = (await request.json()) as {
      serial?: string;
      description?: string;
    };
    if (!body.serial?.trim() || !body.description?.trim()) {
      return apiError(
        400,
        "Bad Request",
        "Serial and description are required",
      );
    }
    const report: ConsumerReport = {
      id: crypto.randomUUID(),
      serial: body.serial.trim(),
      description: body.description.trim(),
      status: "OPEN",
      createdAt: new Date().toISOString(),
    };
    reports.unshift(report);
    return HttpResponse.json(report, { status: 201 });
  }),

  http.get(`${API_URL}/regulator/reports`, async () => {
    await delay(400);
    return HttpResponse.json(reports);
  }),

  http.patch(
    `${API_URL}/regulator/reports/:id`,
    async ({ request, params }) => {
      await delay(500);
      const body = (await request.json()) as {
        status?: ConsumerReport["status"];
      };
      const report = reports.find((item) => item.id === params.id);
      if (!report) return notFound("Report");
      if (
        !body.status ||
        !["OPEN", "INVESTIGATING", "CLOSED"].includes(body.status)
      ) {
        return apiError(400, "Bad Request", "Invalid report status");
      }
      report.status = body.status;
      return HttpResponse.json(report);
    },
  ),

  /* ---- debug ---- */

  http.post(`${API_URL}/debug/seed`, async () => {
    await delay(500);
    created.push({ at: Date.now(), batch: seedBatches(ABC_PHARMA)[0] });
    return HttpResponse.json({ success: true });
  }),

  http.post(`${API_URL}/debug/clear`, async () => {
    await delay(500);
    created.length = 0;
    return HttpResponse.json({ success: true });
  }),
];
