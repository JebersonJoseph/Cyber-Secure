'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { chatAction, type ChatState } from '@/app/actions';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Bot, Loader2, Send, User, ShieldCheck, ShieldAlert } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';

type Message = {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  verdict?: ChatState['response'];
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
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'start',
      role: 'assistant',
      text: 'I am your Cyber Aware Assistant. To identify phishing, scams, or fraud, please paste the content you want me to analyze below.',
    }
  ]);
  const [input, setInput] = useState('');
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
        text: '', // Text is now part of the verdict object
        verdict: state.response,
      };
      setMessages((prev) => [...prev, assistantMessage]);
    }
  }, [state, toast]);

  const handleFormSubmit = (formData: FormData) => {
    const userMessageText = formData.get('message') as string;
    if (!userMessageText.trim()) return;

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: userMessageText,
    };
    setMessages((prev) => [...prev, userMessage]);
    
    dispatch(formData);
    setInput('');
  };

  return (
    <Card className="w-full max-w-2xl mx-auto shadow-lg">
      <CardHeader className='p-4 border-b'>
          <h3 className="text-lg font-semibold">Cyber Aware Assistant</h3>
      </CardHeader>
      <CardContent className="p-4 h-[400px] overflow-y-auto space-y-4">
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
              className={`rounded-lg px-4 py-3 max-w-[85%] whitespace-pre-wrap ${
                message.role === 'user'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted'
              }`}
            >
              {message.verdict ? <AssistantMessage verdict={message.verdict} /> : message.text}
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
      <CardFooter className="p-4 border-t">
        <form
          ref={formRef}
          action={handleFormSubmit}
          className="flex w-full items-center gap-2"
        >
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
