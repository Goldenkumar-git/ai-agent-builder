"use client";

import { LogEntry } from "@/lib/types";
import { Search, Brain, Wrench, BarChart3, MessageSquare, Info, X } from "lucide-react";

interface ObservabilityPanelProps {
  lastLatency: number | null;
  activeLogs: LogEntry[];
  isOpen: boolean;
  onClose: () => void;
}

export default function ObservabilityPanel({ lastLatency, activeLogs, isOpen, onClose }: ObservabilityPanelProps) {
  return (
    <>
      {/* Desktop: always-visible inline panel */}
      <aside className="hidden lg:flex w-96 border-l border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex-col overflow-hidden">
        <PanelContent lastLatency={lastLatency} activeLogs={activeLogs} />
      </aside>

      {/* Mobile/Tablet: overlay panel */}
      {isOpen && (
        <>
          <div
            className="mobile-backdrop lg:hidden"
            onClick={onClose}
          />
          <aside
            className="fixed inset-y-0 right-0 z-50 w-[85vw] max-w-[400px] animate-slide-right lg:hidden border-l border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex flex-col overflow-hidden shadow-2xl"
          >
            <div className="p-4 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center">
              <h2 className="font-bold text-sm uppercase tracking-widest text-zinc-500">Observability</h2>
              <button
                onClick={onClose}
                className="p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors text-zinc-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <PanelContent lastLatency={lastLatency} activeLogs={activeLogs} />
          </aside>
        </>
      )}
    </>
  );
}

function PanelContent({ lastLatency, activeLogs }: { lastLatency: number | null; activeLogs: LogEntry[] }) {
  return (
    <>
      <div className="p-4 sm:p-6 border-b border-zinc-200 dark:border-zinc-800 lg:block hidden">
        <h2 className="font-bold text-sm uppercase tracking-widest text-zinc-500">Observability</h2>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {/* Latency Stats */}
        <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800">
          <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-2">
            Internal Metrics
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-mono font-bold text-blue-500">
              {lastLatency ? `${(lastLatency / 1000).toFixed(2)}s` : "--"}
            </span>
            <span className="text-xs text-zinc-500 italic">Avg. latency</span>
          </div>
        </div>

        {/* Flow Logs */}
        <div className="space-y-4">
          <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider flex items-center justify-between">
            Live Flow Logs
            {activeLogs.length > 0 && (
              <span className="text-[10px] bg-green-100 dark:bg-green-950 text-green-600 px-1.5 py-0.5 rounded">
                Active
              </span>
            )}
          </label>

          <div className="space-y-3">
            {activeLogs.length === 0 ? (
              <div className="flex flex-col items-center text-center py-12 border-2 border-dashed border-zinc-100 dark:border-zinc-800 rounded-2xl">
                <Search className="w-6 h-6 mb-2 text-zinc-300 dark:text-zinc-700" />
                <div className="text-xs text-zinc-400 italic">
                  Send a message to see
                  <br />
                  internal agent logs
                </div>
              </div>
            ) : (
              activeLogs.map((log, i) => {
                let stepIcon = <Info className="w-2.5 h-2.5" />;
                let stepColor = "bg-blue-500";
                let stepLabel = log.step;

                if (log.type === "thought") {
                  stepIcon = <Brain className="w-2.5 h-2.5" />;
                  stepColor = "bg-purple-500";
                }
                if (log.type === "tool_call") {
                  stepIcon = <Wrench className="w-2.5 h-2.5" />;
                  stepColor = "bg-yellow-500";
                  stepLabel = "Action Required";
                }
                if (log.type === "tool_result") {
                  stepIcon = <BarChart3 className="w-2.5 h-2.5" />;
                  stepColor = "bg-green-500";
                  stepLabel = "Data Retrieved";
                }
                if (log.type === "response") {
                  stepIcon = <MessageSquare className="w-2.5 h-2.5" />;
                  stepColor = "bg-blue-500";
                  stepLabel = "Final Output";
                }

                return (
                  <div
                    key={i}
                    className="relative pl-6 pb-6 border-l border-zinc-200 dark:border-zinc-800 last:pb-0"
                  >
                    <div
                      className={`absolute left-0 top-0 -translate-x-1/2 w-4 h-4 rounded-full border-2 border-white dark:border-zinc-900 flex items-center justify-center text-[8px] text-white shadow-sm ${stepColor}`}
                    >
                      {stepIcon}
                    </div>
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="text-[11px] font-bold uppercase tracking-tight text-zinc-900 dark:text-zinc-100 bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded">
                        {stepLabel}
                      </div>
                      <div className="text-[9px] font-mono text-zinc-400">
                        {new Date(log.timestamp).toLocaleTimeString([], {
                          hour12: false,
                          hour: "2-digit",
                          minute: "2-digit",
                          second: "2-digit",
                        })}
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-950/50 border border-zinc-200 dark:border-zinc-800 text-[11px] font-mono overflow-hidden break-all shadow-sm group hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors">
                      {typeof log.content === "string" ? (
                        <div className="whitespace-pre-wrap leading-relaxed">{log.content}</div>
                      ) : (
                        <pre className="mt-1 text-blue-600 dark:text-blue-400">
                          {JSON.stringify(log.content, null, 2)}
                        </pre>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </>
  );
}
