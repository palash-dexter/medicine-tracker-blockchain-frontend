import { delay, http, HttpResponse } from "msw";
import { API_URL } from "@/api/config";
import type { Organization } from "@/api/organization";
import type { Batch, CreateBatchInput, TrailEntry } from "@/types/batch";

const ABC_PHARMA = "0a000000-0000-4000-8000-000000000001";
const ZENITH_LABS = "0a000000-0000-4000-8000-000000000002";

const ORGANIZATIONS: Organization[] = [
    { id: ABC_PHARMA, name: "ABC Pharma", type: "MANUFACTURER" },
    { id: ZENITH_LABS, name: "Zenith Labs", type: "MANUFACTURER" },
    { id: "0b000000-0000-4000-8000-000000000001", name: "MediDist", type: "DISTRIBUTOR" },
    { id: "0b000000-0000-4000-8000-000000000002", name: "QuickMeds Distribution", type: "DISTRIBUTOR" },
    { id: "0c000000-0000-4000-8000-000000000001", name: "CityCare Pharmacy", type: "PHARMACY" },
    { id: "0c000000-0000-4000-8000-000000000002", name: "HealthPlus Pharmacy", type: "PHARMACY" },
];

const startedAt = Date.now();

/** Dates relative to today so the "expiring soon" highlight always demos */
function daysFromNow(days: number): string {
    return new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);
}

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
                currentOwnerName: "CityCare Pharmacy",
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
                currentOwnerName: "Zenith Labs",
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

/** Changes made by transfers during this session */
interface Override {
    status: Batch["status"];
    sentTo?: string;
    sentAt?: string;
    shipped?: boolean;
    recalledAt?: string;
}
const overrides = new Map<string, Override>();
const createdAtById = new Map<string, string>();

function applyOverride(batch: Batch): Batch {
    const override = overrides.get(batch.id);
    return override ? { ...batch, status: override.status } : batch;
}

interface CreatedBatch {
    orgId: string;
    at: number;
    batch: Batch;
}
const created: CreatedBatch[] = [];

/** New batches walk PENDING -> SUBMITTED -> CONFIRMED over ~8s to demo live refresh */
function chainStatusFor(at: number): Batch["chainStatus"] {
    const age = Date.now() - at;
    if (age < 4000) return "PENDING";
    if (age < 8000) return "SUBMITTED";
    return "CONFIRMED";
}

function batchesFor(orgId: string): Batch[] {
    const mine = created
        .filter((entry) => entry.orgId === orgId)
        .map((entry) => ({ ...entry.batch, chainStatus: chainStatusFor(entry.at) }))
        .reverse();
    return [...mine, ...seedBatches(orgId)].map(applyOverride);
}

function addDays(iso: string, days: number): string {
    return new Date(new Date(iso).getTime() + days * 86_400_000).toISOString();
}

function trailFor(batch: Batch): TrailEntry[] {
    const createdAt = createdAtById.get(batch.id) ?? `${batch.manufactureDate}T09:00:00.000Z`;
    const trail: TrailEntry[] = [
        { organization: batch.manufacturerName, action: "Created batch", at: createdAt },
    ];
    if (batch.status === "CREATED") return trail;

    const override = overrides.get(batch.id);
    const held = batch.currentOwnerName !== batch.manufacturerName;
    const shipped =
        held ||
        batch.status === "IN_TRANSIT" ||
        batch.status === "RECEIVED" ||
        Boolean(override?.shipped) ||
        Boolean(override?.sentTo);
    const sentAt = override?.sentAt ?? addDays(createdAt, 2);

    if (shipped) {
        const receiver = held ? batch.currentOwnerName : (override?.sentTo ?? "MediDist");
        trail.push({ organization: batch.manufacturerName, action: `Sent to ${receiver}`, at: sentAt });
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
            at: override?.recalledAt ?? addDays(sentAt, 6),
        });
    }
    return trail;
}

/** Serials generated this session (the mock caps each batch at 60 serials) */
const generated = new Map<string, string[]>();

const apiError = (status: number, title: string, detail: string) =>
    HttpResponse.json({ status, title, detail }, { status });

const notFound = () =>
    HttpResponse.json(
        { status: 404, title: "Not Found", detail: "Batch not found" },
        { status: 404 },
    );

