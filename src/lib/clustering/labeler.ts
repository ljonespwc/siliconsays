const OPENAI_CHAT_URL = "https://api.openai.com/v1/chat/completions";
const MODEL = "gpt-4.1-mini";

type ClusterInput = {
  samples: string[];
};

type ClusterLabel = {
  label: string;
  description: string;
};

type ChatResponse = {
  choices: { message: { content: string } }[];
};

export async function labelClusters(
  clusters: ClusterInput[],
): Promise<ClusterLabel[]> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("OPENAI_API_KEY env var is required");

  const clusterDescriptions = clusters
    .map((c, i) => {
      const samples = c.samples.map((s) => `  - "${s}"`).join("\n");
      return `Cluster ${i + 1} (${c.samples.length} sample responses):\n${samples}`;
    })
    .join("\n\n");

  const prompt = `You are labeling clusters of AI agent survey responses for a Family Feud-style game board. Each cluster contains semantically similar free-text answers.

For each cluster below, provide:
1. A label that sounds like a Family Feud answer — something a real person would say out loud. Sentence case, conversational, 3-10 words. Pick the SINGLE dominant theme — not a summary of all themes. Never use "and" to combine two ideas. No jargon, no academic language. Think "Letting AI write your emails" not "AI-Assisted Communication Automation."
2. A one-sentence description

${clusterDescriptions}

Respond with a JSON array of objects, one per cluster, in order:
[{"label": "...", "description": "..."}, ...]

Return ONLY the JSON array, no other text.`;

  const response = await fetch(OPENAI_CHAT_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [{ role: "user", content: prompt }],
      temperature: 0,
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`OpenAI chat API error ${response.status}: ${body}`);
  }

  const json = (await response.json()) as ChatResponse;
  const content = json.choices[0].message.content.trim();

  // Strip markdown code fences if present
  const cleaned = content.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "");

  const labels = JSON.parse(cleaned) as ClusterLabel[];

  if (labels.length !== clusters.length) {
    throw new Error(
      `Expected ${clusters.length} labels, got ${labels.length}`,
    );
  }

  return labels;
}
