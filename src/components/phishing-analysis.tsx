"use client";

import { useFormStatus } from "react-dom";
import { useActionState, useEffect, useRef } from "react";
import Image from "next/image";
import { analyzeContentAction, type AnalysisState } from "@/app/actions";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { AlertTriangle, CheckCircle, FileJson, Loader2, Printer, Shield, XCircle } from "lucide-react";
import { Separator } from "./ui/separator";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Analyzing...
        </>
      ) : (
        "Analyze Content"
      )}
    </Button>
  );
}

export function PhishingAnalysis() {
  const initialState: AnalysisState = {};
  const [state, dispatch] = useActionState(analyzeContentAction, initialState);
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.error) {
      toast({
        variant: "destructive",
        title: "Analysis Error",
        description: state.error,
      });
    }
    if (state.result) {
        formRef.current?.reset();
    }
  }, [state, toast]);

  const handleExportJson = () => {
    if (!state.result) return;
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(state.result, null, 2)
    )}`;
    const link = document.createElement("a");
    link.href = jsonString;
    link.download = `cyber-secure-report-${Date.now()}.json`;
    link.click();
  };

  const handlePrint = () => {
    if (!state.result) return;
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Cyber Secure Report</title>
            <style>
              body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; margin: 2rem; color: #111; }
              h1, h2 { color: #3F51B5; }
              h2 { border-bottom: 1px solid #ddd; padding-bottom: 8px; margin-top: 2rem; }
              .verdict { padding: 1rem; border-radius: 8px; margin-bottom: 1rem; font-size: 1.1rem; }
              .danger { background: #FFEBEE; border: 1px solid #E57373; color: #C62828; }
              .secure { background: #E8F5E9; border: 1px solid #81C784; color: #2E7D32; }
              .reasoning { white-space: pre-wrap; line-height: 1.6; }
              img { max-width: 100%; height: auto; border-radius: 8px; border: 1px solid #eee; margin-top: 1rem; }
              .content-section p { background: #f4f4f5; padding: 1rem; border-radius: 8px; white-space: pre-wrap; word-wrap: break-word; }
              @media print { button { display: none; } }
            </style>
          </head>
          <body>
            <h1>Cyber Secure - Analysis Report</h1>
            <p>Generated on: ${new Date().toLocaleString()}</p>
            
            <h2>Verdict</h2>
            <div class="verdict ${state.result.isPhishing ? 'danger' : 'secure'}">
              <strong>${state.result.isPhishing ? "Danger: Phishing/Scam Detected" : "Secure: Looks Safe"}</strong>
            </div>

            <h2>AI-Generated Reasoning</h2>
            <p class="reasoning">${state.result.reasoning}</p>

            ${state.result.submittedText ? `
            <div class="content-section">
              <h2>Submitted Text</h2>
              <p>${state.result.submittedText.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</p>
            </div>` : ''}

            ${state.result.submittedImage ? `
            <div class="content-section">
              <h2>Submitted Image</h2>
              <img src="${state.result.submittedImage}" alt="Submitted Content" />
            </div>` : ''}

            <script>
              window.onload = function() {
                window.print();
                window.onafterprint = function() { window.close(); }
              }
            </script>
          </body>
        </html>
      `);
      printWindow.document.close();
    }
  };

  return (
    <Card className="w-full mt-6 shadow-lg">
      <CardHeader>
        <CardTitle className="text-2xl">Phishing & Scam Detector</CardTitle>
        <CardDescription>
          Analyze text and images for potential threats. The AI will provide a verdict and reasoning.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form ref={formRef} action={dispatch} className="grid gap-6">
          <div className="grid gap-2">
            <Label htmlFor="text">Text Content</Label>
            <Textarea
              id="text"
              name="text"
              placeholder="Paste email content, messages, or any suspicious text here..."
              rows={6}
              className="bg-background"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="image">Image Attachment (optional)</Label>
            <Input id="image" name="image" type="file" accept="image/*" className="bg-background file:text-foreground"/>
          </div>
          <SubmitButton />
        </form>
      </CardContent>

      {state.result && (
        <CardFooter className="flex-col items-start gap-4 pt-6">
          <Separator />
          <h3 className="text-xl font-semibold mt-4 w-full">Analysis Results</h3>
          <div className="grid md:grid-cols-2 gap-6 w-full">
            <div className="space-y-4">
              <Alert variant={state.result.isPhishing ? "destructive" : "default"} className={!state.result.isPhishing ? "border-green-500/50 bg-green-500/10" : ""}>
                {state.result.isPhishing ? <AlertTriangle className="h-4 w-4 text-destructive" /> : <CheckCircle className="h-4 w-4 text-green-400" />}
                <AlertTitle className="font-bold">
                  {state.result.isPhishing ? "Danger: Potential Phishing/Scam" : "Secure: Looks Safe"}
                </AlertTitle>
                <AlertDescription>
                  {state.result.reasoning}
                </AlertDescription>
              </Alert>
              {(state.result.submittedText || state.result.submittedImage) && 
                <Card className="bg-muted/30">
                  <CardHeader>
                    <CardTitle className="text-lg">Submitted Content</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4 max-h-48 overflow-y-auto">
                    {state.result.submittedText && <p className="text-sm text-muted-foreground p-3 bg-background/50 rounded-md whitespace-pre-wrap">{state.result.submittedText}</p>}
                    {state.result.submittedImage && <Image src={state.result.submittedImage} alt="Submitted Image" width={200} height={150} className="rounded-md object-cover" />}
                  </CardContent>
                </Card>
              }
            </div>
            <div className="flex flex-col items-center justify-start space-y-4">
              <Card className="w-full bg-muted/30">
                <CardHeader className="p-4">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Shield /> Visual Verdict
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex justify-center items-center p-4 min-h-[288px]">
                  {state.result.isPhishing ? (
                    <XCircle className="h-32 w-32 text-destructive" />
                  ) : (
                    <CheckCircle className="h-32 w-32 text-green-400" />
                  )}
                </CardContent>
              </Card>
              <div className="flex gap-2 w-full">
                <Button variant="outline" className="w-full" onClick={handleExportJson}>
                  <FileJson className="mr-2 h-4 w-4"/> Export JSON
                </Button>
                <Button variant="outline" className="w-full" onClick={handlePrint}>
                  <Printer className="mr-2 h-4 w-4"/> Print Report
                </Button>
              </div>
            </div>
          </div>
        </CardFooter>
      )}
    </Card>
  );
}
