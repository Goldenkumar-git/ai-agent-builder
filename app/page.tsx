"use client";

import { useState, useRef, useEffect } from "react";
import { Calculator, Cloud, Activity } from "lucide-react";

import { Message, LogEntry, Session, AGENT_PROFILES, AgentProfileKey, DEFAULT_TOOLS } from "@/lib/types";
import MessageList from "@/components/MessageList";
import ChatBox from "@/components/ChatBox";
import SessionSidebar from "@/components/SessionSidebar";
import AgentConfigPanel from "@/components/AgentConfigPanel";
import ObservabilityPanel from "@/components/ObservabilityPanel";
import EmptyState from "@/components/EmptyState";

export default function Home() {
  // --- Session State ---
  const [sessions, setSessions] = useState<Session[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);

  // --- Active Session State ---
  const [messages, setMessages] = useState<Message[]>([]);
  const [activeAgent, setActiveAgent] = useState<AgentProfileKey>("helpful");
  const [systemPrompt, setSystemPrompt] = useState(AGENT_PROFILES.helpful.prompt);
  const [model, setModel] = useState("gpt-5-nano");
  const [temperature, setTemperature] = useState(0.7);
  const [enabledTools, setEnabledTools] = useState<string[]>(DEFAULT_TOOLS);

  // --- UI State ---
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSessionSidebarOpen, setIsSessionSidebarOpen] = useState(false);
  const [isObservabilityOpen, setIsObservabilityOpen] = useState(false);
  const [activeLogs, setActiveLogs] = useState<LogEntry[]>([]);
  const [lastLatency, setLastLatency] = useState<number | null>(null);

  // --- Voice State ---
  const [autoSpeak, setAutoSpeak] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceMode, setVoiceMode] = useState(false);
  const [triggerListenAfterSpeak, setTriggerListenAfterSpeak] = useState(false);

  // --- Refs ---
  const readerRef = useRef<ReadableStreamDefaultReader | null>(null);
  const isInitialized = useRef(false);
  const speechQueueRef = useRef<string[]>([]);
  const isSpeakingRef = useRef(false);
  const sentenceBufferRef = useRef("");

  // =====================================================================
  // Session Persistence
  // =====================================================================

  useEffect(() => {
    try {
      const savedSessions = localStorage.getItem("vapi_playground_sessions");
      const lastSessionId = localStorage.getItem("vapi_playground_current_session_id");

      if (savedSessions) {
        const parsed = JSON.parse(savedSessions);
        setSessions(parsed);

        const lastSession = parsed.find((s: Session) => s.id === lastSessionId);
        if (lastSessionId && lastSession) {
          setCurrentSessionId(lastSessionId);
          loadSession(lastSession);
        } else if (parsed.length > 0) {
          setCurrentSessionId(parsed[0].id);
          loadSession(parsed[0]);
        } else {
          createNewSession();
        }
      } else {
        createNewSession();
      }
    } catch (e) {
      console.error("Failed to load sessions", e);
      if (sessions.length === 0) createNewSession();
    } finally {
      isInitialized.current = true;
    }
  }, []);

  useEffect(() => {
    if (!isInitialized.current) return;
    localStorage.setItem("vapi_playground_sessions", JSON.stringify(sessions));
    if (currentSessionId) {
      localStorage.setItem("vapi_playground_current_session_id", currentSessionId);
    }
  }, [sessions, currentSessionId]);

  useEffect(() => {
    if (!isInitialized.current || !currentSessionId) return;

    setSessions((prev) =>
      prev.map((s) => {
        if (s.id === currentSessionId) {
          let title = s.title;
          if ((title === "New Chat" || title === "") && messages.length > 0) {
            title = messages[0].content.slice(0, 30) + (messages[0].content.length > 30 ? "..." : "");
          }
          return { ...s, messages, agent: activeAgent, systemPrompt, model, temperature, autoSpeak, enabledTools, logs: activeLogs, lastLatency, title };
        }
        return s;
      })
    );
  }, [messages, activeAgent, systemPrompt, model, temperature, autoSpeak, enabledTools, activeLogs, lastLatency, currentSessionId]);

  // =====================================================================
  // Session Management
  // =====================================================================

  const loadSession = (session: Session) => {
    setMessages(session.messages);
    setActiveAgent(session.agent);
    setSystemPrompt(session.systemPrompt);
    setModel(session.model);
    setTemperature(session.temperature);
    setAutoSpeak(session.autoSpeak);
    setEnabledTools(session.enabledTools || DEFAULT_TOOLS);
    setActiveLogs(session.logs || []);
    setLastLatency(session.lastLatency ?? null);
    setCurrentSessionId(session.id);
  };

  const createNewSession = () => {
    const newSession: Session = {
      id: Date.now().toString(),
      title: "New Chat",
      messages: [],
      agent: "helpful",
      systemPrompt: AGENT_PROFILES.helpful.prompt,
      model: "gpt-5-nano",
      temperature: 0.7,
      autoSpeak: false,
      enabledTools: DEFAULT_TOOLS,
      logs: [],
      lastLatency: null,
      createdAt: Date.now(),
    };
    setSessions((prev) => [newSession, ...prev]);
    loadSession(newSession);
  };

  const deleteSession = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const newSessions = sessions.filter((s) => s.id !== id);
    setSessions(newSessions);
    if (currentSessionId === id) {
      if (newSessions.length > 0) {
        loadSession(newSessions[0]);
      } else {
        createNewSession();
      }
    }
  };

  // =====================================================================
  // Text-to-Speech
  // =====================================================================

  const speakSentence = (sentence: string) => {
    if (typeof window === "undefined" || !sentence.trim()) return;
    speechQueueRef.current.push(sentence.trim());
    processQueue();
  };

  const processQueue = () => {
    if (isSpeakingRef.current || speechQueueRef.current.length === 0) return;
    const next = speechQueueRef.current.shift();
    if (!next) return;

    isSpeakingRef.current = true;
    setIsSpeaking(true);

    const utterance = new SpeechSynthesisUtterance(next);
    utterance.rate = 1.05;
    utterance.pitch = 1.0;

    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find((v) => v.name.includes("Google") || v.name.includes("Natural") || v.lang === "en-US");
    if (preferredVoice) utterance.voice = preferredVoice;

    utterance.onend = () => {
      isSpeakingRef.current = false;
      if (speechQueueRef.current.length > 0) {
        processQueue();
      } else {
        setIsSpeaking(false);
        if (voiceMode) setTriggerListenAfterSpeak(true);
      }
    };
    utterance.onerror = () => {
      isSpeakingRef.current = false;
      if (speechQueueRef.current.length > 0) {
        processQueue();
      } else {
        setIsSpeaking(false);
      }
    };

    window.speechSynthesis.speak(utterance);
  };

  const cancelSpeech = () => {
    speechQueueRef.current = [];
    isSpeakingRef.current = false;
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  // =====================================================================
  // Agent Change
  // =====================================================================

  const handleAgentChange = (agentKey: AgentProfileKey) => {
    setActiveAgent(agentKey);
    setSystemPrompt(AGENT_PROFILES[agentKey].prompt);
  };

  // =====================================================================
  // Chat / Streaming
  // =====================================================================

  const handleSendMessage = async (content: string) => {
    if (isLoading || !content.trim()) return;

    const userMessage: Message = { role: "user", content };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setIsLoading(true);
    setActiveLogs([]);

    if (typeof window !== "undefined") cancelSpeech();
    sentenceBufferRef.current = "";

    const assistantMessage: Message = { role: "assistant", content: "", logs: [] };
    setMessages([...newMessages, assistantMessage]);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMessages, systemPrompt, model, temperature, enabledTools }),
      });

      if (!response.body) throw new Error("No response body");
      const reader = response.body.getReader();
      readerRef.current = reader;
      const decoder = new TextDecoder();
      let assistantContent = "";
      let currentLogs: LogEntry[] = [];
      let toolUsed = "";
      let buffer = "";
      const startTime = Date.now();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          const trimmedLine = line.trim();
          if (!trimmedLine || !trimmedLine.startsWith("data: ")) continue;

          const rawData = trimmedLine.slice(6);
          if (rawData === "[DONE]") continue;

          try {
            const data = JSON.parse(rawData);

            if (data.type === "token") {
              assistantContent += data.content;
              setMessages((prev) => {
                const updated = [...prev];
                if (updated.length > 0) updated[updated.length - 1].content = assistantContent;
                return updated;
              });

              if (autoSpeak || voiceMode) {
                sentenceBufferRef.current += data.content;
                const sentenceMatch = sentenceBufferRef.current.match(/^([\s\S]*?[.!?\n])\s*([\s\S]*)$/);
                if (sentenceMatch) {
                  speakSentence(sentenceMatch[1]);
                  sentenceBufferRef.current = sentenceMatch[2] || "";
                }
              }
            } else if (data.type === "log") {
              const newLog: LogEntry = { step: data.step, type: data.logType, content: data.content, timestamp: Date.now() };
              currentLogs = [...currentLogs, newLog];
              setActiveLogs(currentLogs);
              setMessages((prev) => {
                const updated = [...prev];
                if (updated.length > 0) updated[updated.length - 1].logs = currentLogs;
                return updated;
              });
            } else if (data.type === "tool") {
              toolUsed = data.name;
              setMessages((prev) => {
                const updated = [...prev];
                if (updated.length > 0) updated[updated.length - 1].toolUsed = toolUsed;
                return updated;
              });
            } else if (data.type === "error") {
              throw new Error(data.message);
            }
          } catch (e) {
            console.error("Error parsing stream chunk:", e);
          }
        }
      }

      const latency = Date.now() - startTime;
      setLastLatency(latency);
      setMessages((prev) => {
        const updated = [...prev];
        if (updated.length > 0) updated[updated.length - 1].latency = latency;
        return updated;
      });

      if ((autoSpeak || voiceMode) && sentenceBufferRef.current.trim()) {
        speakSentence(sentenceBufferRef.current);
        sentenceBufferRef.current = "";
      }
    } catch (error: any) {
      console.error("Fetch error:", error);
      setMessages((prev) => {
        const updated = [...prev];
        const last = updated[updated.length - 1];
        if (last && last.role === "assistant") {
          last.content = "Error: " + (error.message || "Failed to connect to API");
        }
        return updated;
      });
    } finally {
      setIsLoading(false);
      readerRef.current = null;
    }
  };

  const handleCancel = () => {
    if (readerRef.current) {
      readerRef.current.cancel();
      readerRef.current = null;
      setIsLoading(false);
      setMessages((prev) => {
        const updated = [...prev];
        const last = updated[updated.length - 1];
        if (last.role === "assistant") last.content += " [Interrupted]";
        return updated;
      });
    }
    if (typeof window !== "undefined") cancelSpeech();
  };

  const clearChat = () => {
    setMessages([]);
    setActiveLogs([]);
    setLastLatency(null);
  };

  // =====================================================================
  // Render
  // =====================================================================

  return (
    <div className="flex h-screen bg-zinc-50 dark:bg-zinc-950 font-sans text-zinc-900 dark:text-zinc-100 overflow-hidden">
      {/* Session Sidebar (Far Left) */}
      <SessionSidebar
        isOpen={isSessionSidebarOpen}
        onClose={() => setIsSessionSidebarOpen(false)}
        sessions={sessions}
        currentSessionId={currentSessionId}
        onSelectSession={(session) => {
          loadSession(session);
          setIsSessionSidebarOpen(false);
        }}
        onNewSession={() => {
          createNewSession();
          setIsSessionSidebarOpen(false);
        }}
        onDeleteSession={deleteSession}
      />

      {/* Agent Config Sidebar */}
      <AgentConfigPanel
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        activeAgent={activeAgent}
        onAgentChange={handleAgentChange}
        model={model}
        onModelChange={setModel}
        temperature={temperature}
        onTemperatureChange={setTemperature}
        systemPrompt={systemPrompt}
        onSystemPromptChange={setSystemPrompt}
        enabledTools={enabledTools}
        onEnabledToolsChange={setEnabledTools}
        autoSpeak={autoSpeak}
        onAutoSpeakToggle={() => {
          setAutoSpeak(!autoSpeak);
          if (autoSpeak && typeof window !== "undefined") {
            window.speechSynthesis.cancel();
            setIsSpeaking(false);
          }
        }}
        isSpeaking={isSpeaking}
        onClearChat={clearChat}
      />

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col relative min-w-0">
        <header className="h-14 sm:h-16 flex items-center justify-between px-3 sm:px-6 border-b border-zinc-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md z-10">
          <div className="flex items-center gap-2 sm:gap-3">
            {!isSessionSidebarOpen && (
              <button
                onClick={() => setIsSessionSidebarOpen(true)}
                className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors border border-zinc-200 dark:border-zinc-800 shadow-sm"
                title="Open Sessions"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            )}
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
              title="Toggle Configuration"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <h1 className="font-bold text-base sm:text-lg tracking-tight">
              Agent Playground{" "}
              <span className="text-xs font-medium text-blue-500 bg-blue-50 dark:bg-blue-950/40 px-2 py-0.5 rounded-full ml-1 sm:ml-2">
                PRO
              </span>
            </h1>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Mobile Observability Toggle */}
            <button
              onClick={() => setIsObservabilityOpen(!isObservabilityOpen)}
              className="lg:hidden p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors border border-zinc-200 dark:border-zinc-800"
              title="Toggle Observability"
            >
              <Activity className="w-4 h-4 text-zinc-500" />
            </button>
            <div className={`w-2 h-2 rounded-full ${isLoading ? "bg-yellow-500 animate-pulse" : "bg-green-500"}`} />
            <span className="text-xs font-medium text-zinc-500 uppercase tracking-wider hidden sm:inline">
              {isLoading ? "Processing" : "Ready"}
            </span>
          </div>
        </header>

        <div className="flex-1 overflow-hidden relative flex flex-col">
          {messages.length === 0 ? (
            <EmptyState onAgentChange={handleAgentChange} onSendMessage={handleSendMessage} />
          ) : (
            <MessageList messages={messages} isLoading={isLoading} isStreaming={!!readerRef.current} />
          )}
        </div>

        <div className="max-w-4xl mx-auto w-full px-3 sm:px-6 mb-2">
          {isLoading && (
            <div className="flex justify-center mb-4">
              <button
                onClick={handleCancel}
                className="flex items-center gap-2 px-4 py-2 rounded-full bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 text-xs font-bold border border-red-200 dark:border-red-900/50 hover:bg-red-100 dark:hover:bg-red-950/50 transition-all active:scale-95 shadow-sm"
              >
                <div className="w-2 h-2 bg-red-500 rounded-sm" />
                Stop Generating
              </button>
            </div>
          )}
          <div className="flex items-center gap-2 mb-2 overflow-x-auto">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest whitespace-nowrap">Quick Demo:</span>
            <button
              onClick={() => handleSendMessage("What is 15 + 27?")}
              className="text-[10px] px-2.5 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Calculator className="w-3 h-3 text-blue-500" /> Test Calculator
            </button>
            <button
              onClick={() => handleSendMessage("What's the weather in London?")}
              className="text-[10px] px-2.5 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Cloud className="w-3 h-3 text-blue-500" /> Test Weather
            </button>
          </div>
          <ChatBox
            onSend={handleSendMessage}
            isLoading={isLoading}
            voiceMode={voiceMode}
            onVoiceModeToggle={() => {
              const newVoiceMode = !voiceMode;
              setVoiceMode(newVoiceMode);
              if (newVoiceMode) setAutoSpeak(true);
            }}
            isSpeaking={isSpeaking}
            triggerListenAfterSpeak={triggerListenAfterSpeak}
            onListenTriggered={() => setTriggerListenAfterSpeak(false)}
          />
        </div>
      </main>

      {/* Observability Panel */}
      <ObservabilityPanel lastLatency={lastLatency} activeLogs={activeLogs} isOpen={isObservabilityOpen} onClose={() => setIsObservabilityOpen(false)} />
    </div>
  );
}
