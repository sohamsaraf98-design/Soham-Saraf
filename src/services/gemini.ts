import { GoogleGenAI, ThinkingLevel } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function explainPythonError(code: string, error: string) {
  const model = "gemini-3-flash-preview";
  
  const systemInstruction = `You are an expert Python Debugging Assistant. 
Your goal is to help developers understand their code errors quickly and accurately.
When provided with Python code and an error message (traceback):
1. Identify the exact line where the error occurs.
2. Explain the error in simple, clear language.
3. Provide a corrected version of the code snippet.
4. Offer a "Pro Tip" or "Best Practice" related to the error.

Format your response using Markdown. Use code blocks for code snippets.`;

  const prompt = `
### Python Code:
\`\`\`python
${code}
\`\`\`

### Error Message / Traceback:
\`\`\`
${error}
\`\`\`

Please explain this error and provide a fix.`;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.4,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });

    return response.text || "Sorry, I couldn't analyze the error. Please try again.";
  } catch (err) {
    console.error("Gemini API Error:", err);
    return "An error occurred while communicating with the AI. Please check your connection or API key.";
  }
}
