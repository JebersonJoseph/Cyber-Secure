"use client";

import { Newspaper } from 'lucide-react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Button } from './ui/button';

const newsItems = [
  {
    title: 'Global Phishing Attacks Surge by 400% in Q3',
    source: 'CyberSecurity Times',
    date: '3 days ago',
    category: 'Phishing',
    snippet: 'A new report indicates a dramatic increase in sophisticated phishing campaigns targeting corporate and personal accounts...',
    link: '#',
  },
  {
    title: 'Zero-Day Vulnerability Found in Popular Web Framework',
    source: 'Tech ThreatPost',
    date: '1 week ago',
    category: 'Vulnerability',
    snippet: 'Developers are urged to patch their systems immediately after a critical remote code execution vulnerability was disclosed...',
    link: '#',
  },
  {
    title: 'The Rise of AI-Powered Scams: What to Watch For',
    source: 'Secure Future Weekly',
    date: '2 weeks ago',
    category: 'Scams',
    snippet: 'Cybercriminals are now leveraging AI to create highly convincing scam emails and deepfake videos, making detection harder than ever...',
    link: '#',
  },
  {
    title: 'Data Breach at Major Retailer Exposes Millions of Records',
    source: 'DataGuard News',
    date: '1 month ago',
    category: 'Data Breach',
    snippet: 'A major retail corporation has confirmed a significant data breach, with customer names, email addresses, and encrypted passwords compromised...',
    link: '#',
  },
];

export function LatestNews() {
  return (
    <div className="w-full">
      <div className="text-left mb-8">
        <h2 className="text-3xl md:text-4xl font-bold font-headline flex items-center gap-3">
            <Newspaper className="h-10 w-10 text-primary" />
            Latest Cybersecurity News
        </h2>
        <p className="text-muted-foreground mt-2 max-w-2xl">
          Stay informed with the latest developments and threats in the digital world.
        </p>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        {newsItems.map((item, index) => (
          <Card key={index} className="flex flex-col">
            <CardHeader>
              <CardTitle>{item.title}</CardTitle>
              <div className="text-xs text-muted-foreground pt-1">{item.source} - {item.date}</div>
            </CardHeader>
            <CardContent className="flex-grow">
              <p className="text-sm text-muted-foreground">{item.snippet}</p>
            </CardContent>
            <CardFooter className="flex justify-between items-center">
              <Badge variant="secondary">{item.category}</Badge>
              <Button asChild variant="link">
                <Link href={item.link}>Read More</Link>
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
