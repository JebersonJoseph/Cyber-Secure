import { ShieldCheck } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";

export function Header() {
  return (
    <header className="py-4 px-4 sm:px-6 lg:px-8 border-b bg-card shadow-sm">
      <div className="container mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
            <ShieldCheck className="h-10 w-10 text-primary" />
            <h1 className="text-3xl font-bold tracking-tight text-foreground font-headline">
            Cyber Secure
            </h1>
        </div>
        <ThemeToggle />
      </div>
    </header>
  );
}
