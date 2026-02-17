import axios from "axios";

const OLLAMA_URL = "http://localhost:11434/api/generate";

export const askOllama = async ({ prompt, context }) => {
  const response = await axios.post(OLLAMA_URL, {
    model: "gemma3:1b",
    prompt: `
You are a university policy assistant.
Answer ONLY using the policy context below.
If answer is not found, say: "Not available in official policy."

Context:
${context}

Question:
${prompt}
`,
    stream: false,
  });

  return response.data.response;
};
