import { Header } from '@/components/header';
import { Chatbot } from '@/components/chatbot';
import { CyberAwareness } from '@/components/cyber-awareness';
import { Separator } from '@/components/ui/separator';
import { Card } from '@/components/ui/card';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold tracking-tight">Your Cyber Aware Assistant</h2>
          <p className="mt-4 text-lg text-muted-foreground">To identify phishing, scam, or fraud, input your messages/images for analysis.</p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8">
          <Card className="md:col-span-1 bg-card hidden md:flex">
            {/* Chat History Placeholder */}
          </Card>
          <div className="md:col-span-2">
            <Chatbot />
          </div>
        </div>

        <Separator className="my-16" />

        <CyberAwareness />

      </main>
      <footer className="text-center p-4 text-muted-foreground text-sm">
        © {new Date().getFullYear()} Cyber Aware. All rights reserved.
      </footer>
    </div>
  );
}
