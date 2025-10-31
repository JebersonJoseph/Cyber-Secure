import { Header } from '@/components/header';
import { PhishingAnalysis } from '@/components/phishing-analysis';
import { SecureCodingAssistant } from '@/components/secure-coding-assistant';
import { IncidentChecklist } from '@/components/incident-checklist';
import { CyberAwareness } from '@/components/cyber-awareness';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ShieldCheck, Code, ListChecks, ShieldQuestion } from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8">
        <Tabs defaultValue="phishing" className="w-full">
          <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 h-auto flex-wrap">
            <TabsTrigger value="phishing" className="py-2 data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:shadow-none"><ShieldCheck className="mr-2" /> Phishing Analysis</TabsTrigger>
            <TabsTrigger value="coding" className="py-2 data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:shadow-none"><Code className="mr-2" /> Secure Coding</TabsTrigger>
            <TabsTrigger value="checklist" className="py-2 data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:shadow-none"><ListChecks className="mr-2" /> Incident Checklist</TabsTrigger>
            <TabsTrigger value="awareness" className="py-2 data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:shadow-none"><ShieldQuestion className="mr-2" /> Awareness Tips</TabsTrigger>
          </TabsList>
          <TabsContent value="phishing">
            <PhishingAnalysis />
          </TabsContent>
          <TabsContent value="coding">
            <SecureCodingAssistant />
          </TabsContent>
          <TabsContent value="checklist">
            <IncidentChecklist />
          </TabsContent>
          <TabsContent value="awareness">
            <CyberAwareness />
          </TabsContent>
        </Tabs>
      </main>
      <footer className="text-center p-4 text-muted-foreground text-sm">
        © {new Date().getFullYear()} Cyber Secure. All rights reserved.
      </footer>
    </div>
  );
}
