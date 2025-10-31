'use client';

import { useActionState, useEffect, useRef, useState, ChangeEvent } from 'react';
import { useFormStatus } from 'react-dom';
import { chatAction, type ChatState } from '@/app/actions';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Bot, Loader2, Send, User, ShieldCheck, ShieldAlert, Paperclip, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';

type Message = {
  id: string;
  role: 'user' | 'assistant';
  text?: string;
  verdict?: ChatState['response'];
  image?: string;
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
  const isSafe = verdict.isSafe;

  return (
    <div className='space-y-3'>
       <div className="flex items-center gap-2">
        {isSafe ? (
          <ShieldCheck className="h-6 w-6 text-green-500" />
        ) : (
          <ShieldAlert className="h-6 w-6 text-red-500" />
        )}
        <h4 className="text-lg font-semibold">
          {isSafe ? 'This Looks Safe' : 'Potential Threat Detected'}
        </h4>
      </div>
      
      <div className='flex items-center gap-2'>
        <Badge variant={isSafe ? 'default' : 'destructive'} className="capitalize">{verdict.verdictType}</Badge>
        <span className="text-sm text-muted-foreground">
          Confidence: {Math.round(verdict.confidence * 100)}%
        </span>
      </div>

      <p className="text-sm text-foreground/80 whitespace-pre-wrap">{verdict.reasoning}</p>

    </div>
  );
}


export function Chatbot() {
  const initialState: ChatState = {};
  const [state, dispatch] = useActionState(chatAction, initialState);
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'start',
      role: 'assistant',
      text: 'I am your Cyber Aware Assistant. To identify phishing, scams, or fraud, please paste the content you want me to analyze below or attach an image.',
    }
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
    }
    if (state.response) {
      const assistantMessage: Message = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        text: '', 
        verdict: state.response,
      };
      setMessages((prev) => [...prev, assistantMessage]);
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

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: userMessageText,
      image: imagePreview || undefined,
    };
    setMessages((prev) => [...prev, userMessage]);
    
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
    <Card className="w-full max-w-3xl mx-auto shadow-lg">
      <CardHeader className='p-4 border-b'>
          <h3 className="text-lg font-semibold">Cyber Aware Assistant</h3>
      </CardHeader>
      <CardContent className="p-4 h-[500px] overflow-y-auto space-y-4">
        {messages.map((message) => (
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
              className={`rounded-lg px-4 py-3 max-w-[85%] ${
                message.role === 'user'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted'
              }`}
            >
              {message.image && (
                <Image src={message.image} alt="User upload" width={200} height={200} className="rounded-md mb-2" />
              )}
              {message.text && <p className="whitespace-pre-wrap">{message.text}</p>}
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
              <Image src={imagePreview} alt="Image preview" width={80} height={80} className="rounded-md" />
              <Button variant="ghost" size="icon" className="absolute top-0 right-0 h-6 w-6" onClick={() => {
                setImagePreview(null);
                if (fileInputRef.current) fileInputRef.current.value = '';
                }}>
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
          <Button variant="outline" size="icon" type="button" onClick={() => fileInputRef.current?.click()}>
            <Paperclip />
            <span className="sr-only">Attach image</span>
          </Button>
          <Input
            name="message"
            placeholder="Paste text to analyze for threats..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            autoComplete="off"
            className="flex-1"
          />
          <SubmitButton />
        </form>
      </CardFooter>
    </Card>
  );
}
