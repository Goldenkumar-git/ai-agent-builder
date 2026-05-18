"use client";

import { useEffect, useRef } from "react";
import { Bot, User, Clock } from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
  toolUsed?: string;
  latency?: number;
}


interface MessageListProps {
  messages: Message[];
  isLoading: boolean;
  isStreaming: boolean;
}

export default function MessageList({ messages, isLoading, isStreaming }: MessageListProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  return (
    <div 
      ref={scrollRef}
      className="flex-1 overflow-y-auto p-3 sm:p-6 space-y-4 sm:space-y-6 scroll-smooth"
    >
      {messages.length === 0 && !isLoading && (
        <div className="flex flex-col items-center justify-center h-full text-zinc-400 dark:text-zinc-600 space-y-2">
          <div className="w-16 h-16 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
          </div>
          <p className="text-sm font-medium">No messages yet. Start a conversation!</p>
        </div>
      )}

      {messages.map((msg, i) => {
        const isLast = i === messages.length - 1;
        const showCursor = isLast && msg.role === "assistant" && isStreaming;

        return (
          <div
            key={i}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} animate-in fade-in slide-in-from-bottom-2 duration-300`}
          >
            <div className="flex flex-col gap-1 max-w-[95%] sm:max-w-[85%]">
              <div className={`flex items-center gap-2 mb-1 px-1 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className="flex items-center gap-1.5 text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">
                  {msg.role === "assistant" ? <><Bot className="w-3 h-3" /> AI Assistant</> : <><User className="w-3 h-3" /> You</>}
                </div>
                {msg.latency && msg.role === "assistant" && (
                  <span className="flex items-center gap-1 text-[9px] font-mono bg-zinc-100 dark:bg-zinc-800 text-zinc-500 px-1.5 py-0.5 rounded-full border border-zinc-200 dark:border-zinc-700">
                    <Clock className="w-2.5 h-2.5" /> {(msg.latency / 1000).toFixed(2)}s
                  </span>
                )}
              </div>

              <div
                className={`group relative px-3 py-3 sm:px-5 sm:py-4 rounded-2xl sm:rounded-3xl shadow-sm transition-all duration-300 ${
                  msg.role === "user"
                    ? "bg-blue-600 text-white rounded-tr-none hover:bg-blue-700"
                    : "bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-800 rounded-tl-none hover:border-zinc-300 dark:hover:border-zinc-700 shadow-xl shadow-zinc-200/20 dark:shadow-none"
                }`}
              >
                {msg.toolUsed && (
                  <div className="flex items-center gap-2 mb-3 bg-zinc-50 dark:bg-zinc-800/50 text-zinc-500 dark:text-zinc-400 text-[10px] font-bold px-3 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-700 w-fit">
                    <span className="flex h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
                    <span className="uppercase tracking-widest italic">Used {msg.toolUsed} tool</span>
                  </div>
                )}
                <div className="text-sm sm:text-[15px] leading-relaxed whitespace-pre-wrap flex items-center gap-0.5">
                  {msg.content}
                  {showCursor && (
                    <span className="inline-block w-1.5 h-5 bg-blue-500 animate-pulse ml-0.5 self-end mb-0.5"></span>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {isLoading && !isStreaming && (
        <div className="flex justify-start animate-in fade-in duration-300">
          <div className="bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 px-4 py-3 rounded-2xl rounded-tl-none border border-zinc-200 dark:border-zinc-800">
            <div className="flex space-x-1.5 items-center h-5">
              <div className="w-1.5 h-1.5 bg-zinc-400 dark:bg-zinc-600 rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></div>
              <div className="w-1.5 h-1.5 bg-zinc-400 dark:bg-zinc-600 rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></div>
              <div className="w-1.5 h-1.5 bg-zinc-400 dark:bg-zinc-600 rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
