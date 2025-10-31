import { IncidentAIChatbot } from '@/components/incident-ai-chatbot';
import { Header } from '@/components/header';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function IncidentAIHelperPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="mb-4">
          <Button asChild variant="outline">
            <Link href="/">
              <ArrowLeft className="mr-2" />
              Back to Dashboard
            </Link>
          </Button>
        </div>
        <Card className="w-full mt-6 shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl">Incident AI Helper</CardTitle>
            <CardDescription>
              An interactive assistant to guide you through a security incident.
            </CardDescription>
          </CardHeader>
          <IncidentAIChatbot />
        </Card>
      </main>
      <footer className="text-center p-4 text-muted-foreground text-sm">
        © {new Date().getFullYear()} Cyber Secure. All rights reserved.
      </footer>
    </div>
  );
}
