import Hero from "@/components/landing/Hero";
import Navbar from "@/components/landing/Navbar";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main>
        <Hero />
        <section id="how-it-works" className="border-t px-6 py-20 sm:py-24">
          <div className="mx-auto max-w-5xl">
            <p className="text-sm font-medium text-primary">How it works</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight">
              One pack, a complete trail
            </h2>
            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {["1", "2", "3"].map((step) => (
                <article key={step} className="rounded-xl border bg-card p-6">
                  <p className="text-xs font-semibold text-primary">
                    STEP {step}
                  </p>
                  <h3 className="mt-3 font-semibold">{`Step ${step} Title`}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{`Step ${step} description.`}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section id="about" className="border-t bg-muted/30 px-6 py-20">
          <div className="mx-auto max-w-5xl">
            <p className="text-sm font-medium text-primary">About Vayro</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight">
              Visibility across every handoff
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              Vayro demonstrates a transparent medicine supply chain, from
              manufacturer batches to pharmacy sales and consumer verification.
            </p>
          </div>
        </section>
      </main>
      <footer className="border-t px-6 py-8">
        <div className="mx-auto flex max-w-5xl flex-col gap-3 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span className="font-semibold text-foreground">Vayro</span>
          <span>Medicine supply-chain verification demo</span>
        </div>
      </footer>
    </div>
  );
}
