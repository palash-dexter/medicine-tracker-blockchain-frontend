# Frontend Handoff

## Purpose

This repository is the React frontend for a medicine supply-chain tracking demo.
It demonstrates how batches move from manufacturers through distributors to
pharmacies and how end users verify individual medicine packs.

The app has no login or authentication UI. Every page is intentionally
accessible to anyone. Organization selection is represented by an
`Acting as` picker for relevant company roles.

## Technology

- React 19
- TypeScript
- Vite 8
- React Router 7
- TanStack React Query
- Axios
- Base UI and Radix-style shared UI primitives
- Tailwind CSS 4
- Inter Variable as the only application font
- MSW, available as an optional mock API

## Running the App

```bash
npm install
npm run dev
```

The current frontend should connect directly to Spring Boot:

```env
VITE_USE_MOCKS=false
VITE_API_URL=http://localhost:8080/api/v1
```

Useful commands:

```bash
npm run dev
npm run build
npm run lint
npm run format
npm run preview
```

## Backend

Spring Boot is expected at `http://localhost:8080`.
Its OpenAPI document is at `http://localhost:8080/v3/api-docs`.
The API base path is `/api/v1`.

Role-based operations send the selected organization ID as:

```text
X-Org-Id: <organization UUID>
```

The header is added centrally by `src/api/http.ts`. Public verification calls
do not require organization identity.

When Axios encounters a backend problem, the shared HTTP layer displays
`detail`, `title`, or a generic request error through the existing `ApiError`
type.

## Main Routes

| Route | Page | Primary audience |
|---|---|---|
| `/` | Landing page | Everyone |
| `/verify` | Public medicine verifier | End user |
| `/verify/:serial` | Public verification for a serial in the URL | End user |
| `/manufacturer` | Manufacturer batch dashboard | Manufacturer |
| `/manufacturer/batches/new` | Create batch form | Manufacturer |
| `/manufacturer/batches/:id` | Batch details, units, transfer, recall | Manufacturer |
| `/distributor` | Incoming transfers and inventory | Distributor |
| `/pharmacy` | Incoming deliveries and stock | Pharmacy |
| `/pharmacy/sell` | Mark a pack as sold | Pharmacy |
| `/regulator` | Batch monitoring dashboard | Regulator |
| `/regulator/batches/:id` | Batch details and complete timeline | Regulator |
| `/regulator/reports` | Reports placeholder | Regulator |
| `*` | Not-found page | Everyone |

There are no route guards or login checks.

## Page Responsibilities

### Landing

- Header and role navigation
- Main medicine supply-chain introduction
- Three-step explanation
- About section
- Public verification entry point

The page is intentionally public and does not require an organization.

### Manufacturer

- Lists batches belonging to the acting manufacturer
- Shows total, in-transit, and recalled batch counts
- Creates batches
- Generates serial numbers and QR codes
- Sends batches to distributors
- Displays supply-chain journey
- Allows an authorized UI user to recall a batch

### Distributor

- Lists incoming pending transfers
- Confirms or rejects deliveries
- Displays inventory
- Sends received stock to pharmacies

### Pharmacy

- Lists incoming pending transfers
- Confirms or rejects deliveries
- Displays stock
- Accepts a serial manually or through QR scanning
- Marks a pack as sold

### Regulator

- Lists and filters batches across the supply chain
- Displays total and recalled batch counts
- Opens a detailed batch trail

The reports route currently explains that consumer report endpoints are not
exposed by the connected backend.

### Public Verifier

- Accepts a serial manually or from a QR code
- Optionally accepts the price paid
- Displays genuine, expired, recalled, suspicious, or not-found status
- Shows medicine details, price check, and supply trail
- Clears any acting organization before verification

## Source Structure

```text
src/
  App.tsx                 Route definitions
  main.tsx                App bootstrap and React Query provider
  api/                    Axios/API modules and React Query hooks
  components/
    landing/              Landing navigation and hero
    shared/               Layout, sidebar, acting-org picker, feedback
    batch/                Batch cards, tables, trail, QR, recall, transfer
    transfers/            Incoming, inventory and transfer components
    ui/                   Shared design-system primitives
  config/roles.ts         Role names and navigation
  hooks/                  Acting organization state
  layouts/                Role layout with sidebar and acting-org picker
  lib/                    Formatting, QR/serial, CSV and utility helpers
  mocks/                  Optional MSW mock API
  pages/                  Route-level screens
  types/                  Frontend data types
```

## Shared UI System

The design system is deliberately restrained:

- Background: `#F7F9FA`
- Text: `#14232B`
- Primary: `#0B6E69`
- Success: `#1F7A4D`
- Warning: `#A96400`
- Danger: `#B3261E`
- Border: `#DCE4E6`
- Font: Inter Variable
- Radius: 8px baseline
- Spacing scale: 4, 8, 12, 16, 20, 24, 32, 40, 48px

Shared primitives are in `src/components/ui/`:

- `Button`
- `Card`
- `Input`
- `Textarea`
- `Select`
- `Table`
- `Badge`
- `StatusBadge`
- `Dialog`
- `Tabs`
- `Sidebar`
- `Skeleton`

The design should remain flat and readable:

