import { useState, useRef, useEffect } from "react";
import { 
  MessageCircle, X, Send, Home, Calendar, Calculator, User, Upload,
  MapPin, Bed, Bath, Ruler, Clock, CheckCircle2, DollarSign
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";

// Types
interface Message {
  id: string;
  text: string;
  sender: "user" | "bot";
  timestamp: Date;
  quickReplies?: string[];
  propertyCards?: Property[];
  showBudgetSelector?: boolean;
  showLocationChips?: boolean;
  showTimeSlots?: boolean;
  showBedroomSelector?: boolean;
}

interface Property {
  id: string;
  title: string;
  price: string;
  beds: number;
  baths: number;
  sqft: number;
  location: string;
  type: string;
}

interface UserPreferences {
  name?: string;
  propertyType?: string;
  budgetRange?: string;
  location?: string;
  bedrooms?: number;
  purpose?: 'buy' | 'rent';
}

// Mock Properties Database
const ALL_PROPERTIES: Property[] = [
  {
    id: '1',
    title: 'Modern Apartment in Westlands',
    price: 'KSh 25M',
    beds: 3,
    baths: 2,
    sqft: 1800,
    location: 'Westlands',
    type: 'Apartment'
  },
  {
    id: '2',
    title: 'Luxury Villa in Karen',
    price: 'KSh 85M',
    beds: 5,
    baths: 4,
    sqft: 4200,
    location: 'Karen',
    type: 'Villa'
  },
  {
    id: '3',
    title: 'Cozy 2BR Apartment',
    price: 'KSh 15M',
    beds: 2,
    baths: 2,
    sqft: 1200,
    location: 'Kilimani',
    type: 'Apartment'
  },
  {
    id: '4',
    title: 'Executive Office Space',
    price: 'KSh 45M',
    beds: 0,
    baths: 3,
    sqft: 3000,
    location: 'Upperhill',
    type: 'Commercial'
  },
  {
    id: '5',
    title: 'Family Home in Lavington',
    price: 'KSh 55M',
    beds: 4,
    baths: 3,
    sqft: 2800,
    location: 'Lavington',
    type: 'House'
  },
  {
    id: '6',
    title: 'Studio Apartment',
    price: 'KSh 8M',
    beds: 1,
    baths: 1,
    sqft: 650,
    location: 'Kileleshwa',
    type: 'Apartment'
  }
];

const LOCATIONS = ['Westlands', 'Karen', 'Kilimani', 'Lavington', 'Runda', 'Kileleshwa', 'Upperhill', 'Parklands'];
const BUDGET_RANGES = ['Under KSh 10M', 'KSh 10-25M', 'KSh 25-50M', 'KSh 50M+'];
const TIME_SLOTS = ['9:00 AM', '11:00 AM', '2:00 PM', '4:00 PM'];
const BEDROOM_OPTIONS = ['Studio', '1 Bedroom', '2 Bedrooms', '3 Bedrooms', '4+ Bedrooms'];

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [preferences, setPreferences] = useState<UserPreferences>({});
  const [context, setContext] = useState('initial');
  const [selectedProperty, setSelectedProperty] = useState<string | null>(null);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  // Initialize chat
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      addBotMessage(
        "Hi! 👋 I'm your MiiZA Real Estate Assistant. I'm here to help you find your dream property!",
        { quickReplies: ['🏠 Find Property', '📅 Schedule Viewing', '💰 Mortgage Info', '👤 Talk to Agent'] }
      );
    }
  }, [isOpen]);

  // Helper function to generate unique ID
  const generateId = () => Date.now().toString() + Math.random().toString(36).substr(2, 9);

  // Add bot message with typing delay
  const addBotMessage = (text: string, options: Partial<Message> = {}) => {
    setIsTyping(true);
    setTimeout(() => {
      const botMessage: Message = {
        id: generateId(),
        text,
        sender: "bot",
        timestamp: new Date(),
        ...options
      };
      setMessages(prev => [...prev, botMessage]);
      setIsTyping(false);
    }, 1000);
  };

  // Add user message immediately
  const addUserMessage = (text: string) => {
    const userMessage: Message = {
      id: generateId(),
      text,
      sender: "user",
      timestamp: new Date()
    };
    setMessages(prev => [...prev, userMessage]);
  };

  // Filter properties based on preferences
  const getFilteredProperties = (): Property[] => {
    let filtered = ALL_PROPERTIES;

    if (preferences.location) {
      filtered = filtered.filter(p => 
        p.location.toLowerCase().includes(preferences.location!.toLowerCase())
      );
    }

    if (preferences.propertyType) {
      filtered = filtered.filter(p => 
        p.type.toLowerCase() === preferences.propertyType!.toLowerCase()
      );
    }

    if (preferences.bedrooms && preferences.bedrooms > 0) {
      filtered = filtered.filter(p => p.beds === preferences.bedrooms);
    }

    return filtered.length > 0 ? filtered : ALL_PROPERTIES.slice(0, 3);
  };

  // Main message processor
  const processMessage = (userMessage: string) => {
    const lower = userMessage.toLowerCase();

    // Property Search Flow
    if (lower.includes('find') || lower.includes('property') || lower.includes('🏠') || lower.includes('search')) {
      if (!preferences.purpose) {
        setContext('buying_or_renting');
        addBotMessage(
          "Great! Let's find you the perfect property. Are you looking to buy or rent?",
          { quickReplies: ['💰 Buy', '🏠 Rent'] }
        );
      } else if (!preferences.propertyType) {
        setContext('property_type');
        addBotMessage(
          "What type of property are you interested in?",
          { quickReplies: ['🏢 Apartment', '🏡 House', '🏰 Villa', '🏢 Commercial', '🏪 Office'] }
        );
      } else if (!preferences.bedrooms && preferences.propertyType !== 'Commercial' && preferences.propertyType !== 'Office') {
        setContext('bedrooms');
        addBotMessage(
          "How many bedrooms do you need?",
          { showBedroomSelector: true }
        );
      } else if (!preferences.location) {
        setContext('location');
        addBotMessage(
          "Which area would you prefer?",
          { showLocationChips: true }
        );
      } else if (!preferences.budgetRange) {
        setContext('budget');
        addBotMessage(
          "What's your budget range?",
          { showBudgetSelector: true }
        );
      } else {
        const results = getFilteredProperties();
        setContext('showing_properties');
        addBotMessage(
          `Perfect! I found ${results.length} properties matching your criteria:`,
          { propertyCards: results }
        );
        setTimeout(() => {
          addBotMessage(
            "Would you like to schedule a viewing for any of these properties?",
            { quickReplies: ['Yes, book viewing', 'Show more options', 'Refine search', 'Talk to agent'] }
          );
        }, 2000);
      }
      return;
    }

    // Handle Buy/Rent selection
    if ((lower.includes('buy') || lower.includes('💰')) && context === 'buying_or_renting') {
      setPreferences(prev => ({ ...prev, purpose: 'buy' }));
      setContext('property_type');
      addBotMessage(
        "Excellent choice! What type of property would you like to buy?",
        { quickReplies: ['🏢 Apartment', '🏡 House', '🏰 Villa', '🏢 Commercial', '🏪 Office'] }
      );
      return;
    }

    if ((lower.includes('rent') || lower.includes('🏠')) && context === 'buying_or_renting') {
      setPreferences(prev => ({ ...prev, purpose: 'rent' }));
      setContext('property_type');
      addBotMessage(
        "Great! What type of property would you like to rent?",
        { quickReplies: ['🏢 Apartment', '🏡 House', '🏰 Villa'] }
      );
      return;
    }

    // Handle Property Type
    if (context === 'property_type') {
      const type = userMessage.replace(/[🏢🏡🏰🏪]/g, '').trim();
      setPreferences(prev => ({ ...prev, propertyType: type }));
      
      if (type.toLowerCase() === 'commercial' || type.toLowerCase() === 'office') {
        setContext('location');
        addBotMessage(
          "Perfect! Which location interests you?",
          { showLocationChips: true }
        );
      } else {
        setContext('bedrooms');
        addBotMessage(
          "How many bedrooms do you need?",
          { showBedroomSelector: true }
        );
      }
      return;
    }

    // Handle Bedrooms
    if (context === 'bedrooms') {
      let bedroomCount = 0;
      if (lower.includes('studio')) bedroomCount = 0;
      else if (lower.includes('1')) bedroomCount = 1;
      else if (lower.includes('2')) bedroomCount = 2;
      else if (lower.includes('3')) bedroomCount = 3;
      else if (lower.includes('4')) bedroomCount = 4;

      setPreferences(prev => ({ ...prev, bedrooms: bedroomCount }));
      setContext('location');
      addBotMessage(
        "Great choice! Which location would you prefer?",
        { showLocationChips: true }
      );
      return;
    }

    // Handle Location
    if (context === 'location') {
      setPreferences(prev => ({ ...prev, location: userMessage.replace('📍', '').trim() }));
      setContext('budget');
      addBotMessage(
        "Perfect! What's your budget range?",
        { showBudgetSelector: true }
      );
      return;
    }

    // Handle Budget
    if (context === 'budget') {
      setPreferences(prev => ({ ...prev, budgetRange: userMessage.replace('💰', '').trim() }));
      const results = getFilteredProperties();
      setContext('showing_properties');
      addBotMessage(
        `Excellent! I found ${results.length} properties matching your criteria in ${preferences.location}:`,
        { propertyCards: results }
      );
      setTimeout(() => {
        addBotMessage(
          "Would you like to schedule viewings?",
          { quickReplies: ['📅 Yes, book viewing', '🔍 Show more options', '🔄 Refine search', '👤 Talk to agent'] }
        );
      }, 2000);
      return;
    }

    // Schedule Viewing Flow
    if (lower.includes('viewing') || lower.includes('schedule') || lower.includes('📅') || lower.includes('book')) {
      if (!preferences.name) {
        setContext('get_name');
        addBotMessage("I'd be happy to schedule a viewing! First, may I have your name?");
      } else {
        setContext('select_time');
        addBotMessage(
          `Great ${preferences.name}! When would you like to visit?`,
          { showTimeSlots: true }
        );
      }
      return;
    }

    // Handle Name Collection
    if (context === 'get_name') {
      setPreferences(prev => ({ ...prev, name: userMessage }));
      setContext('select_time');
      addBotMessage(
        `Nice to meet you, ${userMessage}! 😊 When would you like to schedule your viewing?`,
        { showTimeSlots: true }
      );
      return;
    }

    // Handle Time Selection
    if (context === 'select_time' && TIME_SLOTS.some(slot => lower.includes(slot.toLowerCase()))) {
      setContext('viewing_confirmed');
      const refNumber = 'VW' + Math.random().toString(36).substr(2, 6).toUpperCase();
      addBotMessage(
        `✅ Perfect! Your viewing is confirmed!\n\n📋 Reference: ${refNumber}\n👤 Name: ${preferences.name}\n🕐 Time: ${userMessage}\n📍 Location: ${preferences.location || 'Multiple properties'}\n\nWe'll send you a confirmation SMS shortly. Our agent will call you 30 minutes before the appointment.\n\nIs there anything else I can help you with?`,
        { quickReplies: ['📅 Schedule another', '🏠 Find more properties', '👤 Talk to agent', '✅ All done'] }
      );
      return;
    }

    // Mortgage Calculator
    if (lower.includes('mortgage') || lower.includes('calculator') || lower.includes('💰') || lower.includes('loan')) {
      addBotMessage(
        "I can help you estimate your mortgage! 🏦\n\nOur calculator considers:\n• Property price\n• Down payment (typically 20%)\n• Interest rate (currently 3.5-4.5%)\n• Loan term (15-30 years)\n\n💡 Example:\nKSh 25M property with 20% down (KSh 5M)\n@ 4% over 30 years = ~KSh 95,000/month\n\nWould you like personalized calculations?",
        { quickReplies: ['Yes, connect me', 'Calculate specific amount', 'Show me properties', 'Back to menu'] }
      );
      return;
    }

    // Talk to Agent
    if (lower.includes('agent') || lower.includes('talk') || lower.includes('speak') || lower.includes('👤') || lower.includes('call')) {
      addBotMessage(
        "I'll connect you with our expert real estate agent! 👨‍💼\n\nYou can:\n📞 Call us: +254 700 123 456\n📧 Email: info@miizarealtors.com\n💬 WhatsApp: +254 700 123 456\n\nOr share your phone number and preferred time, and we'll call you!",
        { quickReplies: ['📞 Call me now', '📅 Schedule callback', '💬 WhatsApp me', '↩️ Back'] }
      );
      return;
    }

    // Refine Search
    if (lower.includes('refine') || lower.includes('different') || lower.includes('change')) {
      setPreferences({});
      setContext('initial');
      addBotMessage(
        "No problem! Let's start fresh. What are you looking for?",
        { quickReplies: ['🏠 Find Property', '📅 Schedule Viewing', '💰 Mortgage Info', '👤 Talk to Agent'] }
      );
      return;
    }

    // Show more properties
    if (lower.includes('more') || lower.includes('other') || lower.includes('different properties')) {
      const moreProperties = ALL_PROPERTIES.slice(0, 3);
      addBotMessage(
        "Here are more properties you might like:",
        { propertyCards: moreProperties }
      );
      return;
    }

    // Greetings
    if (lower.includes('hello') || lower.includes('hi') || lower.includes('hey') || lower === 'yo') {
      addBotMessage(
        `Hello${preferences.name ? ' ' + preferences.name : ''}! 👋 How can I assist you today?`,
        { quickReplies: ['🏠 Find Property', '📅 Schedule Viewing', '💰 Mortgage Info', '👤 Talk to Agent'] }
      );
      return;
    }

    // Thank you
    if (lower.includes('thank') || lower.includes('thanks')) {
      addBotMessage(
        "You're very welcome! 😊 Is there anything else I can help you with?",
        { quickReplies: ['Find more properties', 'Schedule viewing', 'Talk to agent', 'All done ✅'] }
      );
      return;
    }

    // Done/Goodbye
    if (lower.includes('done') || lower.includes('bye') || lower.includes('goodbye') || lower.includes('all set')) {
      addBotMessage(
        "Thank you for choosing MiiZA Realtors! 🏡✨\n\nFeel free to reach out anytime. Have a wonderful day!",
        { quickReplies: ['Start new search'] }
      );
      return;
    }

    // Default fallback
    addBotMessage(
      "I can help you with:\n\n✓ Finding properties\n✓ Scheduling viewings\n✓ Mortgage information\n✓ Connecting with agents\n\nWhat would you like to do?",
      { quickReplies: ['🏠 Find Property', '📅 Schedule Viewing', '💰 Mortgage Info', '👤 Talk to Agent'] }
    );
  };

  // Handle send message
  const handleSend = () => {
    if (!inputValue.trim()) return;
    addUserMessage(inputValue);
    processMessage(inputValue);
    setInputValue("");
  };

  // Handle quick reply
  const handleQuickReply = (reply: string) => {
    addUserMessage(reply);
    processMessage(reply);
  };

  // Handle file upload
  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const files = Array.from(e.target.files);
      setUploadedFiles(prev => [...prev, ...files]);
      addBotMessage(
        `✅ Received ${files.length} file(s)!\n\n${files.map(f => `📄 ${f.name}`).join('\n')}\n\nThank you! Our team will review these documents and get back to you within 24 hours.`,
        { quickReplies: ['Upload more', 'Talk to agent', 'Back to menu'] }
      );
    }
  };

  return (
    <>
      {!isOpen && (
        <Button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 h-16 w-16 rounded-full shadow-lg bg-blue-600 hover:bg-blue-700 text-white z-50 transition-transform hover:scale-110"
          size="icon"
        >
          <MessageCircle className="h-7 w-7" />
        </Button>
      )}

      {isOpen && (
        <Card className="fixed bottom-6 right-6 w-96 h-[600px] shadow-2xl z-50 flex flex-col">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-4 flex items-center justify-between rounded-t-lg">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-white/20 flex items-center justify-center backdrop-blur">
                <Home className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-bold">MiiZA Assistant</h3>
                <p className="text-xs flex items-center gap-1 opacity-90">
                  <span className="h-2 w-2 bg-green-400 rounded-full animate-pulse"></span>
                  Online - Ready to help
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsOpen(false)}
              className="text-white hover:bg-white/20"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Messages */}
          <ScrollArea className="flex-1 p-4 bg-gray-50" ref={scrollRef}>
            <div className="space-y-4">
              {messages.map((message) => (
                <div key={message.id}>
                  <div
                    className={`flex ${
                      message.sender === "user" ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      className={`max-w-[85%] p-3 rounded-2xl ${
                        message.sender === "user"
                          ? "bg-blue-600 text-white rounded-br-sm"
                          : "bg-white text-gray-800 shadow rounded-bl-sm"
                      }`}
                    >
                      <p className="text-sm whitespace-pre-line">{message.text}</p>
                      <p className={`text-xs mt-1 ${message.sender === "user" ? "text-blue-100" : "text-gray-500"}`}>
                        {message.timestamp.toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  </div>

                  {/* Quick Replies */}
                  {message.quickReplies && (
                    <div className="flex flex-wrap gap-2 mt-2 ml-2">
                      {message.quickReplies.map((reply, idx) => (
                        <Button
                          key={idx}
                          variant="outline"
                          size="sm"
                          onClick={() => handleQuickReply(reply)}
                          className="text-xs bg-white hover:bg-blue-50 border-blue-200"
                        >
                          {reply}
                        </Button>
                      ))}
                    </div>
                  )}

                  {/* Property Cards */}
                  {message.propertyCards && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 mt-3">
                      {message.propertyCards.map((prop) => (
                        <Card key={prop.id} className="group overflow-hidden shadow-md hover:shadow-lg transition-all duration-300 cursor-pointer transform hover:-translate-y-1 rounded-lg">
                          <div className="relative overflow-hidden h-24 sm:h-28">
                            <div className="w-full h-full bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center">
                              <Home className="h-6 w-6 text-blue-600" />
                            </div>
                          </div>
                          
                          <div className="p-2">
                            <div className="mb-2">
                              <h4 className="text-xs font-semibold text-gray-900 mb-1 line-clamp-1 group-hover:text-blue-600 transition-colors">
                                {prop.title}
                              </h4>
                              <p className="text-xs text-gray-500 mb-1 capitalize">
                                {prop.type}
                              </p>
                              <p className="text-xs text-gray-600 flex items-center">
                                <MapPin className="h-2 w-2 mr-1 flex-shrink-0" />
                                {prop.location}
                              </p>
                            </div>
                            
                            <div className="flex items-center gap-2 text-xs text-gray-600 mb-2">
                              {prop.beds > 0 && (
                                <span className="flex items-center">
                                  <Bed className="h-2 w-2 mr-1" />
                                  {prop.beds} beds
                                </span>
                              )}
                              <span className="flex items-center">
                                <Ruler className="h-2 w-2 mr-1" />
                                {prop.sqft} sqft
                              </span>
                            </div>
                            
                            <div className="flex items-center justify-between pt-1 border-t border-gray-100">
                              <span className="text-xs font-bold text-blue-600">{prop.price}</span>
                            </div>
                          </div>
                        </Card>
                      ))}
                    </div>
                  )}

                  {/* Location Chips */}
                  {message.showLocationChips && (
                    <div className="flex flex-wrap gap-2 mt-2 ml-2">
                      {LOCATIONS.map((loc) => (
                        <Button
                          key={loc}
                          variant="outline"
                          size="sm"
                          onClick={() => handleQuickReply(loc)}
                          className="text-xs bg-white hover:bg-blue-50"
                        >
                          📍 {loc}
                        </Button>
                      ))}
                    </div>
                  )}

                  {/* Budget Selector */}
                  {message.showBudgetSelector && (
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      {BUDGET_RANGES.map((budget) => (
                        <Button
                          key={budget}
                          variant="outline"
                          size="sm"
                          onClick={() => handleQuickReply(budget)}
                          className="text-xs h-auto py-2 bg-white hover:bg-blue-50"
                        >
                          💰 {budget}
                        </Button>
                      ))}
                    </div>
                  )}

                  {/* Bedroom Selector */}
                  {message.showBedroomSelector && (
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      {BEDROOM_OPTIONS.map((option) => (
                        <Button
                          key={option}
                          variant="outline"
                          size="sm"
                          onClick={() => handleQuickReply(option)}
                          className="text-xs h-auto py-2 bg-white hover:bg-blue-50"
                        >
                          🛏️ {option}
                        </Button>
                      ))}
                    </div>
                  )}

                  {/* Time Slots */}
                  {message.showTimeSlots && (
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      {TIME_SLOTS.map((time) => (
                        <Button
                          key={time}
                          variant="outline"
                          size="sm"
                          onClick={() => handleQuickReply(time)}
                          className="text-xs flex items-center gap-1 bg-white hover:bg-blue-50"
                        >
                          <Clock className="h-3 w-3" /> {time}
                        </Button>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-white p-3 rounded-2xl shadow-sm rounded-bl-sm">
                    <div className="flex gap-1">
                      <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
                      <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></span>
                      <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          {/* Input */}
          <div className="p-4 border-t bg-white rounded-b-lg">
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={handleUploadClick}
                className="shrink-0"
              >
                <Upload className="h-4 w-4" />
              </Button>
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
                disabled={!inputValue.trim()}
                className="bg-blue-600 hover:bg-blue-700 shrink-0"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
            <input
              type="file"
              ref={fileInputRef}
              className="hidden"
              onChange={handleFileUpload}
              multiple
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
            />
          </div>
        </Card>
      )}
    </>
  );
};

export default Chatbot;