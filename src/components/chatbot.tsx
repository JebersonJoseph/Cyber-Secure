'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { chatAction, type ChatState } from '@/app/actions';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Bot, Loader2, Send, User } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

type Message = {
  id: string;
  role: 'user' | 'assistant';
  text: string;
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="icon" disabled={pending}>
      {pending ? <Loader2 className="animate-spin" /> : <Send />}
    </Button>
  );
}

export function Chatbot() {
  const initialState: ChatState = {};
  const [state, dispatch] = useActionState(chatAction, initialState);
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const [messages, setMessages] = useState<Message[]>([]);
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
        text: `${state.response.isSafe ? '✅ This looks safe.' : '🚨 Be careful! This looks suspicious.'}\n\n${state.response.reasoning}`,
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
          <h3 className="text-lg font-semibold">AI Assistant</h3>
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
              className={`rounded-lg px-4 py-2 max-w-[80%] whitespace-pre-wrap ${
                message.role === 'user'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted'
              }`}
            >
              {message.text}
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
            placeholder="Ask a question or paste text to analyze..."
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
