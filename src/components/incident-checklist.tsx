import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

const checklistData = [
  {
    id: "containment",
    title: "Step 1: Containment",
    description: "Isolate affected systems to prevent further damage.",
    items: [
      "Disconnect affected devices from the network.",
      "Disable compromised user accounts.",
      "Block malicious IP addresses or domains at the firewall.",
      "Preserve the current state of systems (e.g., do not reboot).",
    ],
  },
  {
    id: "evidence",
    title: "Step 2: Evidence Collection",
    description: "Gather and preserve evidence for analysis.",
    items: [
      "Create forensic images of affected hard drives.",
      "Collect memory dumps from affected systems.",
      "Gather logs from servers, firewalls, and applications.",
      "Take screenshots of any unusual activity or messages.",
    ],
  },
  {
    id: "eradication",
    title: "Step 3: Eradication & Recovery",
    description: "Remove the threat and restore systems to a secure state.",
    items: [
      "Identify and remove the root cause of the incident.",
      "Rebuild systems from known-good backups or images.",
      "Patch vulnerabilities that were exploited.",
      "Reset all passwords for compromised accounts and systems.",
    ],
  },
  {
    id: "notification",
    title: "Step 4: Post-Incident & Notification",
    description: "Communicate and learn from the incident.",
    items: [
      "Notify relevant parties (legal, PR, management, customers) as per policy.",
      "Document the incident with a detailed timeline and actions taken.",
      "Conduct a post-mortem to identify lessons learned.",
      "Update security policies and controls to prevent recurrence.",
    ],
  },
];

const ChecklistItem = ({ id, text }: { id: string, text: string }) => (
  <div className="flex items-center space-x-3 p-2 rounded-md hover:bg-muted/50 transition-colors">
    <Checkbox id={id} />
    <Label htmlFor={id} className="text-sm font-normal text-foreground/80 leading-snug">
      {text}
    </Label>
  </div>
);

export function IncidentChecklist() {
  return (
    <Card className="w-full mt-6 shadow-lg">
      <CardHeader>
        <CardTitle className="text-2xl">Incident Response Checklist</CardTitle>
        <CardDescription>
          A guided process to follow when responding to a security incident.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Accordion type="multiple" defaultValue={["containment"]} className="w-full">
          {checklistData.map((section) => (
            <AccordionItem key={section.id} value={section.id}>
              <AccordionTrigger className="text-lg hover:no-underline">
                <div className="flex flex-col text-left">
                  <span className="font-semibold">{section.title}</span>
                  <span className="text-sm font-normal text-muted-foreground">{section.description}</span>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="flex flex-col gap-2 pl-4 border-l-2 border-primary/50 ml-2">
                  {section.items.map((item, index) => (
                    <ChecklistItem key={`${section.id}-${index}`} id={`${section.id}-${index}`} text={item} />
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </CardContent>
    </Card>
  );
}
