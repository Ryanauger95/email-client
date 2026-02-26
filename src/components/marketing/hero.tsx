import Link from "next/link";
import { Button } from "@/components/ui/button";

export function Hero() {
  return (
    <section className="relative flex min-h-[80vh] flex-col items-center justify-center bg-background px-4 text-center">
      <div className="mx-auto max-w-3xl space-y-6">
        <h1 className="text-5xl font-bold tracking-tight text-foreground sm:text-6xl lg:text-7xl">
          Email, powered by AI
        </h1>
        <p className="mx-auto max-w-xl text-lg text-muted-foreground sm:text-xl">
          Your inbox, intelligently organized. AI classifies, drafts, and
          delegates so you can focus on what matters.
        </p>
        <div className="flex items-center justify-center gap-4 pt-4">
          <Button asChild size="lg">
            <Link href="/signup">Get Started</Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="#features">Learn More</Link>
          </Button>
        </div>
      </div>
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-background via-background to-muted/20" />
    </section>
  );
}
