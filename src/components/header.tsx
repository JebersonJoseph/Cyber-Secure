import { ShieldCheck } from "lucide-react";
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from "@/components/theme-toggle";

export function Header() {
  return (
    <header className="sticky top-0 z-50 py-4 px-4 sm:px-6 lg:px-8 border-b bg-card/95 backdrop-blur-sm shadow-sm">
      <div className="container mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link href="/" className="flex items-center gap-4">
            <ShieldCheck className="h-10 w-10 text-primary" />
            <h1 className="text-3xl font-bold tracking-tight text-foreground font-headline">
              Cyber Secure
            </h1>
          </Link>
        </div>
        <nav className="hidden md:flex items-center gap-2">
            <Button asChild variant="ghost">
                <Link href="/secure-coding">Secure Coding</Link>
            </Button>
            <Button asChild variant="ghost">
                <Link href="/incident-ai-helper">Incident AI Helper</Link>
            </Button>
            <Button asChild variant="ghost">
                <Link href="/latest-news">Latest News</Link>
            </Button>
        </nav>
        <div className="flex items-center gap-2">
            <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
