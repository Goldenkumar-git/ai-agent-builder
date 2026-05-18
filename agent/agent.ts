import OpenAI from "openai";
import { getToolList } from "./registry";
import { runTool } from "./runner";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

interface AgentConfig {
  systemPrompt: string;
  model: string;
  temperature: number;
  enabledTools?: string[];
  addLog: (step: string, type: string, content: any) => void;
}

/**
 * Core agent orchestration loop with streaming support.
 */
export async function runAgentStream(
  messages: any[],
  { systemPrompt, model, temperature, enabledTools, addLog }: AgentConfig
) {
  const modelName = model === "gpt-5-nano" ? "gpt-4o-mini" : model;
  const encoder = new TextEncoder();
  const allTools = getToolList();
  const tools = enabledTools ? allTools.filter(t => enabledTools.includes(t.name)) : allTools;
  
  const toolInstructions = `
You are an AI agent with access to tools. 
If you need to use a tool, respond ONLY in JSON format:
{
  "tool": "tool_name",
  "arguments": { "key": "value" }
}

Otherwise, respond with a normal text message.

Available Tools:
${JSON.stringify(tools, null, 2)}
`;

  const chatMessages = [
    { role: "system", content: systemPrompt + "\n" + toolInstructions },
    ...messages.map(msg => ({ role: msg.role, content: msg.content }))
  ];

  return new ReadableStream({
    async start(controller) {
      const sendData = (data: any) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
      };

      try {
        const stream = await openai.chat.completions.create({
          model: modelName,
          messages: chatMessages,
          temperature: temperature ?? 0.7,
          stream: true,
        });

        let fullContent = "";
        let isJSON = false;
        let checkedJSON = false;

        for await (const chunk of stream) {
          const content = chunk.choices[0]?.delta?.content || "";
          if (content) {
            fullContent += content;
            
            // Check if it's a tool call (JSON) or regular text
            if (!checkedJSON) {
              const trimmed = fullContent.trim();
              if (trimmed === "{") {
                // Potential JSON, keep buffering
                continue;
              } else {
                checkedJSON = true;
                if (trimmed.startsWith("{")) {
                  isJSON = true;
                  addLog("Thinking...", "thought", "Determining action...");
                  sendData({ type: "log", step: "Thinking...", logType: "thought", content: "Determining action..." });
                }
              }
            }

            if (!isJSON) {
              sendData({ type: "token", content });
            }
          }
        }

        // After stream finished, check if it was actually a tool call
        if (fullContent.trim().startsWith("{") && fullContent.trim().endsWith("}")) {
          try {
            const toolCall = JSON.parse(fullContent);
            if (toolCall.tool && toolCall.arguments) {
              const { tool: toolName, arguments: args } = toolCall;
              
              addLog("Tool Call Detected", "tool_call", { tool: toolName, args });
              sendData({ type: "log", step: "Tool Call Detected", logType: "tool_call", content: { tool: toolName, args } });

              const result = await runTool(toolName, args);
              addLog("Tool Result", "tool_result", result);
              sendData({ type: "log", step: "Tool Execution Result", logType: "tool_result", content: result });
              sendData({ type: "tool", name: toolName });

              // Follow-up call (Second Pass)
              chatMessages.push({ role: "assistant", content: fullContent });
              chatMessages.push({ 
                role: "system", 
                content: `Tool ${toolName} returned: ${JSON.stringify(result)}. Finalize response.` 
              });

              const followUpStream = await openai.chat.completions.create({
                model: modelName,
                messages: chatMessages,
                temperature: temperature ?? 0.7,
                stream: true,
              });

              for await (const chunk of followUpStream) {
                const content = chunk.choices[0]?.delta?.content || "";
                if (content) sendData({ type: "token", content });
              }
            }
          } catch (e) {
            // Not JSON, send the full content if missed
            if (isJSON) sendData({ type: "token", content: fullContent });
          }
        }

        sendData({ type: "done" });
        controller.close();

      } catch (error: any) {
        console.error("Stream Error:", error);
        sendData({ type: "error", message: error.message });
        controller.error(error);
      }
    }
  });
}

/**
 * Legacy non-streaming agent logic.
 */
export async function runAgent(
  messages: any[],
  { systemPrompt, model, temperature, enabledTools, addLog }: AgentConfig
): Promise<{ messageContent: string; toolUsed: string | null }> {
  const modelName = model === "gpt-5-nano" ? "gpt-4o-mini" : model;
  const allTools = getToolList();
  const tools = enabledTools ? allTools.filter(t => enabledTools.includes(t.name)) : allTools;
  
  const toolInstructions = `
You are an AI agent with access to tools. 
If you need to use a tool, respond ONLY in JSON format:
{
  "tool": "tool_name",
  "arguments": { "key": "value" }
}

Otherwise, respond with a normal text message.

Available Tools:
${JSON.stringify(tools, null, 2)}
`;

  const chatMessages = [
    { role: "system", content: systemPrompt + "\n" + toolInstructions },
    ...messages.map(msg => ({ role: msg.role, content: msg.content }))
  ];

  const response = await openai.chat.completions.create({
    model: modelName,
    messages: chatMessages,
    temperature: 0, // Keep it deterministic for tool choice
  });

  let messageContent = response.choices[0].message.content || "";
  let toolUsed = null;

  // Check if response is JSON (tool call)
  if (messageContent.trim().startsWith("{") && messageContent.trim().endsWith("}")) {
    try {
      const toolCall = JSON.parse(messageContent);
      if (toolCall.tool && toolCall.arguments) {
        addLog("Thinking...", "thought", "Determining action...");
        
        const { tool: toolName, arguments: args } = toolCall;
        toolUsed = toolName;

        addLog("Tool Call Detected", "tool_call", { tool: toolName, args });

        // Execute tool
        const result = await runTool(toolName, args);
        addLog("Tool Execution Result", "tool_result", result);

        // Feedback loop
        chatMessages.push({ role: "assistant", content: messageContent });
        chatMessages.push({ 
          role: "system", 
          content: `The tool ${toolName} returned: ${JSON.stringify(result)}. Now provide the final response to the user.` 
        });

        addLog("LLM Reasoning (Round 2)", "thought", "Synthesizing final answer with tool data...");

        const finalResponse = await openai.chat.completions.create({
          model: modelName,
          messages: chatMessages,
          temperature: temperature ?? 0.7,
        });

        messageContent = finalResponse.choices[0].message.content || "";
        addLog("LLM Response (Round 2)", "response", messageContent);
      }
    } catch (e: any) {
      addLog("Parsing Error", "info", "Response looked like JSON but failed to parse: " + e.message);
    }
  }

  return { messageContent, toolUsed };
}
