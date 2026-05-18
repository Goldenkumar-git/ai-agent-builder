import { toolRegistry } from "./registry";

/**
 * Executes a tool by name with provided arguments.
 * @param toolName - The name of the tool to run.
 * @param args - The arguments for the tool.
 * @returns The result of the tool execution.
 */
export async function runTool(toolName: string, args: any): Promise<any> {
  const tool = toolRegistry[toolName];
  if (!tool) {
    throw new Error(`Tool '${toolName}' not found.`);
  }
  return await tool.handler(args);
}
