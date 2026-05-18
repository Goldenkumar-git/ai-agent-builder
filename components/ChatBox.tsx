"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Mic, Radio } from "lucide-react";

interface ChatBoxProps {
  onSend: (message: string) => void;
  isLoading: boolean;
  voiceMode: boolean;
  onVoiceModeToggle: () => void;
  isSpeaking: boolean;
  triggerListenAfterSpeak: boolean;
  onListenTriggered: () => void;
}

export default function ChatBox({ 
  onSend, 
  isLoading, 
  voiceMode, 
  onVoiceModeToggle, 
  isSpeaking,
  triggerListenAfterSpeak,
  onListenTriggered,
}: ChatBoxProps) {
  const [input, setInput] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [interimText, setInterimText] = useState("");
  const recognitionRef = useRef<any>(null);
  const silenceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Initialize Speech Recognition once
  useEffect(() => {
    if (typeof window === "undefined") return;
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event: any) => {
      let interim = "";
      let final = "";

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          final += event.results[i][0].transcript;
        } else {
          interim += event.results[i][0].transcript;
        }
      }

      if (final) {
        setInput((prev) => prev + (prev ? " " : "") + final);
        setInterimText("");
      } else {
        setInterimText(interim);
      }
    };

    recognition.onerror = (event: any) => {
      console.error("Speech recognition error:", event.error);
      if (event.error !== "aborted") {
        setIsListening(false);
      }
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;

    return () => {
      recognition.stop();
    };
  }, []);

  // Voice-mode auto-send: after 1.5s silence with content, auto-submit
  useEffect(() => {
    if (!voiceMode || !isListening) return;

    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);

    // Only set timer when we have content and no interim text (user paused)
    if (input.trim() && !interimText) {
      silenceTimerRef.current = setTimeout(() => {
        if (input.trim() && !isLoading) {
          onSend(input.trim());
          setInput("");
          setInterimText("");
          recognitionRef.current?.stop();
          setIsListening(false);
        }
      }, 1500);
    }

    return () => {
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    };
  }, [input, interimText, voiceMode, isListening, isLoading, onSend]);

  // In voice mode, restart listening after agent finishes speaking
  useEffect(() => {
    if (triggerListenAfterSpeak && voiceMode && !isLoading && !isListening) {
      const timer = setTimeout(() => {
        startListening();
        onListenTriggered();
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [triggerListenAfterSpeak, voiceMode, isLoading, isListening]);

  // Auto-start mic when voice mode is enabled
  useEffect(() => {
    if (voiceMode && !isListening && !isLoading && recognitionRef.current) {
      startListening();
    } else if (!voiceMode && isListening && interimText === "") {
      stopListening();
    }
  }, [voiceMode, isListening, isLoading, interimText]);

  const startListening = useCallback(() => {
    if (!recognitionRef.current) {
      alert("Speech recognition is not supported in this browser.");
      return;
    }
    try {
      recognitionRef.current.start();
      setIsListening(true);
      setInterimText("");
    } catch (error) {
      console.error("Failed to start speech recognition:", error);
    }
  }, []);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
    setIsListening(false);
    setInterimText("");
  }, []);

  const toggleListening = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    onSend(input);
    setInput("");
    setInterimText("");
    if (isListening) {
      stopListening();
    }
  };

  const displayValue = interimText ? input + (input ? " " : "") + interimText : input;

  return (
    <div className="p-2 sm:p-4 border-t bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md border-zinc-200 dark:border-zinc-800">
      {/* Speaking Indicator */}
      {isSpeaking && (
        <div className="flex items-center justify-center gap-2 mb-3 py-2 px-4 rounded-xl bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-200/50 dark:border-blue-800/50 mx-auto max-w-4xl animate-in fade-in duration-300">
          <div className="flex gap-[3px] items-end h-4">
            <div className="w-[3px] bg-blue-500 rounded-full animate-[soundwave_0.6s_ease-in-out_infinite]" style={{ height: '8px' }}></div>
            <div className="w-[3px] bg-blue-500 rounded-full animate-[soundwave_0.6s_ease-in-out_infinite_0.1s]" style={{ height: '14px' }}></div>
            <div className="w-[3px] bg-blue-500 rounded-full animate-[soundwave_0.6s_ease-in-out_infinite_0.2s]" style={{ height: '10px' }}></div>
            <div className="w-[3px] bg-purple-500 rounded-full animate-[soundwave_0.6s_ease-in-out_infinite_0.3s]" style={{ height: '16px' }}></div>
            <div className="w-[3px] bg-purple-500 rounded-full animate-[soundwave_0.6s_ease-in-out_infinite_0.15s]" style={{ height: '12px' }}></div>
          </div>
          <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">Agent is speaking...</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="relative flex items-center max-w-4xl mx-auto gap-1.5 sm:gap-3">
        {/* Mic Button */}
        <button
          type="button"
          onClick={toggleListening}
          className={`p-2 sm:p-3 rounded-xl transition-all duration-300 flex items-center justify-center ${
            isListening 
              ? "bg-red-500 text-white shadow-lg shadow-red-500/30 scale-110" 
              : "bg-zinc-100 dark:bg-zinc-800 text-zinc-500 hover:bg-zinc-200 dark:hover:bg-zinc-700 hover:scale-105"
          }`}
          title={isListening ? "Stop Listening" : "Start Listening"}
        >
          {isListening ? (
            <div className="flex gap-[2px] items-center h-5">
              <div className="w-[3px] bg-white rounded-full animate-[soundwave_0.5s_ease-in-out_infinite]" style={{ height: '6px' }}></div>
              <div className="w-[3px] bg-white rounded-full animate-[soundwave_0.5s_ease-in-out_infinite_0.15s]" style={{ height: '14px' }}></div>
              <div className="w-[3px] bg-white rounded-full animate-[soundwave_0.5s_ease-in-out_infinite_0.3s]" style={{ height: '8px' }}></div>
              <div className="w-[3px] bg-white rounded-full animate-[soundwave_0.5s_ease-in-out_infinite_0.1s]" style={{ height: '12px' }}></div>
            </div>
          ) : (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
            </svg>
          )}
        </button>

        {/* Voice Mode Toggle */}
        <button
          type="button"
          onClick={onVoiceModeToggle}
          className={`p-2 sm:p-3 rounded-xl transition-all duration-300 flex items-center justify-center text-xs font-bold uppercase tracking-tight whitespace-nowrap ${
            voiceMode
              ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg shadow-blue-500/30"
              : "bg-zinc-100 dark:bg-zinc-800 text-zinc-500 hover:bg-zinc-200 dark:hover:bg-zinc-700"
          }`}
          title={voiceMode ? "Disable Voice Mode" : "Enable Voice Mode (hands-free)"}
        >
          {voiceMode ? <><Radio className="w-4 h-4 sm:mr-1.5" /><span className="hidden sm:inline"> Voice</span></> : <Radio className="w-4 h-4" />}
        </button>

        <textarea
          ref={inputRef}
          rows={1}
          value={displayValue}
          onChange={(e) => {
            setInput(e.target.value);
            setInterimText("");
            e.target.style.height = "auto";
            e.target.style.height = `${e.target.scrollHeight}px`;
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSubmit(e);
            }
          }}
          placeholder={
            isLoading 
              ? "Agent is thinking..." 
              : isListening 
                ? "Listening... speak now" 
                : voiceMode 
                  ? "Voice mode on — click mic or type" 
                  : "Message Agent Playground (e.g., 'What is 15 + 27?')"
          }
          className={`flex-1 p-3 pr-12 sm:p-4 sm:pr-14 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 text-zinc-900 dark:text-zinc-100 transition-all resize-none max-h-48 text-sm sm:text-base ${
            isLoading ? "opacity-50 cursor-not-allowed" : ""
          } ${isListening ? "ring-2 ring-red-500/30 border-red-400 dark:border-red-600" : ""}`}
          disabled={isLoading}
        />
        
        <button
          type="submit"
          disabled={!input.trim() || isLoading}
          className="absolute right-3 p-2 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-all disabled:opacity-0 disabled:scale-95 active:scale-95 shadow-lg shadow-blue-600/20"
          aria-label="Send message"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
          </svg>
        </button>
      </form>
      <div className="flex justify-center items-center gap-4 mt-3">
        <p className="text-[10px] text-zinc-400 dark:text-zinc-600 font-medium uppercase tracking-widest">
          Powered by OpenAI • Voice Agent Studio
        </p>
      </div>
    </div>
  );
}
