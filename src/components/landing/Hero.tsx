import { Link } from "react-router-dom";
import GradientWaves from "../ui/GradientWaves";

export default function Hero() {
    return (
        <section className="relative isolate flex min-h-svh items-center justify-center overflow-hidden pt-16">
            {/* Background: brand-blue waves on the white page */}
            <div className="absolute inset-0 -z-20" aria-hidden="true">
                <GradientWaves
                    lightMode
                    horizonColor="#6595fdff"
                    waveColor="#2563EB"
                    crestColor="#ffffffff"
                    speed={0.3}
                    amplitude={2.2}
                    brightness={0.85}
                    sheen={0.6}
                    grain={0.1}
                    quality="medium"
                    dpr={1.5}
                />
            </div>

            {/* Soft clearing behind the text so black type stays crisp */}
            <div
                className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_55%_45%_at_50%_48%,var(--background)_0%,transparent_75%)] opacity-80"
                aria-hidden="true"
            />

            {/* Fade into the next section */}
            <div
                className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-40 bg-linear-to-t from-background to-transparent"
                aria-hidden="true"
            />

            <div className="mx-auto flex w-full max-w-4xl flex-col items-center px-6 py-24 text-center">
                <h1 className="text-balance text-[2.6rem] font-semibold leading-[1.04] tracking-[-0.035em] text-foreground sm:text-6xl lg:text-7xl">
                    Trust the medicine in your hands.
                </h1>

                <p className="mt-6 max-w-xl text-pretty text-base leading-relaxed text-foreground/75 sm:text-lg">
                    Follow every batch from manufacturer to pharmacy, and let anyone check
                    a pack in seconds by scanning its QR code.
                </p>

                <div className="mt-10 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
                    <Link
                        to="/verify"
                        className="inline-flex h-12 items-center justify-center rounded-xl bg-primary px-7 text-[15px] font-medium text-primary-foreground shadow-[0_10px_30px_-10px_var(--primary)] outline-none transition hover:brightness-110 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none"
                    >
                        Check a medicine
                    </Link>
                    <a
                        href="#how-it-works"
                        className="inline-flex h-12 items-center justify-center rounded-xl border border-foreground/15 bg-background/60 px-7 text-[15px] font-medium text-foreground backdrop-blur-sm outline-none transition-colors hover:bg-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none"
                    >
                        See how it works
                    </a>
                </div>
            </div>
        </section>
    );
}