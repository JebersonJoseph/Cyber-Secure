import { Header } from '@/components/header';
import { CyberAwareness } from '@/components/cyber-awareness';
import { PhishingAnalysis } from '@/components/phishing-analysis';
import { Separator } from '@/components/ui/separator';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold tracking-tight">Your AI-Powered Cybersecurity Toolkit</h2>
          <p className="mt-4 text-lg text-muted-foreground">Analyze text and images for potential threats below.</p>
        </div>
        
        <PhishingAnalysis />

        <Separator className="my-16" />

        <CyberAwareness />

      </main>
      <footer className="text-center p-4 text-muted-foreground text-sm">
        © {new Date().getFullYear()} Cyber Secure. All rights reserved.
      </footer>
    </div>
  );
}
