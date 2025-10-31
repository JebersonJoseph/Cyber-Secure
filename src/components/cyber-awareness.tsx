"use client";
import { useEffect, useRef, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Lock, MailWarning, Fingerprint, KeyRound, ShieldQuestion } from "lucide-react";
import type { LucideIcon } from "lucide-react";

const awarenessTips: { title: string; text: string; Icon: LucideIcon }[] = [
  {
    title: "Beware of Phishing Scams",
    text: "Phishing emails or messages trick you into giving away personal information. Always verify the sender and be wary of links or attachments. Look for urgent language, poor grammar, and suspicious sender addresses.",
    Icon: MailWarning,
  },
  {
    title: "Use Strong, Unique Passwords",
    text: "A strong password is long, complex, and unique for each account. Use a password manager to generate and store them securely. Enable multi-factor authentication (MFA) whenever possible for an extra layer of security.",
    Icon: KeyRound,
  },
  {
    title: "Recognize Social Engineering",
    text: "Attackers can manipulate you into breaking security procedures. Be skeptical of unsolicited calls, messages, or emails asking for sensitive information, no matter how convincing they seem.",
    Icon: Fingerprint,
  },
  {
    title: "Keep Your Software Updated",
    text: "Software updates often contain critical security patches that protect you from known vulnerabilities. Enable automatic updates for your operating system, browser, and other applications to stay protected.",
    Icon: Lock,
  },
];

function AwarenessTip({ tip, index }: { tip: { title: string; text: string; Icon: LucideIcon }; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsVisible(true);
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.2 });

    const currentRef = ref.current;
    if (currentRef) {
      observer.observe(currentRef);
    }
    return () => {
      if (currentRef) {
        observer.unobserve(currentRef);
      }
    };
  }, []);
  
  const isEven = index % 2 === 0;

  return (
    <div
      ref={ref}
      className={`transition-all duration-1000 ease-out ${isVisible ? "opacity-100 translate-x-0" : `opacity-0 ${isEven ? '-translate-x-16' : 'translate-x-16'}`}`}
    >
      <Card className="overflow-hidden shadow-lg">
        <div className={`flex flex-col ${isEven ? 'md:flex-row' : 'md:flex-row-reverse'}`}>
          <div className="flex-1 p-6">
            <CardHeader className="p-0">
              <CardTitle className="flex items-center gap-3 text-xl">
                <tip.Icon className="h-8 w-8 text-primary" />
                {tip.title}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 pt-4">
              <p className="text-muted-foreground">{tip.text}</p>
            </CardContent>
          </div>
        </div>
      </Card>
    </div>
  );
}

export function CyberAwareness() {
  return (
    <div className="w-full mt-6">
      <div className="text-center mb-16">
        <ShieldQuestion className="mx-auto h-16 w-16 text-primary/80 mb-4" />
        <h2 className="text-3xl md:text-4xl font-bold font-headline">Cybersecurity Awareness Hub</h2>
        <p className="text-muted-foreground mt-2 max-w-2xl mx-auto">
          Scroll down to learn key concepts and best practices that help you stay safe in the digital world.
        </p>
      </div>
      <div className="space-y-16">
        {awarenessTips.map((tip, index) => (
          <AwarenessTip key={index} tip={tip} index={index} />
        ))}
      </div>
    </div>
  );
}
