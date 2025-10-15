import { useState, useRef, useEffect } from "react";
import { MessageCircle, X, Send, Home, Calendar, Calculator, User, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";

interface Message {
  id: string;
  text: string;
  sender: "user" | "bot";
  timestamp: Date;
}

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      text: "Hi! I'm your MiiZA Real Estate Assistant. How can I help you today?",
      sender: "bot",
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const quickActions = [
    { icon: Home, label: "Find a Property", query: "I'm looking for a property" },
    { icon: Calendar, label: "Schedule Viewing", query: "I'd like to schedule a viewing" },
    { icon: Calculator, label: "Mortgage Calculator", query: "Can you help me calculate mortgage?" },
    { icon: User, label: "Talk to Agent", query: "I want to speak with an agent" },
  ];

  const getBotResponse = (userMessage: string): string => {
    const lowerMessage = userMessage.toLowerCase();

    if (lowerMessage.includes("property") || lowerMessage.includes("looking")) {
      return "I'd be happy to help you find a property! What type are you interested in? Residential, Commercial, or Office space? Also, what's your preferred location and budget range?";
    }
    
    if (lowerMessage.includes("viewing") || lowerMessage.includes("schedule")) {
      return "Great! I can help you schedule a property viewing. Please provide:\n\n1. Property you're interested in\n2. Your preferred date and time\n3. Your contact number\n\nOur team will confirm your appointment shortly.";
    }
    
    if (lowerMessage.includes("mortgage") || lowerMessage.includes("calculator")) {
      return "Our mortgage calculator can help you estimate your monthly payments!\n\nTypical factors include:\n• Property price\n• Down payment (usually 20%)\n• Interest rate (currently around 3.5-4.5%)\n• Loan term (15 or 30 years)\n\nWould you like me to connect you with our mortgage advisor for accurate calculations?";
    }
    
    if (lowerMessage.includes("agent") || lowerMessage.includes("speak") || lowerMessage.includes("talk")) {
      return "I'll connect you with one of our expert agents right away! Please provide:\n\n• Your name\n• Contact number\n• Best time to call\n\nOne of our agents will reach out to you within 24 hours. You can also call us directly at +1 (555) 123-4567.";
    }
    
    if (lowerMessage.includes("hours") || lowerMessage.includes("open")) {
      return "Our office hours are:\n\n🕐 Monday - Friday: 9:00 AM - 6:00 PM\n🕐 Saturday: 10:00 AM - 4:00 PM\n🕐 Sunday: Closed\n\nFor urgent inquiries, you can always reach us via email at info@miizarealtors.com";
    }
    
    if (lowerMessage.includes("document") || lowerMessage.includes("requirements")) {
      return "For property transactions, you'll typically need:\n\n📄 Valid ID (Driver's License/Passport)\n📄 Proof of income\n📄 Bank statements (last 3 months)\n📄 Employment verification\n📄 Credit report\n\nWould you like me to send you a detailed checklist?";
    }
    
    if (lowerMessage.includes("price") || lowerMessage.includes("cost") || lowerMessage.includes("budget")) {
      return "Our properties range from:\n\n🏢 Residential: $250K - $2M\n🏢 Commercial: $500K - $5M\n🏢 Rentals: $1,500 - $8,000/month\n\nWhat's your budget range? I can show you relevant properties!";
    }
    
    if (lowerMessage.includes("location") || lowerMessage.includes("area") || lowerMessage.includes("neighborhood")) {
      return "We have properties in premium locations including:\n\n📍 Downtown City Center\n📍 Suburban Areas\n📍 Business Districts\n📍 Waterfront Properties\n📍 Green Valley Estates\n\nWhich area interests you most?";
    }

    if (lowerMessage.includes("hello") || lowerMessage.includes("hi") || lowerMessage.includes("hey")) {
      return "Hello! Welcome to MiiZA Realtors. I'm here to help you find your perfect property. What can I assist you with today?";
    }

    if (lowerMessage.includes("thank")) {
      return "You're welcome! Is there anything else I can help you with today?";
    }

    return "I'm here to help! I can assist you with:\n\n✓ Finding properties\n✓ Scheduling viewings\n✓ Mortgage information\n✓ Connecting with agents\n✓ General inquiries\n\nWhat would you like to know?";
  };

  const handleSend = () => {
    if (!inputValue.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputValue,
      sender: "user",
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setIsTyping(true);

    setTimeout(() => {
      const botResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: getBotResponse(inputValue),
        sender: "bot",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botResponse]);
      setIsTyping(false);
    }, 1000);
  };

  const handleQuickAction = (query: string) => {
    setInputValue(query);
    handleSend();
  };

  return (
    <>
      {!isOpen && (
        <Button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 h-16 w-16 rounded-full shadow-glow bg-accent hover:bg-accent/90 text-accent-foreground z-50 group"
          size="icon"
        >
          <MessageCircle className="h-7 w-7 group-hover:scale-110 transition-transform" />
          <span className="absolute -top-1 -right-1 h-5 w-5 bg-destructive rounded-full flex items-center justify-center text-xs animate-pulse">
            1
          </span>
        </Button>
      )}

      {isOpen && (
        <Card className="fixed bottom-6 right-6 w-96 h-[600px] shadow-glow z-50 flex flex-col overflow-hidden">
          <div className="bg-primary text-primary-foreground p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-accent flex items-center justify-center">
                <MessageCircle className="h-5 w-5 text-accent-foreground" />
              </div>
              <div>
                <h3 className="font-bold">MiiZA Assistant</h3>
                <p className="text-xs opacity-90 flex items-center gap-1">
                  <span className="h-2 w-2 bg-green-400 rounded-full"></span>
                  Online
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsOpen(false)}
              className="text-primary-foreground hover:bg-primary-foreground/20"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          <ScrollArea className="flex-1 p-4" ref={scrollRef}>
            <div className="space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${
                    message.sender === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[80%] p-3 rounded-2xl ${
                      message.sender === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary text-secondary-foreground"
                    }`}
                  >
                    <p className="text-sm whitespace-pre-line">{message.text}</p>
                    <p className="text-xs opacity-70 mt-1">
                      {message.timestamp.toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </div>
              ))}

              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-secondary text-secondary-foreground p-3 rounded-2xl">
                    <div className="flex gap-1">
                      <span className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"></span>
                      <span className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce delay-100"></span>
                      <span className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce delay-200"></span>
                    </div>
                  </div>
                </div>
              )}

              {messages.length === 1 && (
                <div className="grid grid-cols-2 gap-2 mt-4">
                  {quickActions.map((action, index) => (
                    <Button
                      key={index}
                      variant="outline"
                      size="sm"
                      className="h-auto py-3 flex flex-col items-center gap-2"
                      onClick={() => handleQuickAction(action.query)}
                    >
                      <action.icon className="h-5 w-5" />
                      <span className="text-xs">{action.label}</span>
                    </Button>
                  ))}
                </div>
              )}
            </div>
          </ScrollArea>

          <div className="p-4 border-t">
            <div className="flex gap-2">
              <Input
                placeholder="Type your message..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleSend()}
                className="flex-1"
              />
              <Button
                onClick={handleSend}
                size="icon"
                className="bg-accent text-accent-foreground hover:bg-accent/90"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </Card>
      )}
    </>
  );
};

export default Chatbot;
