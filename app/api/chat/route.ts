import { runAgentStream } from "@/agent/agent";

export async function POST(req: Request) {
  try {
    const { messages, systemPrompt, model, temperature, enabledTools } = await req.json();

    const stream = await runAgentStream(messages, {
      systemPrompt,
      model,
      temperature,
      enabledTools,
      addLog: (step, type, content) => {
        // Standard logs still kept for internal tracking if needed
        console.log(`[LOG] ${step}:`, content);
      }
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        "Connection": "keep-alive",
      },
    });
  } catch (error: any) {
    console.error("Chat API Error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}

