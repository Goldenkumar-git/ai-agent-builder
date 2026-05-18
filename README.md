# Voice Agent Studio

A developer-focused AI voice agent playground inspired by [Vapi](https://vapi.ai). Build, test, and iterate on voice-powered AI agents with real-time streaming, tool orchestration, and full flow observability — all in the browser.

## What It Does

Voice Agent Studio gives you a local playground to prototype voice AI agents without deploying anything. You configure an agent persona, wire up tools, and interact via text or voice — watching the agent's internal reasoning in real time.

```
┌──────────────┬──────────────┬───────────────────────────┬──────────────┐
│   Sessions   │    Agent     │       Chat Area           │ Observability│
│   Sidebar    │   Config     │                           │    Panel     │
│              │              │  ┌─────────────────────┐  │              │
│  • Chat 1    │  Profile     │  │ User:  "Weather?"   │  │  Latency     │
│  • Chat 2    │  Model       │  │ Agent: "Sunny, 22°" │  │  Flow Logs   │
│  • Chat 3    │  Temperature │  │        ▌ (streaming) │  │  Tool Calls  │
│              │  Prompt      │  └─────────────────────┘  │  Reasoning   │
│  [+ New]     │  Tools       │                           │              │
│              │  Voice       │  [  Type or speak...  🎤] │              │
└──────────────┴──────────────┴───────────────────────────┴──────────────┘
```

## Features

### Agent System
- **4 built-in personas** — Helpful Assistant, Sales Agent, Support Agent, Comedian
- **Custom system prompts** — full control over agent behavior
- **Model selection** — GPT-4o, GPT-4o Mini, GPT-4 Turbo
- **Temperature control** — tune creativity vs precision

### Voice
- **Speech-to-Text** — browser-native speech recognition (Web Speech API)
- **Text-to-Speech** — sentence-by-sentence streaming TTS for natural pacing
- **Voice Mode** — hands-free conversational loop (listen → respond → listen)

### Tool Orchestration
- **Pluggable tool registry** — define tools with schema + handler in one place
- **Built-in tools** — Calculator, Weather, Time, Search (mock)
- **LLM-driven tool selection** — the agent decides when and which tool to use
- **Two-pass architecture** — tool call → execution → synthesized response

### Developer Experience
- **Real-time streaming** — token-by-token response rendering with cursor animation
- **Flow observability** — live timeline of internal steps (thinking, tool calls, results)
- **Latency tracking** — per-request timing metrics
- **Multi-session management** — create, switch, and delete chat sessions
- **Full persistence** — conversations and config saved to `localStorage`

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| LLM | OpenAI API (GPT-4o family) |
| Voice | Web Speech API (`webkitSpeechRecognition`, `speechSynthesis`) |
| Styling | Tailwind CSS 4 |
| Icons | Lucide React |
| Persistence | localStorage |

## Project Structure

```
vapi-app/
├── app/
│   ├── api/chat/route.ts       # Streaming chat API endpoint
│   ├── layout.tsx               # Root layout with metadata
│   ├── page.tsx                 # Main page — state + orchestration
│   └── globals.css              # Global styles and animations
├── agent/
│   ├── agent.ts                 # Core agent loop (streaming + legacy)
│   ├── registry.ts              # Tool registry (schema + handlers)
│   └── runner.ts                # Tool execution engine
├── components/
│   ├── SessionSidebar.tsx       # Session management sidebar
│   ├── AgentConfigPanel.tsx     # Agent configuration panel
│   ├── ObservabilityPanel.tsx   # Flow logs + metrics panel
│   ├── EmptyState.tsx           # Welcome screen with examples
│   ├── ChatBox.tsx              # Input with voice controls
│   └── MessageList.tsx          # Message rendering with streaming
├── lib/
│   └── types.ts                 # Shared TypeScript interfaces
└── package.json
```

## Getting Started

### Prerequisites

- Node.js 18+
- An [OpenAI API key](https://platform.openai.com/api-keys)

### Setup

```bash
# Clone the repository
git clone <repo-url>
cd vapi-app

# Install dependencies
npm install

# Configure environment
cp .env.local.example .env.local
# Add your OpenAI API key to .env.local:
#   OPENAI_API_KEY=sk-...

# Start the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to start.

### Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `OPENAI_API_KEY` | Yes | Your OpenAI API key |

## Adding Tools

Tools are defined in `agent/registry.ts`. Each tool has a name, description, JSON schema for parameters, and a handler function:

```typescript
// agent/registry.ts
export const toolRegistry: Record<string, Tool> = {
  myTool: {
    name: "myTool",
    description: "What this tool does",
    parameters: {
      type: "object",
      properties: {
        input: { type: "string", description: "The input value" }
      },
      required: ["input"]
    },
    handler: ({ input }) => {
      return { result: `Processed: ${input}` };
    }
  }
};
```

The agent automatically discovers registered tools and decides when to use them based on the conversation context.

## Architecture

```
User Input → API Route → Agent Loop → OpenAI (streaming)
                              │
                    Tool Detection (JSON parse)
                              │
                    Tool Registry → Handler
                              │
                    Follow-up LLM Call → Streamed Response
```

The agent uses a two-pass architecture:
1. **First pass** — LLM decides whether to call a tool or respond directly
2. **Second pass** — if a tool was called, the result is fed back to the LLM for a natural-language synthesis

## License

MIT
