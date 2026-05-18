export interface Tool {
  name: string;
  description: string;
  parameters: {
    type: string;
    properties: Record<string, { type: string; description?: string }>;
    required: string[];
  };
  handler: (args: any) => Promise<any> | any;
}

export const toolRegistry: Record<string, Tool> = {
  calculator: {
    name: "calculator",
    description: "Add two numbers together. Use this whenever the user asking for addition or math.",
    parameters: {
      type: "object",
      properties: {
        a: { type: "number", description: "The first number" },
        b: { type: "number", description: "The second number" }
      },
      required: ["a", "b"]
    },
    handler: ({ a, b }) => {
      const sum = Number(a) + Number(b);
      return { result: sum };
    }
  },
  weather: {
    name: "weather",
    description: "Get the current weather for a specific city.",
    parameters: {
      type: "object",
      properties: {
        city: { type: "string", description: "The name of the city, e.g., London, Tokyo" }
      },
      required: ["city"]
    },
    handler: ({ city }) => {
      return { weather: `Sunny, 22°C in ${city}` };
    }
  },
  time: {
    name: "time",
    description: "Get the current local time.",
    parameters: {
      type: "object",
      properties: {},
      required: []
    },
    handler: () => {
      return { time: new Date().toLocaleTimeString() };
    }
  },
  search: {
    name: "search",
    description: "Search for information on the internet (mock).",
    parameters: {
      type: "object",
      properties: {
        query: { type: "string", description: "The search query" }
      },
      required: ["query"]
    },
    handler: ({ query }) => {
      return { 
        results: [
          { title: `Result for ${query}`, snippet: `This is a mock search result for "${query}".` }
        ] 
      };
    }
  }
};

export const getToolList = () => Object.values(toolRegistry).map(({ handler, ...rest }) => rest);
