'use client';

import { useActionState, useEffect, useRef, useState, ChangeEvent } from 'react';
import { useFormStatus } from 'react-dom';
import { chatAction, type ChatState } from '@/app/actions';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import {
  Bot,
  Loader2,
  Send,
  User,
  ShieldCheck,
  ShieldAlert,
  ShieldQuestion,
  Paperclip,
  X,
  AlertTriangle,
  FileWarning,
  Link2,
  SpellCheck2,
  Clock,
  UserCircle,
  Hash,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';
import { cn } from '@/lib/utils';

type Message = {
  id: string;
  role: 'user' | 'assistant';
  text?: string;
  verdict?: ChatState['response'];
  image?: string;
};

const THREAT_ICONS: { [key: string]: React.ElementType } = {
  'Link Mismatch': Link2,
  'Sense of Urgency': Clock,
  'Spelling/Grammar': SpellCheck2,
  'Generic Greeting': UserCircle,
  'Unusual Request': FileWarning,
  'Suspicious Link': Link2,
  'Malware Indicators': AlertTriangle,
  Other: Hash,
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="icon" disabled={pending}>
      {pending ? <Loader2 className="animate-spin" /> : <Send />}
    </Button>
  );
}

function AssistantMessage({ verdict }: { verdict: NonNullable<ChatState['response']> }) {
  const riskLevel = verdict.riskLevel || 'Low';

  const riskConfig = {
    Low: {
      Icon: ShieldCheck,
      color: 'text-green-500',
      bgColor: 'bg-green-500/10',
      borderColor: 'border-green-500/50',
      title: 'Low Risk',
    },
    Medium: {
      Icon: ShieldQuestion,
      color: 'text-yellow-500',
      bgColor: 'bg-yellow-500/10',
      borderColor: 'border-yellow-500/50',
      title: 'Medium Risk',
    },
    High: {
      Icon: ShieldAlert,
      color: 'text-red-500',
      bgColor: 'bg-red-500/10',
      borderColor: 'border-red-500/50',
      title: 'High Risk',
    },
  };

  const currentRisk = riskConfig[riskLevel];
  const ThreatIcon = currentRisk.Icon;

  return (
    <div className={cn('space-y-4 rounded-lg p-4', currentRisk.bgColor)}>
      <div className="flex items-center gap-3">
        <ThreatIcon className={cn('h-8 w-8', currentRisk.color)} />
        <div>
          <h4 className={cn('text-xl font-bold', currentRisk.color)}>
            {currentRisk.title}
          </h4>
          <div className="flex items-center gap-2 text-sm">
            <Badge
              variant={
                riskLevel === 'High'
                  ? 'destructive'
                  : riskLevel === 'Medium'
                  ? 'secondary'
                  : 'default'
              }
              className="capitalize"
            >
              {verdict.verdictType}
            </Badge>
            <span className="text-muted-foreground">
              Confidence: {Math.round(verdict.confidence * 100)}%
            </span>
          </div>
        </div>
      </div>

      <div>
        <h5 className="font-semibold mb-2">Summary</h5>
        <p className="text-sm text-foreground/80 whitespace-pre-wrap">{verdict.reasoning}</p>
      </div>

      {verdict.threats && verdict.threats.length > 0 && (
        <div>
          <h5 className="font-semibold mb-2">Threat Breakdown</h5>
          <div className="space-y-2">
            {verdict.threats.map((threat, index) => {
              const Icon = THREAT_ICONS[threat.category] || Hash;
              return (
                <div
                  key={index}
                  className="flex items-start gap-3 text-sm p-2 rounded-md bg-background/50"
                >
                  <Icon className="h-4 w-4 mt-0.5 text-muted-foreground flex-shrink-0" />
                  <div>
                    <span className="font-semibold">{threat.category}:</span>{' '}
                    <span className="text-muted-foreground">{threat.description}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export function Chatbot() {
  const initialState: ChatState = { timestamp: Date.now() };
  const [state, dispatch] = useActionState(chatAction, initialState);
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'start',
      role: 'assistant',
      text: 'I am your Cyber Aware Assistant. To identify phishing, scams, or fraud, please paste the content you want me to analyze below or attach an image.',
    },
  ]);
  const [input, setInput] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (state.error) {
      toast({
        variant: 'destructive',
        title: 'Chat Error',
        description: state.error,
      });
      // Find the last user message and remove it if the AI fails
      setMessages(prev =>
        prev.filter(msg => msg.id !== `user-${state.timestamp}`)
      );
    }
    if (state.response) {
      const assistantMessage: Message = {
        id: `assistant-${state.timestamp}`,
        role: 'assistant',
        verdict: state.response,
      };
      setMessages(prev => [...prev, assistantMessage]);
    }
  }, [state, toast]);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFormSubmit = (formData: FormData) => {
    const userMessageText = formData.get('message') as string;
    if (!userMessageText.trim() && !imagePreview) return;

    const timestamp = Date.now();
    
    formData.set('timestamp', timestamp.toString());
    
    const userMessage: Message = {
      id: `user-${timestamp}`,
      role: 'user',
      text: userMessageText,
      image: imagePreview || undefined,
    };
    setMessages(prev => [...prev, userMessage]);

    if (imagePreview) {
      formData.set('photoDataUri', imagePreview);
    }

    dispatch(formData);
    setInput('');
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <Card className="w-full shadow-lg">
      <CardHeader className="p-4 border-b">
        <h3 className="text-lg font-semibold">Cyber Aware Assistant</h3>
      </CardHeader>
      <CardContent className="p-4 h-[500px] overflow-y-auto space-y-4">
        {messages.map(message => (
          <div
            key={message.id}
            className={`flex items-start gap-3 ${
              message.role === 'user' ? 'justify-end' : ''
            }`}
          >
            {message.role === 'assistant' && (
              <Avatar className="w-8 h-8">
                <AvatarFallback>
                  <Bot />
                </AvatarFallback>
              </Avatar>
            )}
            <div
              className={`rounded-lg max-w-[85%] w-full ${
                message.role === 'user'
                  ? 'bg-primary text-primary-foreground px-4 py-3'
                  : 'bg-muted'
              }`}
            >
              {message.role === 'user' && message.image && (
                <Image
                  src={message.image}
                  alt="User upload"
                  width={200}
                  height={200}
                  className="rounded-md mb-2"
                />
              )}
              {message.text && (
                <p className="whitespace-pre-wrap">{message.text}</p>
              )}
              {message.verdict && <AssistantMessage verdict={message.verdict} />}
            </div>
            {message.role === 'user' && (
              <Avatar className="w-8 h-8">
                <AvatarFallback>
                  <User />
                </AvatarFallback>
              </Avatar>
            )}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </CardContent>
      <CardFooter className="p-4 border-t flex flex-col items-start gap-2">
        {imagePreview && (
          <div className="relative">
            <Image
              src={imagePreview}
              alt="Image preview"
              width={80}
              height={80}
              className="rounded-md"
            />
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-0 right-0 h-6 w-6"
              onClick={() => {
                setImagePreview(null);
                if (fileInputRef.current) fileInputRef.current.value = '';
              }}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        )}
        <form
          ref={formRef}
          action={handleFormSubmit}
          className="flex w-full items-center gap-2"
        >
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept="image/*"
            onChange={handleFileChange}
          />
          <Button
            variant="outline"
            size="icon"
            type="button"
            onClick={() => fileInputRef.current?.click()}
          >
            <Paperclip />
            <span className="sr-only">Attach image</span>
          </Button>
          <Input
            name="message"
            placeholder="Paste text or attach an image/QR code to analyze..."
            value={input}
            onChange={e => setInput(e.target.value)}
            autoComplete="off"
            className="flex-1"
          />
          <SubmitButton />
        </form>
      </CardFooter>
    </Card>
  );
}
