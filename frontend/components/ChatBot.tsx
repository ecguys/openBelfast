"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { processMessage, INITIAL_SUGGESTIONS } from "@/lib/chatbot";
import type { ChatAction, DashboardData } from "@/lib/chatbot";

interface Message {
  id: number;
  sender: "user" | "bot";
  text: string;
  suggestions?: string[];
}

interface ChatBotProps {
  postcode?: string;
  role?: string;
  businessType?: string;
  dashboardData?: DashboardData;
  onAction?: (action: ChatAction) => void;
}

export default function ChatBot({
  postcode,
  role,
  dashboardData,
  onAction,
}: ChatBotProps) {
  const greeting = postcode
    ? `Hi! I'm your Belfast data assistant. Ask me anything about ${postcode}.`
    : "Hi! I'm your Belfast data assistant. Enter a postcode first to unlock data-driven answers.";

  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { id: 0, sender: "bot", text: greeting, suggestions: INITIAL_SUGGESTIONS },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [hasNotification, setHasNotification] = useState(true);
  const [bounce, setBounce] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const nextId = useRef(1);

  // Reset greeting when postcode changes
  useEffect(() => {
    if (!postcode) return;
    setMessages([
      {
        id: 0,
        sender: "bot",
        text: `Hi! I'm your Belfast data assistant. Ask me anything about ${postcode}.`,
        suggestions: INITIAL_SUGGESTIONS,
      },
    ]);
  }, [postcode]);

  // Bounce every 4 s while closed
  useEffect(() => {
    if (open) return;
    const id = setInterval(() => {
      setBounce(true);
      setTimeout(() => setBounce(false), 700);
    }, 4000);
    return () => clearInterval(id);
  }, [open]);

  // Auto-scroll messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  // Focus input when panel opens
  useEffect(() => {
    if (open) {
      setHasNotification(false);
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [open]);

  const handleSend = useCallback(
    (text: string) => {
      if (!text.trim()) return;

      const userMsg: Message = { id: nextId.current++, sender: "user", text };
      setMessages((prev) => [...prev, userMsg]);
      setInput("");
      setTyping(true);

      const delay = 800 + Math.random() * 500;
      setTimeout(() => {
        const response = processMessage(text, dashboardData ?? null);
        const botMsg: Message = {
          id: nextId.current++,
          sender: "bot",
          text: response.message,
          suggestions: response.suggestions,
        };
        setMessages((prev) => [...prev, botMsg]);
        setTyping(false);

        if (response.action && onAction) {
          setTimeout(() => onAction(response.action!), 300);
        }
      }, delay);
    },
    [dashboardData, onAction]
  );

  return (
    <>
      {/* ── Toggle button ── */}
      <div className="fixed bottom-5 right-5 z-50">
        <button
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close assistant" : "Open assistant"}
          className={`relative w-14 h-14 rounded-full bg-slate-800 hover:bg-slate-700 text-white shadow-xl flex items-center justify-center transition-all duration-200 ${
            bounce && !open ? "animate-bounce" : ""
          }`}
        >
          {open ? (
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
              />
            </svg>
          )}
          {hasNotification && !open && (
            <span className="absolute top-0.5 right-0.5 w-3 h-3 bg-blue-500 rounded-full border-2 border-white" />
          )}
        </button>

        {/* ── Slide-up panel ── */}
        <div
          className={`absolute bottom-16 right-0 w-80 sm:w-[360px] bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden transition-all duration-300 origin-bottom-right ${
            open
              ? "opacity-100 scale-100 translate-y-0 pointer-events-auto"
              : "opacity-0 scale-95 translate-y-4 pointer-events-none"
          }`}
          style={{ height: "520px", display: "flex", flexDirection: "column" }}
        >
          {/* Header */}
          <div className="bg-slate-800 text-white px-4 py-3 flex items-center justify-between flex-shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-full bg-blue-500 flex items-center justify-center text-sm select-none">
                🤖
              </div>
              <div>
                <p className="text-sm font-bold leading-tight">Belfast Assistant</p>
                <p className="text-xs text-slate-400">Data-driven · No AI guesswork</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-green-400" />
              <span className="text-xs text-slate-400">Online</span>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
              >
                <div className="max-w-[87%]">
                  <div
                    className={`px-3 py-2.5 rounded-2xl text-sm leading-relaxed ${
                      msg.sender === "user"
                        ? "bg-slate-800 text-white rounded-br-sm"
                        : "bg-gray-100 text-gray-800 rounded-bl-sm"
                    }`}
                  >
                    {msg.text}
                  </div>

                  {/* Suggestion chips */}
                  {msg.sender === "bot" && msg.suggestions && (
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {msg.suggestions.map((s) => (
                        <button
                          key={s}
                          onClick={() => handleSend(s)}
                          className="text-xs bg-white border border-gray-200 text-gray-600 px-2.5 py-1 rounded-full hover:bg-gray-50 hover:border-gray-300 transition-colors"
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {/* Typing indicator */}
            {typing && (
              <div className="flex justify-start">
                <div className="bg-gray-100 px-4 py-3 rounded-2xl rounded-bl-sm">
                  <div className="flex gap-1 items-center h-4">
                    {[0, 1, 2].map((i) => (
                      <span
                        key={i}
                        className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"
                        style={{ animationDelay: `${i * 150}ms` }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input bar */}
          <div className="border-t border-gray-200 p-3 flex gap-2 flex-shrink-0">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend(input);
                }
              }}
              placeholder="Ask about this postcode…"
              className="flex-1 text-sm px-3 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-300 bg-gray-50"
            />
            <button
              onClick={() => handleSend(input)}
              disabled={!input.trim()}
              aria-label="Send message"
              className="w-9 h-9 rounded-xl bg-slate-800 text-white flex items-center justify-center hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex-shrink-0"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
