"use client";

import { AGENT_PROFILES, AgentProfileKey } from "@/lib/types";
import { toolRegistry } from "@/agent/registry";
import { Bot, Briefcase, Headphones, Laugh, Calculator, Cloud, Volume2, X } from "lucide-react";
import { ReactNode } from "react";

const AGENT_ICONS: Record<string, ReactNode> = {
  helpful: <Bot className="w-5 h-5" />,
  sales: <Briefcase className="w-5 h-5" />,
  support: <Headphones className="w-5 h-5" />,
  funny: <Laugh className="w-5 h-5" />,
};

interface AgentConfigPanelProps {
  isOpen: boolean;
  onClose: () => void;
  activeAgent: AgentProfileKey;
  onAgentChange: (key: AgentProfileKey) => void;
  model: string;
  onModelChange: (model: string) => void;
  temperature: number;
  onTemperatureChange: (temp: number) => void;
  systemPrompt: string;
  onSystemPromptChange: (prompt: string) => void;
  enabledTools: string[];
  onEnabledToolsChange: (tools: string[]) => void;
  autoSpeak: boolean;
  onAutoSpeakToggle: () => void;
  isSpeaking: boolean;
  onClearChat: () => void;
}

export default function AgentConfigPanel({
  isOpen,
  onClose,
  activeAgent,
  onAgentChange,
  model,
  onModelChange,
  temperature,
  onTemperatureChange,
  systemPrompt,
  onSystemPromptChange,
  enabledTools,
  onEnabledToolsChange,
  autoSpeak,
  onAutoSpeakToggle,
  isSpeaking,
  onClearChat,
}: AgentConfigPanelProps) {
  if (!isOpen) return null;

  return (
    <>
      {/* Mobile backdrop */}
      <div
        className="mobile-backdrop lg:hidden"
        onClick={onClose}
      />

      <aside
        className={`
          fixed inset-y-0 left-0 z-50 w-[85vw] max-w-[360px] animate-slide-left
          lg:relative lg:z-10 lg:w-80 lg:animate-none
          transition-all duration-300 border-r border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex flex-col overflow-hidden
        `}
      >
        <div className="p-4 sm:p-6 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center">
          <h2 className="font-bold text-sm uppercase tracking-widest text-zinc-500">
            Agent Configuration
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors text-zinc-400 lg:hidden"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 p-4 space-y-5 overflow-y-auto">
          {/* Agent Profiles */}
          <div className="space-y-3">
            <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider flex items-center justify-between">
              Agent Profile
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(AGENT_PROFILES) as AgentProfileKey[]).map((key) => (
                <button
                  key={key}
                  onClick={() => onAgentChange(key)}
                  className={`relative flex flex-col items-center justify-center p-3 text-center rounded-xl transition-all duration-300 group ${
                    activeAgent === key
                      ? "bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 ring-1 ring-blue-500/30 shadow-sm"
                      : "bg-transparent hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 dark:text-zinc-400"
                  }`}
                >
                  <div
                    className={`mb-2 group-hover:scale-110 transition-transform ${
                      activeAgent === key ? "text-blue-600 dark:text-blue-400" : "text-zinc-400"
                    }`}
                  >
                    {AGENT_ICONS[key]}
                  </div>
                  <div
                    className={`text-[10px] font-bold truncate ${
                      activeAgent === key
                        ? "text-blue-600 dark:text-blue-400"
                        : "text-zinc-500 dark:text-zinc-400"
                    }`}
                  >
                    {AGENT_PROFILES[key].name}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Model Selection */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
              Model Selection
            </label>
            <select
              value={model}
              onChange={(e) => onModelChange(e.target.value)}
              className="w-full p-2.5 text-sm rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all appearance-none cursor-pointer"
            >
              <option value="gpt-5-nano">GPT-5 Nano (Experimental)</option>
              <option value="gpt-4o">GPT-4o</option>
              <option value="gpt-4o-mini">GPT-4o Mini</option>
              <option value="gpt-4-turbo">GPT-4 Turbo</option>
            </select>
          </div>

          {/* Tool Registry */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
              Available Tools
            </label>
            <div className="space-y-1">
              <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800/50 transition-colors cursor-default text-xs">
                <span className="w-6 h-6 flex items-center justify-center bg-zinc-100 dark:bg-zinc-800/50 text-zinc-500 dark:text-zinc-400 rounded">
                  <Calculator className="w-3.5 h-3.5" />
                </span>
                <div className="flex-1">
                  <div className="font-bold">calculator</div>
                </div>
              </div>
              <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800/50 transition-colors cursor-default text-xs">
                <span className="w-6 h-6 flex items-center justify-center bg-zinc-100 dark:bg-zinc-800/50 text-zinc-500 dark:text-zinc-400 rounded">
                  <Cloud className="w-3.5 h-3.5" />
                </span>
                <div className="flex-1">
                  <div className="font-bold">weather</div>
                </div>
              </div>
            </div>
          </div>

          {/* Temperature Control */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
                Temperature
              </label>
              <span className="text-xs font-mono text-blue-500">{temperature.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min="0"
              max="2"
              step="0.1"
              value={temperature}
              onChange={(e) => onTemperatureChange(parseFloat(e.target.value))}
              className="w-full h-1.5 bg-zinc-200 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
            <div className="flex justify-between text-[10px] text-zinc-400 font-medium">
              <span>Precise</span>
              <span>Balanced</span>
              <span>Creative</span>
            </div>
          </div>

          {/* System Prompt */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
              System Prompt
            </label>
            <textarea
              value={systemPrompt}
              onChange={(e) => onSystemPromptChange(e.target.value)}
              className="w-full h-32 sm:h-40 p-3 text-sm rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 focus:outline-none focus:ring-2 focus:ring-blue-500/50 resize-none transition-all"
              placeholder="Define agent behavior..."
            />
          </div>

          {/* System Tools */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest px-1">
              System Tools
            </h3>
            <div className="space-y-2">
              {Object.values(toolRegistry).map((tool) => (
                <label
                  key={tool.name}
                  className="flex items-start gap-3 p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:border-blue-500 dark:hover:border-blue-500 transition-all cursor-pointer group bg-zinc-50/50 dark:bg-zinc-800/30"
                >
                  <div className="relative flex items-center mt-0.5">
                    <input
                      type="checkbox"
                      checked={enabledTools.includes(tool.name)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          onEnabledToolsChange([...enabledTools, tool.name]);
                        } else {
                          onEnabledToolsChange(enabledTools.filter((t) => t !== tool.name));
                        }
                      }}
                      className="w-4 h-4 rounded border-zinc-300 text-blue-600 focus:ring-blue-500 transition-all cursor-pointer"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-bold text-zinc-700 dark:text-zinc-200 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors uppercase tracking-tight flex items-center justify-between">
                      {tool.name}
                      {enabledTools.includes(tool.name) && (
                        <span className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-sm animate-pulse" />
                      )}
                    </div>
                    <p className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5 line-clamp-2 leading-relaxed">
                      {tool.description}
                    </p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Clear Conversation */}
          <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800">
            <button
              onClick={onClearChat}
              className="w-full py-2.5 px-4 text-xs font-bold uppercase tracking-wider text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg transition-colors border border-red-200 dark:border-red-900/50"
            >
              Clear Conversation
            </button>
          </div>

          {/* Voice Settings */}
          <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 space-y-4">
            <div className="flex items-center justify-between p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 transition-all hover:border-blue-500/50">
              <div className="flex items-center gap-3">
                <Volume2
                  className={`w-5 h-5 ${isSpeaking ? "animate-pulse text-blue-500" : "text-zinc-400"}`}
                />
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-tight">Auto-speak</div>
                  <div className="text-[9px] text-zinc-500">Read responses aloud</div>
                </div>
              </div>
              <button
                onClick={onAutoSpeakToggle}
                className={`w-10 h-5 rounded-full transition-colors relative ${
                  autoSpeak ? "bg-blue-600" : "bg-zinc-300 dark:bg-zinc-700"
                }`}
              >
                <div
                  className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${
                    autoSpeak ? "right-1" : "left-1"
                  }`}
                />
              </button>
            </div>
            {isSpeaking && (
              <div className="flex items-center justify-center gap-1.5 p-2 rounded-lg bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 text-[10px] font-medium animate-pulse">
                <span>Speaking response...</span>
                <div className="flex gap-0.5 items-end h-2.5">
                  <div className="w-0.5 bg-blue-500 animate-[bounce_0.8s_infinite]" />
                  <div className="w-0.5 bg-blue-500 animate-[bounce_1s_infinite]" />
                  <div className="w-0.5 bg-blue-500 animate-[bounce_1.2s_infinite]" />
                </div>
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
