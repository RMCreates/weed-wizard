import { useState, useEffect, useRef } from "react";
import axios from "axios";
import { X, Send, Wand2, Sparkles, Trash2, Loader2 } from "lucide-react";
import { API } from "@/App";
import { v4 as uuidv4 } from "uuid";

export const WizardChat = ({ isOpen, onClose }) => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState("");
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    // Generate or retrieve session ID
    let storedSessionId = localStorage.getItem("wizardSessionId");
    if (!storedSessionId) {
      storedSessionId = uuidv4();
      localStorage.setItem("wizardSessionId", storedSessionId);
    }
    setSessionId(storedSessionId);

    // Load chat history
    const loadHistory = async () => {
      try {
        const response = await axios.get(`${API}/chat/history/${storedSessionId}`);
        if (response.data.messages?.length > 0) {
          setMessages(response.data.messages);
        }
      } catch (error) {
        console.error("Error loading chat history:", error);
      }
    };
    loadHistory();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = { role: "user", content: input.trim() };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await axios.post(`${API}/chat`, {
        session_id: sessionId,
        message: userMessage.content,
      });

      const assistantMessage = { role: "assistant", content: response.data.response };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error("Chat error:", error);
      const errorMessage = {
        role: "assistant",
        content: "Apologies, the magical connection seems disrupted. Please try again.",
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearHistory = async () => {
    try {
      await axios.delete(`${API}/chat/history/${sessionId}`);
      setMessages([]);
      // Generate new session ID
      const newSessionId = uuidv4();
      localStorage.setItem("wizardSessionId", newSessionId);
      setSessionId(newSessionId);
    } catch (error) {
      console.error("Error clearing history:", error);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" data-testid="wizard-chat-modal">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Chat Container */}
      <div className="relative w-full max-w-2xl h-[80vh] max-h-[700px] glass-strong rounded-3xl flex flex-col overflow-hidden animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-yellow-400/20 flex items-center justify-center animate-pulse-glow">
              <Wand2 className="w-5 h-5 text-yellow-400" />
            </div>
            <div>
              <h3 className="font-cinzel font-bold text-white">Weed Wizard</h3>
              <p className="text-xs text-neutral-400">Your magical strain guide</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleClearHistory}
              className="p-2 text-neutral-400 hover:text-red-400 transition-colors"
              title="Clear chat history"
              data-testid="clear-chat-btn"
            >
              <Trash2 className="w-5 h-5" />
            </button>
            <button
              onClick={onClose}
              className="p-2 text-neutral-400 hover:text-white transition-colors"
              data-testid="close-chat-btn"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6">
              <div className="w-20 h-20 rounded-full bg-yellow-400/10 flex items-center justify-center mb-6 animate-float">
                <img 
                  src="https://customer-assets.emergentagent.com/job_weedwizard-review/artifacts/n6ssgx71__edited%20%282%29.png" 
                  alt="Weed Wizard"
                  className="w-16 h-16 object-contain"
                />
              </div>
              <h3 className="font-cinzel text-xl font-bold text-white mb-2">
                Greetings, Fellow Traveler! 🧙‍♂️
              </h3>
              <p className="text-neutral-400 max-w-sm mb-2">
                I'm the Weed Wizard - your friendly neighborhood cannabis sommelier. 
                Tell me what vibe you're going for and I'll find your perfect match!
              </p>
              <p className="text-neutral-500 text-sm mb-6">
                ✨ No sales pitch, just honest guidance ✨
              </p>
              <div className="flex flex-wrap gap-2 justify-center">
                {[
                  "🌙 Evening relaxation",
                  "🎨 Creative boost", 
                  "😴 Help me sleep",
                  "🎉 Social & chatty",
                  "🧘 Calm my mind",
                  "⚡ Energy & focus"
                ].map((suggestion) => (
                    <button
                      key={suggestion}
                      onClick={() => setInput(suggestion)}
                      className="px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm text-neutral-300 hover:border-yellow-400/50 hover:text-yellow-400 transition-colors"
                      data-testid={`suggestion-${suggestion.slice(2).replace(/\s+/g, '-').toLowerCase()}`}
                    >
                      {suggestion}
                    </button>
                  )
                )}
              </div>
            </div>
          ) : (
            messages.map((msg, i) => (
              <div
                key={i}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                    msg.role === "user"
                      ? "bg-yellow-400 text-black"
                      : "bg-white/10 text-white"
                  }`}
                  data-testid={`chat-message-${i}`}
                >
                  {msg.role === "assistant" && (
                    <div className="flex items-center gap-2 mb-2">
                      <Wand2 className="w-4 h-4 text-yellow-400" />
                      <span className="text-xs font-medium text-yellow-400">Weed Wizard</span>
                    </div>
                  )}
                  <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                </div>
              </div>
            ))
          )}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-white/10 rounded-2xl px-4 py-3">
                <div className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 text-yellow-400 animate-spin" />
                  <span className="text-sm text-neutral-400">The Wizard is thinking...</span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-3">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask the Wizard..."
              className="flex-1 px-4 py-3 bg-neutral-800/50 border border-white/10 rounded-xl text-white placeholder-neutral-500 focus:outline-none focus:border-yellow-500/50 transition-colors"
              disabled={isLoading}
              data-testid="chat-input"
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              className="p-3 bg-yellow-400 text-black rounded-xl hover:bg-yellow-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              data-testid="send-message-btn"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
