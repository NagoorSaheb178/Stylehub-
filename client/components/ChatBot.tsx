import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MessageCircle, 
  Send, 
  X, 
  Bot, 
  User, 
  Sparkles,
  RotateCw,
  ThumbsUp,
  ThumbsDown,
  Copy,
  Minimize2,
  Maximize2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

interface Message {
  id: string;
  type: 'user' | 'bot';
  content: string;
  timestamp: Date;
  isLoading?: boolean;
  error?: boolean;
}

interface ChatBotProps {
  className?: string;
}

export default function ChatBot({ className }: ChatBotProps) {
  const OFFLINE_MESSAGE = "I apologize, but I'm having trouble connecting right now. Please try again in a moment, or feel free to browse our products while I get back online! 🛍️";
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'bot',
      content: "Hi! I'm StyleHub AI Assistant 🎯 I'm here to help you with anything related to shopping, products, orders, or general questions. How can I assist you today?",
      timestamp: new Date(),
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom when new messages arrive
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Focus input when chat opens
  useEffect(() => {
    if (isOpen && !isMinimized) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen, isMinimized]);

  // Generate unique message ID
  const generateMessageId = () => Math.random().toString(36).substr(2, 9);

  // Call Gemini API with conversation history
  const getGeminiResponse = async (messageHistory: Message[]): Promise<string> => {
    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error('Gemini API key not configured');
      }

      // Transform your message history into Gemini's required format
      const contents = messageHistory.map(msg => ({
        role: msg.type === 'bot' ? 'model' : 'user',
        parts: [{ text: msg.content }],
      }));

      // Remove the last message (the current user input) to use in the system prompt
      const currentUserMessage = contents.pop()?.parts[0].text || '';

      const systemPrompt = `You are StyleHub AI Assistant, a helpful and friendly AI chatbot for the StyleHub e-commerce platform. Your goal is to assist users with their shopping needs.
      
      GUIDELINES:
      - Keep responses concise (2-4 sentences).
      - Be friendly and use emojis occasionally.
      - If you don't know something, be honest but helpful.
      - Suggest browsing products when relevant.
      
      User question: ${currentUserMessage}`;

      // Add the system prompt as the first part of the user's turn
      if (contents.length > 0 && contents[contents.length - 1].role === 'user') {
        contents[contents.length - 1].parts[0].text = systemPrompt;
      } else {
          contents.push({ role: 'user', parts: [{ text: systemPrompt }]});
      }

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: contents, // Send the formatted history
            generationConfig: {
              temperature: 0.7,
              topK: 40,
              topP: 0.95,
              maxOutputTokens: 200,
            },
            safetySettings: [
               { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
               { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
               { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
               { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_MEDIUM_AND_ABOVE" }
            ]
          }),
        }
      );

      if (!response.ok) {
          const errorData = await response.json();
          console.error('API Error Response:', errorData);
          throw new Error(`API request failed: ${response.status}`);
      }

      const data = await response.json();
      return data.candidates?.[0]?.content?.parts?.[0]?.text || 'Sorry, I couldn\'t generate a response right now.';
    } catch (error) {
      console.error('Gemini API error:', error);
      return OFFLINE_MESSAGE;
    }
  };

  // Handle sending messages with history
  const handleSendMessage = async () => {
    const trimmedMessage = inputMessage.trim();
    if (!trimmedMessage) return;

    const userMessage: Message = {
      id: generateMessageId(),
      type: 'user',
      content: trimmedMessage,
      timestamp: new Date(),
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages); // Update state with user message
    setInputMessage('');
    setIsTyping(true);

    const loadingBotMessage: Message = {
      id: generateMessageId(),
      type: 'bot',
      content: 'Thinking...',
      timestamp: new Date(),
      isLoading: true,
    };
    
    setMessages(prev => [...prev, loadingBotMessage]);

    try {
      // Pass the updated message history to the API call
      const botResponse = await getGeminiResponse(updatedMessages);
      
      setMessages(prev => 
        prev.map(msg => 
          msg.id === loadingBotMessage.id 
            ? { ...msg, content: botResponse, isLoading: false }
            : msg
        )
      );
    } catch (error) {
      setMessages(prev => 
        prev.map(msg => 
          msg.id === loadingBotMessage.id 
            ? { ...msg, content: OFFLINE_MESSAGE, isLoading: false, error: true }
            : msg
        )
      );
    } finally {
      setIsTyping(false);
    }
  };
  
  // Handle key press
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Copy message to clipboard
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Message copied to clipboard!');
  };

  // Quick actions for common queries
  const quickActions = [
    { label: '🛍️ Show Products', action: 'Show me your latest products' },
    { label: '📦 Track Order', action: 'How can I track my order?' },
    { label: '👕 Size Guide', action: 'Can you help me with sizing?' },
    { label: '💬 Customer Support', action: 'I need help with customer support' },
  ];

  const handleQuickAction = (action: string) => {
    const userMessage: Message = {
      id: generateMessageId(),
      type: 'user',
      content: action,
      timestamp: new Date(),
    };
  
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInputMessage(''); // Clear input
    setIsTyping(true);
  
    const loadingBotMessage: Message = {
      id: generateMessageId(),
      type: 'bot',
      content: 'Thinking...',
      timestamp: new Date(),
      isLoading: true,
    };
    
    setMessages(prev => [...prev, loadingBotMessage]);
  
    (async () => {
      try {
        const botResponse = await getGeminiResponse(updatedMessages);
        setMessages(prev => 
          prev.map(msg => 
            msg.id === loadingBotMessage.id 
              ? { ...msg, content: botResponse, isLoading: false }
              : msg
          )
        );
      } catch (error) {
        setMessages(prev => 
          prev.map(msg => 
            msg.id === loadingBotMessage.id 
              ? { ...msg, content: OFFLINE_MESSAGE, isLoading: false, error: true }
              : msg
          )
        );
      } finally {
        setIsTyping(false);
      }
    })();
  };

  return (
    <>
      {/* Floating Chat Button */}
      <motion.div
        className={`fixed bottom-6 right-6 z-50 ${className}`}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        <Button
          onClick={() => setIsOpen(!isOpen)}
          className="h-14 w-14 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 shadow-lg hover:shadow-xl transition-all duration-300 relative overflow-hidden"
          size="sm"
        >
          <div className="relative z-10">
            <AnimatePresence mode="wait">
              {isOpen ? (
                <motion.div key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }} >
                  <X className="h-6 w-6 text-white" />
                </motion.div>
              ) : (
                <motion.div key="chat" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }} className="relative" >
                  <MessageCircle className="h-6 w-6 text-white" />
                  <motion.div className="absolute -top-1 -right-1 h-3 w-3 bg-green-400 rounded-full" animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 2, repeat: Infinity }} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          
          {/* Ripple effect */}
          <motion.div className="absolute inset-0 bg-white/20 rounded-full" animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0, 0.5] }} transition={{ duration: 3, repeat: Infinity }} />
        </Button>
      </motion.div>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="fixed bottom-24 right-6 z-40 w-[380px] h-[580px]"
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2 }}
          >
            <Card className="h-full flex flex-col shadow-xl border border-gray-200 bg-white overflow-hidden rounded-xl">
              {/* Header */}
              <CardHeader className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <div className="h-9 w-9 bg-white/20 rounded-full flex items-center justify-center"> <Bot className="h-4 w-4" /> </div>
                      <motion.div className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 bg-green-400 rounded-full border-2 border-white" animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 2, repeat: Infinity }} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-sm leading-tight">StyleHub AI Assistant</h3>
                      <p className="text-xs opacity-90 flex items-center gap-1 mt-0.5"> <Sparkles className="h-3 w-3" /> Online & Ready to Help </p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="sm" onClick={() => setIsMinimized(!isMinimized)} className="text-white hover:bg-white/20 h-7 w-7 p-0 rounded-md" > {isMinimized ? <Maximize2 className="h-3.5 w-3.5" /> : <Minimize2 className="h-3.5 w-3.5" />} </Button>
                    <Button variant="ghost" size="sm" onClick={() => setIsOpen(false)} className="text-white hover:bg-white/20 h-7 w-7 p-0 rounded-md" > <X className="h-3.5 w-3.5" /> </Button>
                  </div>
                </div>
              </CardHeader>

              <AnimatePresence>
                {!isMinimized && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: '100%', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="flex flex-col flex-1"
                  >
                    {/* Messages */}
                    {/* MODIFICATION: Added custom scrollbar classes */}
                    <CardContent className="flex-1 overflow-y-auto px-6 py-4 space-y-3 scrollbar-thin scrollbar-thumb-purple-400 scrollbar-track-gray-100">
                      {messages.map((message) => (
                        <motion.div
                          key={message.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.3 }}
                          className={`flex gap-3 ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                          {message.type === 'bot' && ( <div className="h-7 w-7 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"> <Bot className="h-3.5 w-3.5 text-white" /> </div> )}
                          <div className={`max-w-[260px] group ${message.type === 'user' ? 'order-2' : ''}`}>
                            <div className={`px-3 py-2.5 rounded-xl shadow-sm ${ message.type === 'user' ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white ml-auto' : message.error ? 'bg-red-50 border border-red-200 text-red-800' : 'bg-gray-50 border border-gray-100 text-gray-800' }`} >
                              {message.isLoading ? (
                                <div className="flex items-center gap-2"> <RotateCw className="h-3.5 w-3.5 animate-spin" /> <span className="text-sm">Thinking...</span> </div>
                              ) : (
                                <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
                              )}
                            </div>
                            <div className="flex items-center justify-between mt-1.5 px-1">
                              <span className="text-xs text-gray-400"> {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} </span>
                              {message.type === 'bot' && !message.isLoading && ( <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200"> <Button variant="ghost" size="sm" onClick={() => copyToClipboard(message.content)} className="h-5 w-5 p-0 hover:bg-gray-200 rounded"> <Copy className="h-3 w-3" /> </Button> <Button variant="ghost" size="sm" className="h-5 w-5 p-0 hover:bg-gray-200 rounded"> <ThumbsUp className="h-3 w-3" /> </Button> <Button variant="ghost" size="sm" className="h-5 w-5 p-0 hover:bg-gray-200 rounded"> <ThumbsDown className="h-3 w-3" /> </Button> </div> )}
                            </div>
                          </div>
                          {message.type === 'user' && ( <div className="h-7 w-7 bg-gradient-to-r from-gray-400 to-gray-500 rounded-full flex items-center justify-center flex-shrink-0 order-3 mt-0.5"> <User className="h-3.5 w-3.5 text-white" /> </div> )}
                        </motion.div>
                      ))}
                      {messages.length === 1 && (
                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="space-y-3 mt-4" >
                          <p className="text-xs text-gray-500 text-center font-medium">Quick Actions</p>
                          <div className="grid grid-cols-2 gap-2">
                            {quickActions.map((action, index) => ( <Button key={index} variant="outline" size="sm" onClick={() => handleQuickAction(action.action)} className="text-xs px-2 py-2 h-auto whitespace-normal border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-colors" > {action.label} </Button> ))}
                          </div>
                        </motion.div>
                      )}
                      <div ref={messagesEndRef} />
                    </CardContent>

                    {/* Input */}
                    <div className="px-6 py-4 border-t border-gray-100 bg-white">
                      <div className="flex gap-3">
                        <Input ref={inputRef} value={inputMessage} onChange={(e) => setInputMessage(e.target.value)} onKeyPress={handleKeyPress} placeholder="Type your message..." disabled={isTyping} className="flex-1 border-gray-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 px-4 py-2.5 rounded-lg" />
                        <Button onClick={handleSendMessage} disabled={!inputMessage.trim() || isTyping} className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 px-4 py-2.5 rounded-lg shadow-sm" size="sm" > <Send className="h-4 w-4" /> </Button>
                      </div>
                      <div className="flex items-center justify-center mt-3"> <Badge variant="secondary" className="text-xs px-2 py-1 bg-gray-100 text-gray-600 border-0"> Powered by Gemini AI ✨ </Badge> </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}