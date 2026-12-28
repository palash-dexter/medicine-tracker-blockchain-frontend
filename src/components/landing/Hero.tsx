import { ArrowRight, CircleCheck, Factory, Pill, Truck } from "lucide-react";
import { Link } from "react-router-dom";

const journey = [
  {
    label: "Manufacturer",
    detail: "Batch registered",
    icon: Factory,
    status: "Created",
  },
  {
    label: "Distributor",
    detail: "Transfer confirmed",
    icon: Truck,
    status: "Received",
  },
  {
    label: "Pharmacy",
    detail: "Pack ready for sale",
    icon: Pill,
    status: "In stock",
  },
];

export default function Hero() {
  return (
    <section className="border-b bg-background px-6 pb-16 pt-28 sm:pb-20 md:pt-32">
      <div className="mx-auto grid w-full max-w-6xl items-center gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1.5 text-xs font-semibold tracking-wide text-primary">
            MEDICINE SUPPLY-CHAIN DEMO
          </p>
          <h1 className="mt-6 max-w-2xl text-balance text-4xl font-semibold leading-tight tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            Follow medicine from batch to patient.
          </h1>
          <p className="mt-6 max-w-xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
            Vayro is a working demo of medicine provenance: organizations record
            batch handoffs, pharmacies track stock, and anyone can check a pack
            using its serial number.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              to="/verify"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground outline-none hover:bg-[#085B57] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              Verify a medicine
              <ArrowRight className="size-4" />
            </Link>
            <a
              href="#roles"
              className="inline-flex h-11 items-center justify-center rounded-lg border border-border bg-card px-5 text-sm font-medium text-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              Explore the demo
            </a>
          </div>
          <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
            Public demo · No account required · Select a role to explore
          </p>
        </div>

        <div
          className="rounded-xl border border-border bg-card p-5 sm:p-7"
          aria-label="Example medicine journey"
        >
          <div className="flex items-start justify-between gap-4 border-b border-border pb-5">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Example journey
              </p>
              <h2 className="mt-1 text-lg font-semibold">
                One batch. Many hands.
              </h2>
            </div>
            <span className="rounded-md bg-muted px-2 py-1 font-mono text-xs text-muted-foreground">
              BATCH-001
            </span>
          </div>
          <ol className="mt-5 space-y-5">
            {journey.map((step, index) => {
              const Icon = step.icon;
              return (
                <li key={step.label} className="relative flex gap-4">
                  {index < journey.length - 1 && (
                    <span
                      className="absolute left-4 top-9 h-8 w-px bg-border"
                      aria-hidden="true"
                    />
                  )}
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1 pt-0.5">
                    <span className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-medium">{step.label}</span>
                      <span className="inline-flex items-center gap-1 text-xs text-[#1F7A4D]">
                        <CircleCheck className="size-3.5" />
                        {step.status}
                      </span>
                    </span>
                    <span className="mt-1 block text-sm text-muted-foreground">
                      {step.detail}
                    </span>
                  </span>
                </li>
              );
            })}
          </ol>
          <div className="mt-6 rounded-lg bg-muted/70 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
            A conceptual example of the journey this demo lets you explore.
          </div>
        </div>
      </div>
    </section>
  );
}
