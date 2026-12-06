import Hero from "@/components/landing/Hero";
import Navbar from "@/components/landing/Navbar";

export default function Landing() {
    return (
        <div className="min-h-screen bg-background text-foreground">
            <Navbar />
            <main>
                <Hero />
                {/* Next sections go here: #how-it-works, #about */}
            </main>
        </div>
    );
}