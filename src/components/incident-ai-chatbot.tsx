'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { incidentChatAction, type IncidentChatState } from '@/app/actions';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { CardContent, CardFooter } from '@/components/ui/card';
import { Bot, Loader2, Send, User } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

type Message = {
  id: string;
  role: 'user' | 'model';
  content: string;
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="icon" disabled={pending}>
      {pending ? <Loader2 className="animate-spin" /> : <Send />}
    </Button>
  );
}

export function IncidentAIChatbot() {
  const initialState: IncidentChatState = {};
  const [state, dispatch] = useActionState(incidentChatAction, initialState);
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const [messages, setMessages] = useState<Message[]>([
    { id: 'start', role: 'model', content: 'Hello! I am your Incident AI Helper. How can I assist you with your security incident today? Please describe the situation.'}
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
        role: 'model',
        content: state.response,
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
      content: userMessageText,
    };
    setMessages((prev) => [...prev, userMessage]);
    
    // Pass history to the server action
    const history = messages.map(({ role, content }) => ({ role, content }));
    formData.set('history', JSON.stringify(history));

    dispatch(formData);
    setInput('');
  };

  return (
    <>
      <CardContent className="p-4 h-[400px] overflow-y-auto space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex items-start gap-3 ${
              message.role === 'user' ? 'justify-end' : ''
            }`}
          >
            {message.role === 'model' && (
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
             {message.content}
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
            placeholder="Describe the incident or ask for the next step..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            autoComplete="off"
            className="flex-1"
          />
          <SubmitButton />
        </form>
      </CardFooter>
    </>
  );
}
