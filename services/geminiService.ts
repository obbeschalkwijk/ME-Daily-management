
import { GoogleGenAI, Type } from "@google/genai";
import { Task, Project } from "../types";

export const getDailyInsights = async (tasks: Task[], projects: Project[]) => {
  // Use process.env.API_KEY directly as per guidelines
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    Act as an expert Manufacturing Engineering Manager. 
    Analyze the following list of tasks and projects for today's daily management meeting.
    
    Tasks: ${JSON.stringify(tasks)}
    Projects: ${JSON.stringify(projects)}
    
    Provide:
    1. A concise executive summary of current progress.
    2. A risk assessment identifying late tasks or potential bottlenecks.
    3. Three specific, actionable suggestions to improve team efficiency today.
  `;

  try {
    const response = await ai.models.generateContent({
      // Use gemini-3-pro-preview for complex reasoning and management tasks
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            riskAssessment: { type: Type.STRING },
            suggestedActions: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["summary", "riskAssessment", "suggestedActions"],
          propertyOrdering: ["summary", "riskAssessment", "suggestedActions"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("Empty response from model");
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini Insight Error:", error);
    return {
      summary: "Error generating insights. Please try again.",
      riskAssessment: "Analysis unavailable.",
      suggestedActions: ["Verify connectivity", "Refresh the board"]
    };
  }
};
