/** WebMCP: lets an AI agent in the visitor's browser use the practice section as tools. */
import { topics } from "./topics";

type Tool = {
  name: string;
  description: string;
  inputSchema: object;
  annotations?: { readOnlyHint?: boolean };
  execute: (input: Record<string, unknown>) => Promise<unknown>;
};
type ModelContext = { registerTool(tool: Tool): Promise<void> };

export async function registerTools(open: (id: string) => void) {
  // Still an origin trial in Chrome, so most browsers skip this.
  const context = (document as Document & { modelContext?: ModelContext }).modelContext;
  if (!context) return;
  try {
    await context.registerTool({
      name: "daftar_latihan",
      description: "Lists the free IT practice questions on this page (in Indonesian) with their topic and answer choices. Does not reveal the correct answers.",
      inputSchema: { type: "object", properties: {} },
      annotations: { readOnlyHint: true },
      execute: async () => topics.map(({ id, name, concept, question, answers }) => ({ id, name, concept, question, answers })),
    });
    await context.registerTool({
      name: "buka_latihan",
      description: "Shows one practice question to the visitor so they can answer it themselves.",
      inputSchema: {
        type: "object",
        properties: { id: { type: "string", enum: topics.map((topic) => topic.id), description: "Topic id from daftar_latihan" } },
        required: ["id"],
      },
      execute: async ({ id }) => {
        const topic = topics.find((candidate) => candidate.id === id);
        if (!topic) return `Unknown topic. Use one of: ${topics.map((candidate) => candidate.id).join(", ")}.`;
        open(topic.id);
        return `Now showing: ${topic.name}. ${topic.question}`;
      },
    });
  } catch (error) {
    console.warn("Agent tools were not registered.", error);
  }
}
