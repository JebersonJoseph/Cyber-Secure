"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertTriangle, Lightbulb, Loader2 } from "lucide-react";

type Vulnerability = {
  id: string;
  type: string;
  recommendation: string;
  line: number;
};

const vulnerabilityPatterns = [
  {
    id: "sql-injection",
    regex: /SELECT\s+.*\s+FROM\s+.*\s+WHERE\s+.*=\s*['"]?\s*\+\s*.*\s*/i,
    type: "SQL Injection",
    recommendation: "Use parameterized queries or prepared statements to prevent SQL injection attacks. Avoid concatenating user input directly into SQL queries."
  },
  {
    id: "xss",
    regex: /dangerouslySetInnerHTML/i,
    type: "Cross-Site Scripting (XSS)",
    recommendation: "Setting HTML from code is risky because it's easy to inadvertently expose your users to a cross-site scripting (XSS) attack. Sanitize user input before rendering it as HTML."
  },
  {
    id: "insecure-deserialization",
    regex: /pickle\.load/i,
    type: "Insecure Deserialization",
    recommendation: "Deserializing data from untrusted sources can lead to remote code execution. Use safer data formats like JSON for data interchange."
  }
];

export function SecureCodingAssistant() {
  const [code, setCode] = useState("");
  const [results, setResults] = useState<Vulnerability[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const analyzeCode = () => {
    setIsLoading(true);
    setResults(null);
    
    setTimeout(() => {
      const foundVulnerabilities: Vulnerability[] = [];
      const lines = code.split('\n');
      
      lines.forEach((line, index) => {
        vulnerabilityPatterns.forEach(pattern => {
          if (pattern.regex.test(line)) {
            foundVulnerabilities.push({
              ...pattern,
              line: index + 1
            });
          }
        });
      });
      
      setResults(foundVulnerabilities);
      setIsLoading(false);
    }, 1000); // Simulate network delay
  };

  return (
    <Card className="w-full mt-6 shadow-lg">
      <CardHeader>
        <CardTitle className="text-2xl">Secure Coding Assistant</CardTitle>
        <CardDescription>
          Paste a code snippet to perform a mock analysis for common security vulnerabilities.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Textarea
          placeholder="Paste your code here..."
          value={code}
          onChange={(e) => setCode(e.target.value)}
          rows={12}
          className="font-code bg-background"
        />
        <Button onClick={analyzeCode} disabled={isLoading || !code} className="w-full">
          {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Analyze Code'}
        </Button>
      </CardContent>
      {results && (
        <CardContent>
          {results.length === 0 ? (
            <Alert className="border-green-500/50 bg-green-500/10">
              <Lightbulb className="h-4 w-4 text-green-400" />
              <AlertTitle>No Obvious Vulnerabilities Found</AlertTitle>
              <AlertDescription>
                The mock scan didn't find any common vulnerabilities. Always perform a thorough security review.
              </AlertDescription>
            </Alert>
          ) : (
            <div className="space-y-4">
              <h3 className="text-xl font-semibold">Analysis Results</h3>
              {results.map((vuln) => (
                <Alert key={`${vuln.id}-${vuln.line}`} variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertTitle>Potential {vuln.type}</AlertTitle>
                  <AlertDescription>
                    <p className="font-semibold">Found on line {vuln.line}.</p>
                    <p>{vuln.recommendation}</p>
                  </AlertDescription>
                </Alert>
              ))}
            </div>
          )}
        </CardContent>
      )}
    </Card>
  );
}