- No decorative gradients
- No decorative animation
- No dark-theme requirement
- Minimal shadows
- Clear borders and consistent spacing
- Status information uses semantic success, warning, danger, primary, or neutral
  tones

The old gradient-wave component was removed. Loading indicators may spin only
where they communicate an active operation.

## Organization Selection

The acting organization is a client-side demo concept, not login.

Implementation:

- `src/lib/acting-org.ts` stores the active organization in memory and a
  per-role selection in `localStorage`
- `src/hooks/use-acting-org.ts` obtains organizations and waits until the
  active organization matches the picker selection
- `src/api/http.ts` attaches `X-Org-Id` to non-public API calls
- Switching organization removes role data caches, preventing stale data from
  the previous acting company

The regulator has no organization picker because the backend organization
list is not required for regulator batch browsing.

## API Modules

| Module | Used operations |
|---|---|
| `api/batches.ts` | List, get, create, recall batches and fetch trails |
| `api/transfers.ts` | Create, list, confirm and reject transfers |
| `api/inventory.ts` | Get organization inventory |
| `api/organization.ts` | List organizations by role/type |
| `api/units.ts` | List/generate units and dispense a serial |
| `api/public.ts` | Public verification and live response adaptation |

Important live API paths:

```text
GET    /api/v1/batches
POST   /api/v1/batches
GET    /api/v1/batches/{id}
GET    /api/v1/batches/{id}/trail
POST   /api/v1/batches/{id}/recall
GET    /api/v1/batches/{batchId}/units
POST   /api/v1/batches/{batchId}/units/generate
GET    /api/v1/inventory
GET    /api/v1/organizations
GET    /api/v1/transfers
POST   /api/v1/transfers
POST   /api/v1/transfers/{id}/confirm
POST   /api/v1/transfers/{id}/reject
POST   /api/v1/units/{serial}/dispense
GET    /api/v1/public/verify/{serial}
```

The live backend OpenAPI currently does not expose:

- Consumer report creation
- Regulator report listing
- Regulator report status updates

## Current Frontend-to-Backend Mapping

The following live contract differences have been handled:

- Batch responses from Spring Boot do not include `chainStatus`; frontend types
  and blockchain badges treat it as optional.
- Public verification uses Spring fields such as `result`, `medicineName`,
  `batchNumber`, `expiryDate`, `mrp`, `priceStatus`, and `sold`.
- The frontend adapts that response into the internal
  `PublicVerifyResult` shape.
- Live inventory items are mapped into batch-like frontend objects.
- Transfer responses are normalized for both flat and nested transfer fields.
- The transfer reject path matches the live backend `/reject` endpoint.

Known areas may still need validation against real backend data:

- Blockchain status is no longer part of the live batch response.
- Several frontend fields, such as unit status, are mock-oriented fallbacks.
- Inventory has `daysToExpiry`, `expired`, and `expiringSoon`, but the frontend
  currently focuses on the shared batch fields.
- Transfer `medicineName`, quantity and batch detail may vary by endpoint.
- Backend-generated serial values and UUID formats should be tested from real
  workflows.

## Mock API

`src/mocks/handlers.ts` contains session-only demo data. It can be enabled with:

```env
VITE_USE_MOCKS=true
```

Mocks support more demo features than the live backend, including mock
consumer reports and blockchain confirmation states. They should not be treated
as the authoritative API contract.

## Visual and UX Baseline

- Public and role layouts are usable at desktop and mobile widths.
- Tables wrap in horizontal overflow containers.
- Role layouts use a sidebar and sticky header.
- QR verification supports both a camera scanner and manual serial entry.
- CSV export exists for generated serial/verification-link data.
- Forms include inline validation and mutation error states.
- Loading states use skeleton placeholders.
- Empty states are shared components.

## Suggested Areas for Review

Another AI should be able to suggest improvements in these areas:

1. Information architecture and navigation across all role pages
2. Mobile behavior and table alternatives
3. Accessibility: labels, focus states, keyboard operation, heading structure,
   color contrast, and scanner behavior
4. Consistency of shared components and spacing
5. Batch, transfer and inventory states that the live API exposes
6. Loading, empty, permission, and failure states
7. Public verification UX for unusual, sold, expired, recalled or fake packs
8. QR code and URL handling
9. Data freshness and React Query invalidation
10. API type safety and removal of mock-only assumptions
11. Real-world organization switching and return-navigation behavior
12. Legal/medical copy, because a false or unclear verification state could
    lead to unsafe decisions

## Suggested Prompt for Another AI

```text
Review this frontend and suggest improvements. Read FRONTEND_HANDOFF.md and
the relevant source files before recommending changes. Do not edit files.

First identify:
1. The highest-risk UX or data-integrity issue
2. The highest-impact accessibility improvement
3. The smallest coherent set of changes for the current screen

Keep suggestions consistent with the existing React/TypeScript/Tailwind stack,
the shared design system, and the live Spring Boot API contract. Do not assume
login, dark mode, or mock-only features exist. Preserve public access to every
role route and avoid introducing new gradients or decorative animation.

For each suggestion, include:
- What to change
- Which files or components are affected
- Why it matters
- A concise implementation approach
- Acceptance criteria
```