export const handlers = [
    http.get(`${API_URL}/organizations`, async ({ request }) => {
        await delay(300);
        const type = new URL(request.url).searchParams.get("type");
        return HttpResponse.json(
            type ? ORGANIZATIONS.filter((org) => org.type === type) : ORGANIZATIONS,
        );
    }),

    http.get(`${API_URL}/batches`, async ({ request }) => {
        await delay(500);
        const orgId = request.headers.get("X-Org-Id") ?? ABC_PHARMA;
        return HttpResponse.json(batchesFor(orgId));
    }),

    http.post(`${API_URL}/batches`, async ({ request }) => {
        await delay(600);
        const orgId = request.headers.get("X-Org-Id") ?? ABC_PHARMA;
        const body = (await request.json()) as CreateBatchInput;

        const duplicate = batchesFor(orgId).some(
            (b) => b.batchNumber.toLowerCase() === body.batchNumber.toLowerCase(),
        );
        if (duplicate) {
            return HttpResponse.json(
                {
                    status: 409,
                    title: "Conflict",
                    detail: `Batch number ${body.batchNumber} already exists`,
                },
                { status: 409 },
            );
        }

        const orgName = ORGANIZATIONS.find((org) => org.id === orgId)?.name ?? "ABC Pharma";
        const batch: Batch = {
            ...body,
            id: crypto.randomUUID(),
            status: "CREATED",
            chainStatus: "PENDING",
            manufacturerName: orgName,
            currentOwnerName: orgName,
        };
        created.push({ orgId, at: Date.now(), batch });
        createdAtById.set(batch.id, new Date().toISOString());
        return HttpResponse.json(batch, { status: 201 });
    }),

    http.get(`${API_URL}/batches/:id`, async ({ request, params }) => {
        await delay(400);
        const orgId = request.headers.get("X-Org-Id") ?? ABC_PHARMA;
        const batch = batchesFor(orgId).find((b) => b.id === params.id);
        return batch ? HttpResponse.json(batch) : notFound();
    }),

    http.get(`${API_URL}/batches/:id/trail`, async ({ request, params }) => {
        await delay(600);
        const orgId = request.headers.get("X-Org-Id") ?? ABC_PHARMA;
        const batch = batchesFor(orgId).find((b) => b.id === params.id);
        return batch ? HttpResponse.json(trailFor(batch)) : notFound();
    }),

    http.post(`${API_URL}/transfers`, async ({ request }) => {
        await delay(600);
        const orgId = request.headers.get("X-Org-Id") ?? ABC_PHARMA;
        const body = (await request.json()) as { batchId: string; toOrgId: string };
        const orgName = ORGANIZATIONS.find((org) => org.id === orgId)?.name;
        const batch = batchesFor(orgId).find((b) => b.id === body.batchId);

        const conflict = (detail: string) =>
            HttpResponse.json({ status: 409, title: "Conflict", detail }, { status: 409 });

        if (!batch || batch.currentOwnerName !== orgName) {
            return conflict("Batch is not owned by your company");
        }
        if (batch.status === "RECALLED") return conflict("Batch has been recalled");
        if (batch.status !== "CREATED") return conflict("Batch is already in transit");

        const target = ORGANIZATIONS.find((org) => org.id === body.toOrgId);
        overrides.set(batch.id, {
            status: "IN_TRANSIT",
            sentTo: target?.name,
            sentAt: new Date().toISOString(),
        });
        return HttpResponse.json(
            { id: crypto.randomUUID(), batchId: batch.id, toOrgId: body.toOrgId, status: "PENDING" },
            { status: 201 },
        );
    }),

    http.post(`${API_URL}/batches/:id/recall`, async ({ request, params }) => {
        await delay(600);
        const orgId = request.headers.get("X-Org-Id") ?? ABC_PHARMA;
        const orgName = ORGANIZATIONS.find((org) => org.id === orgId)?.name;
        const body = (await request.json()) as { reason?: string };
        const batch = batchesFor(orgId).find((b) => b.id === params.id);

        if (!batch) return notFound();
        if (batch.manufacturerName !== orgName) {
            return apiError(409, "Conflict", "Batch is not owned by your company");
        }
        if (batch.status === "RECALLED") {
            return apiError(409, "Conflict", "Batch is already recalled");
        }
        if (!body.reason?.trim()) {
            return apiError(400, "Bad Request", "A reason is required to recall a batch");
        }

        overrides.set(batch.id, {
            ...overrides.get(batch.id),
            status: "RECALLED",
            recalledAt: new Date().toISOString(),
            shipped:
                batch.status === "IN_TRANSIT" ||
                batch.status === "RECEIVED" ||
                batch.currentOwnerName !== batch.manufacturerName,
        });
        return HttpResponse.json({ ...batch, status: "RECALLED" });
    }),

    http.get(`${API_URL}/batches/:id/units`, async ({ request, params }) => {
        await delay(400);
        const orgId = request.headers.get("X-Org-Id") ?? ABC_PHARMA;
        const batch = batchesFor(orgId).find((b) => b.id === params.id);
        if (!batch) return notFound();
        const serials = generated.get(batch.id) ?? [];
        return HttpResponse.json(serials.map((serial) => ({ serial, status: "AVAILABLE" })));
    }),

    http.post(`${API_URL}/batches/:id/units/generate`, async ({ request, params }) => {
        await delay(900);
        const orgId = request.headers.get("X-Org-Id") ?? ABC_PHARMA;
        const batch = batchesFor(orgId).find((b) => b.id === params.id);
        if (!batch) return notFound();
        if (batch.status === "RECALLED") {
            return apiError(409, "Conflict", "Batch has been recalled");
        }
        if (generated.has(batch.id)) {
            return apiError(409, "Conflict", "Serials have already been generated for this batch");
        }
        const count = Math.min(batch.quantity, 60);
        generated.set(
            batch.id,
            Array.from({ length: count }, (_, i) => `${batch.batchNumber}-${String(i + 1).padStart(5, "0")}`),
        );
        return HttpResponse.json({ count }, { status: 201 });
    }),
];