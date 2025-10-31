import { Header } from '@/components/header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ShieldCheck, Code, ListChecks, ArrowRight } from "lucide-react";
import Link from 'next/link';
import { CyberAwareness } from '@/components/cyber-awareness';
import { Separator } from '@/components/ui/separator';

const features = [
  {
    title: "Phishing Analysis",
    description: "Analyze text and images for potential phishing attempts or scams.",
    href: "/phishing-analysis",
    Icon: ShieldCheck,
  },
  {
    title: "Secure Coding",
    description: "Get assistance with writing secure code and identify common vulnerabilities.",
    href: "/secure-coding",
    Icon: Code,
  },
  {
    title: "Incident Checklist",
    description: "Follow a step-by-step guide for responding to security incidents.",
    href: "/incident-checklist",
    Icon: ListChecks,
  },
];

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold tracking-tight">Your AI-Powered Cybersecurity Toolkit</h2>
          <p className="mt-4 text-lg text-muted-foreground">Select a tool below to get started.</p>
        </div>
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <Link href={feature.href} key={feature.href} className="group">
              <Card className="h-full hover:border-primary transition-colors hover:shadow-lg">
                <CardHeader className="flex flex-row items-center gap-4">
                  <feature.Icon className="h-10 w-10 text-primary" />
                  <div>
                    <CardTitle className="text-2xl">{feature.title}</CardTitle>
                    <CardDescription>{feature.description}</CardDescription>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-end text-sm text-primary group-hover:underline">
                    Open Tool <ArrowRight className="ml-2 h-4 w-4" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        <Separator className="my-16" />

        <CyberAwareness />

      </main>
      <footer className="text-center p-4 text-muted-foreground text-sm">
        © {new Date().getFullYear()} Cyber Secure. All rights reserved.
      </footer>
    </div>
  );
}
