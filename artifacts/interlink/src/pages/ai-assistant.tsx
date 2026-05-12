import React, { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BotMessageSquare, Send, User } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type Message = {
  id: string;
  text: string;
  sender: "user" | "ai";
  time: Date;
};

const initialMessages: Message[] = [
  {
    id: "1",
    text: "Hello Daniel. I'm InterLink, your personal assistant. How can I help you organize your day?",
    sender: "ai",
    time: new Date(),
  }
];

export default function AiAssistant() {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo(0, scrollRef.current.scrollHeight);
    }
  }, [messages, isTyping]);

  const handleSend = () => {
    if (!input.trim()) return;

    const userMsg: Message = { id: Date.now().toString(), text: input, sender: "user", time: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    // Mock AI response
    setTimeout(() => {
      let aiText = "I've noted that for you. Is there anything else you need help with?";
      const lowerInput = userMsg.text.toLowerCase();
      
      if (lowerInput.includes("schedule") || lowerInput.includes("meeting") || lowerInput.includes("calendar")) {
        aiText = "I can help you add that to your calendar. Would you like me to draft an event for you?";
      } else if (lowerInput.includes("remind") || lowerInput.includes("alarm")) {
        aiText = "I've set a reminder. You can view and manage all your active reminders in the Reminders tab.";
      } else if (lowerInput.includes("note") || lowerInput.includes("write")) {
        aiText = "I've saved this as a new note in your notebook. You can access it anytime.";
      } else if (lowerInput.includes("medication") || lowerInput.includes("pill") || lowerInput.includes("health")) {
        aiText = "Don't forget to log your doses in the Medications tracker. Health is our top priority.";
      }

      const aiMsg: Message = { id: (Date.now() + 1).toString(), text: aiText, sender: "ai", time: new Date() };
      setMessages(prev => [...prev, aiMsg]);
      setIsTyping(false);
    }, 1500);
  };

  return (
    <div className="h-[calc(100vh-140px)] md:h-[calc(100vh-80px)] flex flex-col animate-in fade-in duration-500 max-w-4xl mx-auto pb-4">
      <div className="flex flex-col mb-4 shrink-0">
        <h1 className="text-3xl font-heading font-bold text-foreground flex items-center gap-3">
          <BotMessageSquare className="w-8 h-8 text-cyan-500" />
          AI Assistant
        </h1>
        <p className="text-muted-foreground">Ask questions, set reminders, or organize your thoughts.</p>
      </div>

      <Card className="flex-1 flex flex-col bg-card/60 backdrop-blur-sm border-border/50 overflow-hidden shadow-sm">
        <CardContent className="flex-1 flex flex-col p-0 overflow-hidden">
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
            {messages.map((msg) => (
              <div key={msg.id} className={cn("flex gap-4 max-w-[85%]", msg.sender === "user" ? "ml-auto flex-row-reverse" : "")}>
                <div className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-1",
                  msg.sender === "ai" ? "bg-cyan-500/20 text-cyan-600" : "bg-primary/20 text-primary"
                )}>
                  {msg.sender === "ai" ? <BotMessageSquare className="w-4 h-4" /> : <User className="w-4 h-4" />}
                </div>
                <div className={cn(
                  "p-4 rounded-2xl",
                  msg.sender === "user" ? "bg-primary text-primary-foreground rounded-tr-sm" : "bg-muted rounded-tl-sm"
                )}>
                  <p className="leading-relaxed">{msg.text}</p>
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex gap-4 max-w-[85%]">
                <div className="w-8 h-8 rounded-full bg-cyan-500/20 text-cyan-600 flex items-center justify-center shrink-0 mt-1">
                  <BotMessageSquare className="w-4 h-4" />
                </div>
                <div className="p-4 rounded-2xl bg-muted rounded-tl-sm flex gap-1.5 items-center h-[52px]">
                  <span className="w-2 h-2 rounded-full bg-cyan-500 animate-bounce" />
                  <span className="w-2 h-2 rounded-full bg-cyan-500 animate-bounce" style={{ animationDelay: "0.2s" }} />
                  <span className="w-2 h-2 rounded-full bg-cyan-500 animate-bounce" style={{ animationDelay: "0.4s" }} />
                </div>
              </div>
            )}
          </div>
          
          <div className="p-4 border-t border-border/50 bg-background/50">
            <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="relative flex items-center">
              <Input 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type a message..." 
                className="pr-12 py-6 rounded-2xl bg-background border-border/50 shadow-sm"
                data-testid="input-ai-chat"
              />
              <Button 
                type="submit" 
                size="icon" 
                className="absolute right-2 h-8 w-8 rounded-xl bg-cyan-500 hover:bg-cyan-600 text-white"
                disabled={!input.trim() || isTyping}
                data-testid="btn-ai-send"
              >
                <Send className="w-4 h-4" />
              </Button>
            </form>
            <div className="mt-3 flex flex-wrap gap-2">
              <span className="text-xs text-muted-foreground mr-1">Suggestions:</span>
              <button type="button" onClick={() => setInput("Remind me to call Mom tomorrow")} className="text-xs bg-muted hover:bg-muted/80 px-2 py-1 rounded-md transition-colors">Remind me...</button>
              <button type="button" onClick={() => setInput("Add a meeting with John to my calendar")} className="text-xs bg-muted hover:bg-muted/80 px-2 py-1 rounded-md transition-colors">Schedule...</button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
