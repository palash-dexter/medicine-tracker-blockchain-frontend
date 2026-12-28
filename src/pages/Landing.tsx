import {
  ArrowRight,
  ClipboardCheck,
  Factory,
  PackageCheck,
  Pill,
  ScanLine,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { Link } from "react-router-dom";
import Hero from "@/components/landing/Hero";
import Navbar from "@/components/landing/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const steps = [
  {
    number: "01",
    title: "Register a batch",
    description:
      "A manufacturer records medicine, batch and expiry details, then creates unique serials for individual packs.",
    icon: Factory,
  },
  {
    number: "02",
    title: "Record each handoff",
    description:
      "Distributors and pharmacies receive shipments and confirm transfers, building a readable journey for the batch.",
    icon: Truck,
  },
  {
    number: "03",
    title: "Track pharmacy stock",
    description:
      "Pharmacies review received inventory and mark individual packs as sold using their serial number or QR code.",
    icon: Pill,
  },
  {
    number: "04",
    title: "Check a medicine",
    description:
      "Anyone can look up a pack to view its recorded medicine details, expiry, price check and supply-chain trail.",
    icon: ScanLine,
  },
];

const capabilities = [
  {
    title: "Batch-level visibility",
    description:
      "Review batch details, current status, expiry information and recorded movements between organizations.",
    icon: PackageCheck,
  },
  {
    title: "Pack-level verification",
    description:
      "Use a serial number or scan a QR code to check the record for an individual medicine pack.",
    icon: ScanLine,
  },
  {
    title: "Recall awareness",
    description:
      "Record a batch recall and make the recalled status visible to people checking its packs.",
    icon: ShieldCheck,
  },
  {
    title: "Role-based workflows",
    description:
      "Explore manufacturer, distributor, pharmacy and regulator screens without creating an account.",
    icon: ClipboardCheck,
  },
];

const demoRoles = [
  {
    title: "Manufacturer",
    description: "Create batches, generate pack serials and send shipments.",
    href: "/manufacturer",
    icon: Factory,
  },
  {
    title: "Distributor",
    description: "Confirm deliveries, review inventory and send stock onward.",
    href: "/distributor",
    icon: Truck,
  },
  {
    title: "Pharmacy",
    description: "Receive stock, manage inventory and mark packs as sold.",
    href: "/pharmacy",
    icon: Pill,
  },
  {
    title: "Regulator",
    description:
      "Review batches across the supply chain and inspect their trails.",
    href: "/regulator",
    icon: ShieldCheck,
  },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main>
        <Hero />

        <section id="about" className="scroll-mt-24 px-6 py-16 sm:py-20">
          <div className="mx-auto grid max-w-6xl gap-8 md:grid-cols-[0.8fr_1.2fr] md:gap-16">
            <div>
              <p className="text-sm font-semibold text-primary">About Vayro</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
                A clearer view of the medicine journey.
              </h2>
            </div>
            <div className="space-y-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
              <p>
                Medicines pass through several organizations before reaching a
                patient. Vayro brings those steps into one demonstration
                workspace, connecting batch registration, shipment handoffs,
                pharmacy inventory and public pack checks.
              </p>
              <p>
                Each role sees the workflow relevant to it, while a medicine
                serial links an individual pack back to its recorded batch and
                supply trail. The goal is to make the information easier to
                follow—not to replace the people responsible for medicine
                safety.
              </p>
            </div>
          </div>
        </section>

        <section
          id="how-it-works"
          className="scroll-mt-24 border-y border-border bg-card px-6 py-16 sm:py-20"
        >
          <div className="mx-auto max-w-6xl">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-primary">How it works</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
                From a medicine batch to a pack check.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
                Follow the same medicine through connected workflows, from
                organization-to-organization transfers to a consumer scanning a
                single pack.
              </p>
            </div>

            <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map((step) => {
                const Icon = step.icon;
                return (
                  <li key={step.number}>
                    <Card className="h-full">
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                            <Icon className="size-5" />
                          </span>
                          <span className="font-mono text-xs text-muted-foreground">
                            {step.number}
                          </span>
                        </div>
                        <CardTitle className="pt-3">{step.title}</CardTitle>
                      </CardHeader>
                      <CardContent className="text-sm leading-relaxed text-muted-foreground">
                        {step.description}
                      </CardContent>
                    </Card>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        <section className="px-6 py-16 sm:py-20">
          <div className="mx-auto max-w-6xl">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-primary">
                What you can explore
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
                Useful context at every stage.
              </h2>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {capabilities.map((item) => {
                const Icon = item.icon;
                return (
                  <Card key={item.title} size="sm" className="flex-row gap-4">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Icon className="size-5" />
                    </span>
                    <div>
                      <CardTitle>{item.title}</CardTitle>
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                        {item.description}
                      </p>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        <section
          id="roles"
          className="scroll-mt-24 border-y border-border bg-card px-6 py-16 sm:py-20"
        >
          <div className="mx-auto max-w-6xl">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-sm font-semibold text-primary">
                  Explore the demo
                </p>
                <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
                  Choose a role to get started.
                </h2>
                <p className="mt-3 text-sm text-muted-foreground sm:text-base">
                  No sign-in is needed. You can switch roles from the home
                  navigation at any time.
                </p>
              </div>
              <Link
                to="/verify"
                className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
              >
                Verify as an end user
                <ArrowRight className="size-4" />
              </Link>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {demoRoles.map((role) => {
                const Icon = role.icon;
                return (
                  <Link
                    key={role.title}
                    to={role.href}
                    className="group rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <Card className="h-full group-hover:border-primary/40">
                      <CardHeader>
                        <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                          <Icon className="size-5" />
                        </span>
                        <CardTitle className="pt-2">{role.title}</CardTitle>
                      </CardHeader>
                      <CardContent className="flex flex-1 flex-col justify-between gap-4">
                        <p className="text-sm leading-relaxed text-muted-foreground">
                          {role.description}
                        </p>
                        <span className="inline-flex items-center gap-2 text-sm font-medium text-primary">
                          Open workspace
                          <ArrowRight className="size-4" />
                        </span>
                      </CardContent>
                    </Card>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        <section className="px-6 py-12 sm:py-16">
          <div className="mx-auto flex max-w-6xl flex-col gap-5 rounded-xl border border-border bg-card p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div className="max-w-2xl">
              <h2 className="text-xl font-semibold tracking-tight">
                Have a medicine serial number?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Enter it or scan the pack QR code to view the information
                available in this demo.
              </p>
            </div>
            <Link
              to="/verify"
              className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-[#085B57]"
            >
              Check a pack
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </section>

        <aside className="border-t border-border bg-muted/50 px-6 py-5">
          <p className="mx-auto max-w-6xl text-xs leading-relaxed text-muted-foreground">
            Vayro is a demonstration application. A result shown here reflects
            the data available to this demo and is not an official certification
            or a substitute for advice from a pharmacist or regulator.
          </p>
        </aside>
      </main>
      <footer className="border-t border-border px-6 py-7">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span className="font-semibold text-foreground">Vayro</span>
          <span>Medicine supply-chain tracking demo</span>
          <Link to="/verify" className="text-primary hover:underline">
            Public medicine check
          </Link>
        </div>
      </footer>
    </div>
  );
}
