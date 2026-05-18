"use client";

import { AgentProfileKey } from "@/lib/types";

interface EmptyStateProps {
  onAgentChange: (key: AgentProfileKey) => void;
  onSendMessage: (content: string) => void;
}

export default function EmptyState({ onAgentChange, onSendMessage }: EmptyStateProps) {
  const examples = [
    { title: "Check Weather", desc: "Test the weather tool", prompt: "What's the weather like in Tokyo?", agent: "helpful" },
    { title: "Math & Logic", desc: "Try the calculator tool", prompt: "What is 1234 + 5678?", agent: "helpful" },
    { title: "Funny Persona", desc: "Enjoy some AI humor", prompt: "Tell me a joke about robots.", agent: "funny" },
    { title: "Sales Mode", desc: "Persuasive product pitch", prompt: "Why should I buy this playground?", agent: "sales" },
  ];

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-8 max-w-4xl mx-auto w-full">
      <div className="w-14 h-14 sm:w-20 sm:h-20 rounded-2xl sm:rounded-3xl bg-blue-600/10 flex items-center justify-center text-blue-600 mb-4 sm:mb-8 animate-bounce-slow">
        <svg className="w-7 h-7 sm:w-10 sm:h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
          />
        </svg>
      </div>
      <h2 className="text-xl sm:text-3xl font-extrabold text-zinc-800 dark:text-white mb-2 tracking-tight text-center">
        How can I help you today?
      </h2>
      <p className="text-sm sm:text-base text-zinc-500 dark:text-zinc-400 mb-6 sm:mb-12 text-center max-w-lg leading-relaxed px-2">
        Choose an example below to see the agent in action with voice, tools, and real-time streaming.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 w-full">
        {examples.map((item, idx) => (
          <button
            key={idx}
            onClick={() => {
              onAgentChange(item.agent as AgentProfileKey);
              onSendMessage(item.prompt);
            }}
            className="p-4 sm:p-5 text-left rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-blue-500 hover:shadow-xl hover:shadow-blue-500/5 transition-all duration-300 group"
          >
            <div className="font-bold text-zinc-800 dark:text-zinc-100 mb-1 flex items-center justify-between">
              {item.title}
              <span className="p-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 group-hover:bg-blue-500 group-hover:text-white transition-colors">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </span>
            </div>
            <div className="text-xs text-zinc-500 dark:text-zinc-400">{item.desc}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
