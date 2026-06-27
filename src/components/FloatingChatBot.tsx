import React, { useState, useEffect, useRef } from "react";
import { 
  MessageSquare, 
  X, 
  Send, 
  Sparkles, 
  Bot, 
  User, 
  Loader2,
  ChevronRight,
  Maximize2,
  Minimize2,
  HelpCircle
} from "lucide-react";
import { dbService } from "../lib/dbService";
import { Issue } from "../types";
import { motion, AnimatePresence } from "motion/react";

interface ChatMessage {
  id: string;
  sender: "user" | "bot";
  text: string;
  timestamp: Date;
}

export default function FloatingChatBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      sender: "bot",
      text: "Hello! I am Muni, your community advisor. I can check complaints status, explain priority scores, or guide you on how to start reporting hazards. Ask me anything!",
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [issues, setIssues] = useState<Issue[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Load fresh issues list for instant offline/online lookup context
    dbService.getIssues().then(data => setIssues(data));
  }, [isOpen]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const handleSend = async (text: string) => {
    if (!text.trim()) return;

    const userMsg: ChatMessage = {
      id: "u-" + Date.now(),
      sender: "user",
      text: text,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue("");
    setLoading(true);

    try {
      const chatHistoryForAPI = messages.slice(-8).map(m => ({
        sender: m.sender,
        text: m.text
      }));

      const response = await fetch("/api/ai-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          chatHistory: chatHistoryForAPI,
          issuesContext: issues
        })
      });

      if (!response.ok) {
        throw new Error("Chat api error");
      }

      const data = await response.json();
      const botMsg: ChatMessage = {
        id: "b-" + Date.now(),
        sender: "bot",
        text: data.reply || "I encountered a minor error in resolving your query. How can I help you?",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (err) {
      console.error(err);
      // Fallback response handler
      const fallbackMsg: ChatMessage = {
        id: "b-" + Date.now(),
        sender: "bot",
        text: "I am currently running in offline safety backup mode. I can confirm our municipal crews are active and reviewing all high impact reports. Is there a specific street or hazard you'd like me to look up?",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, fallbackMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleSuggestedQuestion = (question: string) => {
    handleSend(question);
  };

  const suggestedQuestions = [
    "What is the status of my complaint?",
    "Why are some issues marked High priority?",
    "Who is assigned to the sewer burst?",
    "How do I verify a community issue?"
  ];

  return (
    <div className="fixed bottom-6 right-24 z-40 select-none font-sans" id="floating-chatbot-root">
      
      {/* Pulse floating chat button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white p-3.5 rounded-full flex items-center justify-center shadow-2xl hover:scale-105 cursor-pointer transition border border-indigo-500/30 group"
          title="Open AI Municipal Assistant"
        >
          <div className="relative">
            <span className="absolute -inset-1 bg-white/20 rounded-full animate-ping opacity-75"></span>
            <MessageSquare className="w-5.5 h-5.5 relative z-10" />
          </div>
          <span className="absolute right-14 bg-slate-900 text-white text-[10px] font-mono font-bold py-1 px-2.5 rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition shadow pointer-events-none border border-slate-800">
            Ask AI Advisor
          </span>
        </button>
      )}

      {/* Elegant Chat Window Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 50 }}
            className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 rounded-3xl shadow-2xl w-85 h-120 flex flex-col justify-between overflow-hidden"
          >
            {/* Header */}
            <div className="bg-indigo-600 text-white p-4 flex items-center justify-between select-none">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                  <Bot className="w-4.5 h-4.5 text-white animate-bounce" style={{ animationDuration: '3s' }} />
                </div>
                <div>
                  <h4 className="font-extrabold text-xs">Muni AI Assistant</h4>
                  <span className="text-[9px] text-indigo-200 block leading-none font-mono">OPERATIONAL INTEL ONLINE</span>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="text-white/80 hover:text-white p-1 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Message Pane container */}
            <div
              ref={scrollRef}
              className="flex-1 p-4 overflow-y-auto space-y-3.5 bg-slate-50 dark:bg-slate-950/40"
            >
              {messages.map((m) => {
                const isBot = m.sender === "bot";
                return (
                  <div
                    key={m.id}
                    className={`flex gap-2.5 max-w-[85%] ${
                      isBot ? "self-start" : "self-end ml-auto flex-row-reverse"
                    }`}
                  >
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                        isBot 
                          ? "bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400" 
                          : "bg-slate-200 dark:bg-slate-800 text-slate-700"
                      }`}
                    >
                      {isBot ? <Bot className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
                    </div>
                    
                    <div
                      className={`rounded-2xl p-3 text-xs leading-relaxed font-sans ${
                        isBot
                          ? "bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-250 border border-slate-200 dark:border-slate-800 shadow-3xs"
                          : "bg-indigo-600 text-white rounded-br-none"
                      }`}
                    >
                      {m.text}
                    </div>
                  </div>
                );
              })}

              {loading && (
                <div className="flex gap-2.5 max-w-[85%] self-start">
                  <div className="w-6 h-6 rounded-full bg-indigo-50 dark:bg-indigo-950 flex items-center justify-center text-indigo-600">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  </div>
                  <div className="bg-white dark:bg-slate-900 border text-slate-400 dark:border-slate-800 text-[11px] italic p-2.5 rounded-2xl">
                    Thinking... (modeling context list)
                  </div>
                </div>
              )}
            </div>

            {/* Suggested Prompts box */}
            {messages.length === 1 && !loading && (
              <div className="p-3 bg-slate-50 dark:bg-slate-950/20 border-t border-slate-100 dark:border-slate-850/30 space-y-1.5 select-none">
                <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest block font-mono">Suggested Questions</span>
                <div className="grid grid-cols-1 gap-1">
                  {suggestedQuestions.map((q, id) => (
                    <button
                      key={id}
                      onClick={() => handleSuggestedQuestion(q)}
                      className="text-left py-1 px-2 bg-white dark:bg-slate-900 border hover:border-slate-350 dark:hover:border-slate-750 text-[10px] font-semibold rounded-lg text-slate-600 dark:text-slate-300 transition truncate cursor-pointer flex items-center gap-1"
                    >
                      <ChevronRight className="w-3 h-3 text-indigo-550 shrink-0" />
                      <span className="truncate">{q}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Input Form footer bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend(inputValue);
              }}
              className="p-3 bg-white dark:bg-slate-900 border-t border-slate-150 dark:border-slate-850 flex gap-1.5 items-center"
            >
              <input
                type="text"
                placeholder="Ask status, priority level..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                disabled={loading}
                className="flex-1 p-2 text-xs bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 border border-slate-205 dark:border-slate-750 rounded-xl focus:outline-none focus:border-indigo-500 transition"
              />
              <button
                type="submit"
                disabled={loading || !inputValue.trim()}
                className="bg-indigo-600 hover:bg-indigo-700 text-white p-2 rounded-xl transition disabled:opacity-50 cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>

          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
