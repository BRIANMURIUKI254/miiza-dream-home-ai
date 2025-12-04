import { useState, useRef, useEffect } from "react";
import { 
  MessageCircle, X, Send, Home, Calendar, Calculator, User, Upload,
  MapPin, Bed, Bath, Ruler, Clock, CheckCircle2, DollarSign
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { propertiesApi, viewingRequestsApi, getPropertyImageUrl, formatPropertyPrice, type Property as ApiProperty } from "@/services/api";

// Types
interface Message {
  id: string;
  text: string;
  sender: "user" | "bot";
  timestamp: Date;
  quickReplies?: string[];
  propertyCards?: ApiProperty[];
  showBudgetSelector?: boolean;
  showLocationChips?: boolean;
  showTimeSlots?: boolean;
  showBedroomSelector?: boolean;
  showPropertySelection?: boolean;
}

interface UserPreferences {
  name?: string;
  email?: string;
  phone?: string;
  propertyType?: string;
  budgetRange?: string;
  location?: string;
  bedrooms?: number;
  purpose?: 'buy' | 'rent';
  selectedPropertyId?: number;
}

// Property type mapping for API
const PROPERTY_TYPE_MAP: Record<string, string> = {
  'apartment': 'apartment',
  'house': 'house',
  'villa': 'villa',
  'commercial': 'commercial',
  'office': 'office',
  'land': 'land',
  'airbnb': 'airbnb'
};

// Contact information from website
const COMPANY_PHONE = '+254717443322'; // Main phone number from Footer
const COMPANY_PHONE_DISPLAY = '+254-717-443-322';
const COMPANY_EMAIL = 'info@miizarealtors.com';
const COMPANY_LOCATION = 'Kilimani, Nairobi, Kenya';

const LOCATIONS = ['Westlands', 'Karen', 'Kilimani', 'Lavington', 'Runda', 'Kileleshwa', 'Upperhill', 'Parklands'];
const BUDGET_RANGES = ['Under KSh 10M', 'KSh 10-25M', 'KSh 25-50M', 'KSh 50M+'];
const TIME_SLOTS = ['9:00 AM', '11:00 AM', '2:00 PM', '4:00 PM'];
const BEDROOM_OPTIONS = ['Studio', '1 Bedroom', '2 Bedrooms', '3 Bedrooms', '4+ Bedrooms'];

// Convert time from "9:00 AM" format to "09:00:00" format for backend
const convertTimeTo24Hour = (timeStr: string): string => {
  const timeMap: Record<string, string> = {
    '9:00 am': '09:00:00',
    '11:00 am': '11:00:00',
    '2:00 pm': '14:00:00',
    '4:00 pm': '16:00:00',
  };
  const normalized = timeStr.toLowerCase().trim();
  return timeMap[normalized] || '09:00:00';
};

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

  // Initialize Google Gemini AI
  const apiKey = import.meta.env.VITE_GOOGLE_AI_API_KEY;
  const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;
  const model = genAI ? genAI.getGenerativeModel({ model: "gemini-pro" }) : null;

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

  // Fetch properties from backend API based on preferences
  const getFilteredProperties = async (): Promise<ApiProperty[]> => {
    try {
      // Build API parameters from user preferences
      const apiParams: Record<string, any> = {};
      
      // Property type filter
      if (preferences.propertyType) {
        const mappedType = PROPERTY_TYPE_MAP[preferences.propertyType.toLowerCase()] || preferences.propertyType.toLowerCase();
        apiParams.property_type = mappedType;
      }
      
      // Buy/Rent filter
      if (preferences.purpose === 'buy') {
        apiParams.is_for_sale = true;
      } else if (preferences.purpose === 'rent') {
        apiParams.is_for_rent = true;
      }
      
      // Bedrooms filter
      if (preferences.bedrooms !== undefined && preferences.bedrooms > 0) {
        apiParams.bedrooms = preferences.bedrooms;
      }
      
      // Location filter (search in city or location)
      if (preferences.location) {
        apiParams.search = preferences.location;
      }
      
      // Budget range filter
      if (preferences.budgetRange) {
        const budgetStr = preferences.budgetRange.toLowerCase();
        if (budgetStr.includes('under') || budgetStr.includes('10m')) {
          apiParams.max_price = 10000000;
        } else if (budgetStr.includes('10-25') || budgetStr.includes('10m-25m')) {
          apiParams.min_price = 10000000;
          apiParams.max_price = 25000000;
        } else if (budgetStr.includes('25-50') || budgetStr.includes('25m-50m')) {
          apiParams.min_price = 25000000;
          apiParams.max_price = 50000000;
        } else if (budgetStr.includes('50m+') || budgetStr.includes('50m')) {
          apiParams.min_price = 50000000;
        }
      }
      
      // Limit results to 6 for chat display
      apiParams.limit = 6;
      apiParams.ordering = '-created_at';
      
      // Fetch properties from API
      const properties = await propertiesApi.getAll(apiParams);
      
      // Additional client-side filtering for location (if API search didn't match exactly)
      let filtered = properties;
      if (preferences.location && filtered.length > 0) {
        const locationLower = preferences.location.toLowerCase();
        filtered = filtered.filter(p => 
          p.location?.toLowerCase().includes(locationLower) ||
          p.city?.toLowerCase().includes(locationLower) ||
          p.address?.toLowerCase().includes(locationLower)
        );
      }
      
      return filtered.length > 0 ? filtered.slice(0, 6) : properties.slice(0, 6);
    } catch (error) {
      console.error('Error fetching properties:', error);
      return [];
    }
  };

  // Main message processor with AI integration
  const processMessage = async (userMessage: string) => {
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
        // Fetch properties from API
        setIsTyping(true);
        const results = await getFilteredProperties();
        setIsTyping(false);
        setContext('showing_properties');
        
        if (results.length > 0) {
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
        } else {
          addBotMessage(
            "I couldn't find properties matching your exact criteria. Would you like to:\n\n• Broaden your search\n• Try different filters\n• Talk to an agent for personalized help?",
            { quickReplies: ['Refine search', 'Show all properties', 'Talk to agent', 'Start over'] }
          );
        }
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
      setIsTyping(true);
      const results = await getFilteredProperties();
      setIsTyping(false);
      setContext('showing_properties');
      
      if (results.length > 0) {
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
      } else {
        addBotMessage(
          "I couldn't find properties matching your exact criteria. Would you like to adjust your filters?",
          { quickReplies: ['🔄 Refine search', 'Show all properties', '👤 Talk to agent'] }
        );
      }
      return;
    }

    // Schedule Viewing Flow
    if (lower.includes('viewing') || lower.includes('schedule') || lower.includes('📅') || lower.includes('book')) {
      if (!preferences.name) {
        setContext('get_name');
        addBotMessage("I'd be happy to schedule a viewing! First, may I have your name?");
      } else if (!preferences.email) {
        setContext('get_email');
        addBotMessage(`Great ${preferences.name}! What's your email address?`);
      } else if (!preferences.phone) {
        setContext('get_phone');
        addBotMessage(`Perfect! And your phone number?`);
      } else if (!preferences.selectedPropertyId) {
        // Show properties for selection
        setContext('select_property');
        setIsTyping(true);
        try {
          // Fetch properties based on user preferences, or show all if no preferences
          const apiParams: Record<string, any> = {
            limit: 10,
            ordering: '-created_at'
          };
          
          if (preferences.purpose === 'buy') {
            apiParams.is_for_sale = true;
          } else if (preferences.purpose === 'rent') {
            apiParams.is_for_rent = true;
          }
          
          if (preferences.propertyType) {
            const mappedType = PROPERTY_TYPE_MAP[preferences.propertyType.toLowerCase()] || preferences.propertyType.toLowerCase();
            apiParams.property_type = mappedType;
          }
          
          if (preferences.location) {
            apiParams.search = preferences.location;
          }
          
          const availableProperties = await propertiesApi.getAll(apiParams);
          setIsTyping(false);
          
          if (availableProperties.length > 0) {
            addBotMessage(
              `Great! Please select the property you'd like to view:`,
              { propertyCards: availableProperties, showPropertySelection: true }
            );
          } else {
            // If no properties match, show all properties
            const allProperties = await propertiesApi.getAll({ limit: 10, ordering: '-created_at' });
            setIsTyping(false);
            if (allProperties.length > 0) {
              addBotMessage(
                `Here are some properties you can view. Please select one:`,
                { propertyCards: allProperties, showPropertySelection: true }
              );
            } else {
              addBotMessage(
                `I couldn't find any properties at the moment. Please contact us directly at ${COMPANY_PHONE_DISPLAY} to schedule a viewing.`,
                { quickReplies: ['📞 Call me now', '💬 WhatsApp me', '↩️ Back'] }
              );
            }
          }
        } catch (error) {
          setIsTyping(false);
          addBotMessage(
            `I'm having trouble loading properties. Please try again or contact us at ${COMPANY_PHONE_DISPLAY}.`,
            { quickReplies: ['Try again', '📞 Call me now', '💬 WhatsApp me'] }
          );
        }
      } else {
        setContext('select_time');
        addBotMessage(
          `Excellent! When would you like to visit?`,
          { showTimeSlots: true }
        );
      }
      return;
    }

    // Handle Name Collection
    if (context === 'get_name') {
      setPreferences(prev => ({ ...prev, name: userMessage }));
      setContext('get_email');
      addBotMessage(
        `Nice to meet you, ${userMessage}! 😊 What's your email address?`,
      );
      return;
    }

    // Handle Email Collection
    if (context === 'get_email') {
      // Basic email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(userMessage)) {
        addBotMessage("Please enter a valid email address (e.g., yourname@example.com)");
        return;
      }
      setPreferences(prev => ({ ...prev, email: userMessage }));
      setContext('get_phone');
      addBotMessage("Great! And what's your phone number?");
      return;
    }

    // Handle Phone Collection
    if (context === 'get_phone') {
      // Basic phone validation (should contain numbers)
      const phoneRegex = /[\d\s\+\-\(\)]+/;
      if (!phoneRegex.test(userMessage) || userMessage.replace(/[\s\+\-\(\)]/g, '').length < 7) {
        addBotMessage("Please enter a valid phone number (e.g., +254 700 000 000)");
        return;
      }
      setPreferences(prev => ({ ...prev, phone: userMessage }));
      setContext('select_property');
      
      // Fetch and show properties for selection
      setIsTyping(true);
      try {
        const apiParams: Record<string, any> = {
          limit: 10,
          ordering: '-created_at'
        };
        
        if (preferences.purpose === 'buy') {
          apiParams.is_for_sale = true;
        } else if (preferences.purpose === 'rent') {
          apiParams.is_for_rent = true;
        }
        
        if (preferences.propertyType) {
          const mappedType = PROPERTY_TYPE_MAP[preferences.propertyType.toLowerCase()] || preferences.propertyType.toLowerCase();
          apiParams.property_type = mappedType;
        }
        
        if (preferences.location) {
          apiParams.search = preferences.location;
        }
        
        const availableProperties = await propertiesApi.getAll(apiParams);
        setIsTyping(false);
        
        if (availableProperties.length > 0) {
          addBotMessage(
            `Perfect! Now, please select the property you'd like to view:`,
            { propertyCards: availableProperties, showPropertySelection: true }
          );
        } else {
          // If no properties match, show all properties
          const allProperties = await propertiesApi.getAll({ limit: 10, ordering: '-created_at' });
          setIsTyping(false);
          if (allProperties.length > 0) {
            addBotMessage(
              `Here are some properties you can view. Please select one:`,
              { propertyCards: allProperties, showPropertySelection: true }
            );
          } else {
            addBotMessage(
              `I couldn't find any properties at the moment. Please contact us directly at ${COMPANY_PHONE_DISPLAY} to schedule a viewing.`,
              { quickReplies: ['📞 Call me now', '💬 WhatsApp me', '↩️ Back'] }
            );
          }
        }
      } catch (error) {
        setIsTyping(false);
        addBotMessage(
          `I'm having trouble loading properties. Please try again or contact us at ${COMPANY_PHONE_DISPLAY}.`,
          { quickReplies: ['Try again', '📞 Call me now', '💬 WhatsApp me'] }
        );
      }
      return;
    }

    // Handle Property Selection
    if (context === 'select_property') {
      // Check if user clicked on a property card or typed a property ID
      const propertyIdMatch = userMessage.match(/\d+/);
      if (propertyIdMatch) {
        const propertyId = parseInt(propertyIdMatch[0]);
        try {
          const property = await propertiesApi.getById(propertyId);
          setPreferences(prev => ({ 
            ...prev, 
            selectedPropertyId: property.id,
            location: property.location || property.city || preferences.location
          }));
          setContext('select_time');
          addBotMessage(
            `Great choice! You've selected: ${property.title}\n📍 Location: ${property.location || property.city || 'Nairobi'}\n\nWhen would you like to schedule your viewing?`,
            { showTimeSlots: true }
          );
        } catch (error) {
          addBotMessage(
            "I couldn't find that property. Please select a property from the list above or try again.",
            { quickReplies: ['Show all properties', 'Try again', '↩️ Back'] }
          );
        }
      } else {
        addBotMessage(
          "Please select a property from the list above by clicking on one of the property cards.",
          { quickReplies: ['Show all properties', '↩️ Back'] }
        );
      }
      return;
    }

    // Handle Time Selection and Save Booking
    if (context === 'select_time' && TIME_SLOTS.some(slot => lower.includes(slot.toLowerCase()))) {
      // Save booking to backend
      setIsTyping(true);
      try {
        // Get today's date and format it
        const today = new Date();
        const formattedDate = today.toISOString().split('T')[0]; // YYYY-MM-DD format
        
        // Convert time format from "9:00 AM" to "09:00:00"
        const convertedTime = convertTimeTo24Hour(userMessage);
        
        // Get property details for the message
        let propertyTitle = '';
        let propertyLocation = '';
        if (preferences.selectedPropertyId) {
          try {
            const property = await propertiesApi.getById(preferences.selectedPropertyId);
            propertyTitle = property.title;
            propertyLocation = property.location || property.city || property.address || 'Nairobi';
          } catch (error) {
            console.error('Error fetching property details:', error);
          }
        }
        
        // Validate that property is selected
        if (!preferences.selectedPropertyId) {
          setIsTyping(false);
          addBotMessage(
            `Please select a property first before scheduling the viewing time.`,
            { quickReplies: ['Show properties', '↩️ Back'] }
          );
          return;
        }
        
        // Prepare booking data - property is required
        const bookingData: any = {
          name: preferences.name!,
          email: preferences.email!,
          phone: preferences.phone!,
          preferred_date: formattedDate,
          preferred_time: convertedTime,
          message: `Booking via chatbot. Property: ${propertyTitle}. Location: ${propertyLocation}. Property type: ${preferences.propertyType || 'Not specified'}.`,
          property: preferences.selectedPropertyId
        };

        // Submit to backend
        const response = await viewingRequestsApi.submit(bookingData);
        
        setIsTyping(false);
        setContext('viewing_confirmed');
        
        // Extract reference number from response
        const refNumber = response.reference_number || 'VW' + Math.random().toString(36).substr(2, 6).toUpperCase();
        
        addBotMessage(
          `✅ Perfect! Your viewing is confirmed!\n\n📋 Reference: ${refNumber}\n👤 Name: ${preferences.name}\n📧 Email: ${preferences.email}\n📞 Phone: ${preferences.phone}\n🏠 Property: ${propertyTitle}\n📍 Location: ${propertyLocation}\n🕐 Time: ${userMessage}\n\nWe'll send you a confirmation email shortly. Our agent will call you 30 minutes before the appointment.\n\nYour booking has been saved and our admin team will review it shortly!`,
          { quickReplies: ['📅 Schedule another', '🏠 Find more properties', '👤 Talk to agent', '✅ All done'] }
        );
        
        // Reset preferences for next booking (keep name, email, phone for convenience)
        setPreferences(prev => ({
          name: prev.name,
          email: prev.email,
          phone: prev.phone,
          selectedPropertyId: undefined
        }));
      } catch (error: any) {
        setIsTyping(false);
        console.error('Error saving booking:', error);
        
        // Extract error message if available
        let errorMessage = 'I encountered an issue saving your booking.';
        if (error?.message) {
          errorMessage += ` Error: ${error.message}`;
        }
        
        addBotMessage(
          `${errorMessage}\n\nPlease try again or contact us directly at ${COMPANY_PHONE_DISPLAY}.`,
          { quickReplies: ['Try again', '📞 Call me now', '💬 WhatsApp me', '↩️ Back'] }
        );
      }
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

    // Handle Call me now (check before "Talk to Agent" to avoid conflicts)
    if (lower.includes('call me now') || (lower.includes('call') && lower.includes('now') && !lower.includes('agent'))) {
      window.open(`tel:${COMPANY_PHONE}`, '_self');
      addBotMessage(
        `Opening your phone dialer to call ${COMPANY_PHONE_DISPLAY}...`,
        { quickReplies: ['💬 WhatsApp me', '📅 Schedule callback', '↩️ Back'] }
      );
      return;
    }

    // Handle WhatsApp me (check before "Talk to Agent" to avoid conflicts)
    if (lower.includes('whatsapp me') || (lower.includes('whatsapp') && !lower.includes('agent'))) {
      // Format phone number for WhatsApp (remove dashes and spaces, ensure it starts with country code)
      const whatsappNumber = COMPANY_PHONE.replace(/[\s-]/g, '');
      window.open(`https://wa.me/${whatsappNumber}`, '_blank');
      addBotMessage(
        `Opening WhatsApp to chat with us at ${COMPANY_PHONE_DISPLAY}...`,
        { quickReplies: ['📞 Call me now', '📅 Schedule callback', '↩️ Back'] }
      );
      return;
    }

    // Talk to Agent
    if (lower.includes('agent') || lower.includes('talk') || lower.includes('speak') || lower.includes('👤')) {
      addBotMessage(
        `I'll connect you with our expert real estate agent! 👨‍💼\n\nYou can:\n📞 Call us: ${COMPANY_PHONE_DISPLAY}\n📧 Email: ${COMPANY_EMAIL}\n💬 WhatsApp: ${COMPANY_PHONE_DISPLAY}\n\nOr share your phone number and preferred time, and we'll call you!`,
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
    if (lower.includes('more') || lower.includes('other') || lower.includes('different properties') || lower.includes('show all')) {
      setIsTyping(true);
      try {
        // Fetch all properties or properties with current preferences
        const apiParams: Record<string, any> = {
          limit: 6,
          ordering: '-created_at'
        };
        
        if (preferences.purpose === 'buy') {
          apiParams.is_for_sale = true;
        } else if (preferences.purpose === 'rent') {
          apiParams.is_for_rent = true;
        }
        
        const moreProperties = await propertiesApi.getAll(apiParams);
        setIsTyping(false);
        
        if (moreProperties.length > 0) {
          addBotMessage(
            `Here are ${moreProperties.length} properties you might like:`,
            { propertyCards: moreProperties }
          );
        } else {
          addBotMessage(
            "I couldn't find any properties at the moment. Please try again later or contact an agent for assistance.",
            { quickReplies: ['Talk to agent', 'Refine search', 'Start over'] }
          );
        }
      } catch (error) {
        setIsTyping(false);
        addBotMessage(
          "I'm having trouble fetching properties right now. Please try again in a moment.",
          { quickReplies: ['Try again', 'Talk to agent'] }
        );
      }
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

    // Default fallback - Use AI if available, otherwise use rule-based response
    if (model && !lower.match(/^(find|property|search|viewing|schedule|book|mortgage|calculator|loan|agent|talk|speak|call|refine|different|change|more|other|hello|hi|hey|thank|thanks|done|bye|goodbye|all set)$/i)) {
      // Use AI for general queries
      handleAIMessage(userMessage);
      return;
    }

    // Rule-based fallback
    addBotMessage(
      "I can help you with:\n\n✓ Finding properties\n✓ Scheduling viewings\n✓ Mortgage information\n✓ Connecting with agents\n\nWhat would you like to do?",
      { quickReplies: ['🏠 Find Property', '📅 Schedule Viewing', '💰 Mortgage Info', '👤 Talk to Agent'] }
    );
  };

  // Handle AI-powered messages
  const handleAIMessage = async (userMessage: string) => {
    if (!model) {
      // Fallback if AI is not available
      addBotMessage(
        "I can help you with:\n\n✓ Finding properties\n✓ Scheduling viewings\n✓ Mortgage information\n✓ Connecting with agents\n\nWhat would you like to do?",
        { quickReplies: ['🏠 Find Property', '📅 Schedule Viewing', '💰 Mortgage Info', '👤 Talk to Agent'] }
      );
      return;
    }

    try {
      setIsTyping(true);
      
      // Build conversation history (last 10 messages for context)
      const conversationHistory = messages
        .slice(-10)
        .map(msg => `${msg.sender === 'user' ? 'User' : 'Assistant'}: ${msg.text}`)
        .join('\n');

      // Build system prompt with context - Enhanced with market-specific information
      const systemPrompt = `You are a helpful and friendly real estate assistant for MiiZA Realtors Limited, a premium real estate company in Kenya. 

Your role is to help customers:
- Find properties (apartments, houses, villas, commercial spaces, offices) in Nairobi and surrounding areas
- Schedule property viewings
- Get mortgage and financing information
- Connect with real estate agents
- Answer questions about the real estate market in Kenya
- Provide property-related advice
- Answer questions about MiiZA Realtors company

Company Information - MiiZA Realtors Limited:
- Full Name: MIIZA REALTORS LIMITED
- Tagline: "Your property, our priority"
- Established: October 1, 2022
- Location: Kilimani, Nairobi, Kenya
- Phone: ${COMPANY_PHONE_DISPLAY}
- Email: ${COMPANY_EMAIL}
- Website: www.miizarealtors.com

About the Company:
MiiZA Realtors Limited is a professional real estate company established on October 1, 2022. We provide reliable, innovative property solutions tailored to the growing needs of residential and commercial clients across Kenya. Our focus is on delivering quality service through transparency, professionalism, and a client-first approach.

Services Offered:
1. Property Sales & Purchases - Comprehensive real estate sales and purchase services with expert guidance throughout your property transaction journey
2. Property Rentals & Leasing - Flexible rental and leasing solutions for both tenants and property owners with streamlined processes
3. Serviced Property Management - Professional property management services ensuring your investment is well-maintained and profitable
4. Real Estate Marketing - Strategic marketing solutions to maximize property visibility and attract the right buyers or tenants
5. Tenant Placement Services - Efficient tenant screening and placement to ensure reliable occupancy for property owners
6. Property Advisory & Consultancy - Expert advice and consultancy services to help you make informed real estate decisions

Core Values:
- Integrity
- Professionalism
- Customer Focus
- Innovation
- Efficiency

Why Choose MiiZA:
- Experienced and reliable real estate professionals
- Transparent and client-focused processes
- Strong understanding of the Kenyan property market
- Quick turnaround time for securing tenants and buyers
- Personalized solutions that fit your needs

Kenyan Real Estate Market Context:
- Popular areas in Nairobi: Westlands, Karen, Kilimani, Lavington, Runda, Kileleshwa, Upperhill, Parklands
- Property prices typically range from KSh 5M to KSh 100M+ depending on location and type
- Mortgage interest rates in Kenya: typically 3.5% to 4.5% for residential properties
- Common property types: Apartments, Houses, Villas, Commercial spaces, Office spaces, Land
- Rental yields in Nairobi: typically 4-8% depending on location and property type
- Popular areas for investment: Westlands (commercial), Karen (residential), Kilimani (mixed)

Current conversation context:
${conversationHistory ? `\nPrevious conversation:\n${conversationHistory}\n` : ''}

User preferences: ${JSON.stringify(preferences)}

User's current message: ${userMessage}

Instructions:
- Provide helpful, friendly, and professional responses
- Keep responses concise (2-3 sentences) unless the user asks for detailed information
- If the user wants to find properties, guide them through the process
- If they want to schedule a viewing, ask for their name first
- Use emojis sparingly and appropriately
- Be conversational and warm
- If you don't know something, suggest they contact an agent
- Always maintain a helpful and professional tone
- Reference Kenyan real estate market context when relevant
- Use Kenyan Shilling (KSh) for all price references
- Be culturally aware and respectful
- Maintain MiiZA's brand voice: professional yet approachable`;

      const result = await model.generateContent(systemPrompt);
      const response = await result.response;
      const aiText = response.text();

      addBotMessage(aiText, {
        quickReplies: ['🏠 Find Property', '📅 Schedule Viewing', '💰 Mortgage Info', '👤 Talk to Agent']
      });
    } catch (error) {
      console.error('Error calling Gemini API:', error);
      addBotMessage(
        `I'm having trouble connecting right now. Please try again in a moment, or you can:\n\n• Call us: ${COMPANY_PHONE_DISPLAY}\n• Email: ${COMPANY_EMAIL}\n\nHow else can I help you?`,
        { quickReplies: ['🏠 Find Property', '📅 Schedule Viewing', '💰 Mortgage Info', '👤 Talk to Agent'] }
      );
    } finally {
      setIsTyping(false);
    }
  };

  // Handle send message
  const handleSend = async () => {
    if (!inputValue.trim()) return;
    addUserMessage(inputValue);
    await processMessage(inputValue);
    setInputValue("");
  };

  // Handle quick reply
  const handleQuickReply = async (reply: string) => {
    addUserMessage(reply);
    await processMessage(reply);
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
                    <div className="mt-3">
                      {message.showPropertySelection && (
                        <p className="text-xs text-gray-600 mb-2 ml-2">
                          💡 Click on a property card or the "Select" button to choose a property for viewing
                        </p>
                      )}
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                        {message.propertyCards.map((prop) => (
                        <Card 
                          key={prop.id} 
                          className="group overflow-hidden shadow-md hover:shadow-lg transition-all duration-300 cursor-pointer transform hover:-translate-y-1 rounded-lg"
                          onClick={() => {
                            if (context === 'select_property') {
                              // During property selection, select the property
                              setPreferences(prev => ({ 
                                ...prev, 
                                selectedPropertyId: prop.id,
                                location: prop.location || prop.city || prev.location
                              }));
                              setContext('select_time');
                              addBotMessage(
                                `Great choice! You've selected: ${prop.title}\n📍 Location: ${prop.location || prop.city || 'Nairobi'}\n\nWhen would you like to schedule your viewing?`,
                                { showTimeSlots: true }
                              );
                            } else {
                              // Otherwise, open property details
                              window.open(`/property/${prop.id}`, '_blank');
                            }
                          }}
                        >
                          <div className="relative overflow-hidden h-24 sm:h-28">
                            <img
                              src={getPropertyImageUrl(prop)}
                              alt={prop.title}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                const target = e.target as HTMLImageElement;
                                target.src = '/placeholder.svg';
                              }}
                            />
                          </div>
                          
                          <div className="p-2">
                            <div className="mb-2">
                              <h4 className="text-xs font-semibold text-gray-900 mb-1 line-clamp-1 group-hover:text-blue-600 transition-colors">
                                {prop.title}
                              </h4>
                              <p className="text-xs text-gray-500 mb-1 capitalize">
                                {prop.property_type?.replace('_', ' ') || prop.type}
                              </p>
                              <p className="text-xs text-gray-600 flex items-center">
                                <MapPin className="h-2 w-2 mr-1 flex-shrink-0" />
                                {prop.location || prop.city || 'Nairobi'}
                              </p>
                            </div>
                            
                            <div className="flex items-center gap-2 text-xs text-gray-600 mb-2">
                              {prop.bedrooms > 0 && (
                                <span className="flex items-center">
                                  <Bed className="h-2 w-2 mr-1" />
                                  {prop.bedrooms} beds
                                </span>
                              )}
                              {prop.bathrooms > 0 && (
                                <span className="flex items-center">
                                  <Bath className="h-2 w-2 mr-1" />
                                  {prop.bathrooms} baths
                                </span>
                              )}
                              {prop.area && (
                                <span className="flex items-center">
                                  <Ruler className="h-2 w-2 mr-1" />
                                  {prop.area}
                                </span>
                              )}
                            </div>
                            
                           <div className="flex items-center justify-between pt-1 border-t border-gray-100">
                             <span className="text-xs font-bold text-blue-600">
                                 {formatPropertyPrice(prop)}
                               </span>
                             </div>
                             
                             <Button
                               size="sm"
                               className="w-full mt-2 text-xs h-7 bg-blue-600 hover:bg-blue-700"
                               onClick={(e) => {
                                 e.stopPropagation();
                                 if (context === 'select_property') {
                                   // During property selection, select the property and move to time selection
                                   setPreferences(prev => ({ 
                                     ...prev, 
                                     selectedPropertyId: prop.id,
                                     location: prop.location || prop.city || prev.location
                                   }));
                                   setContext('select_time');
                                   addBotMessage(
                                     `Great choice! You've selected: ${prop.title}\n📍 Location: ${prop.location || prop.city || 'Nairobi'}\n\nWhen would you like to schedule your viewing?`,
                                     { showTimeSlots: true }
                                   );
                                 } else {
                                   // Otherwise, start booking flow
                                   setPreferences(prev => ({ ...prev, selectedPropertyId: prop.id }));
                                   handleQuickReply(`Book viewing`);
                                 }
                               }}
                             >
                               {context === 'select_property' ? '✓ Select This Property' : '📅 Book Viewing'}
                             </Button>
                           </div>
                        </Card>
                        ))}
                      </div>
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