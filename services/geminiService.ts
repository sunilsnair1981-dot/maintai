
import { GoogleGenAI, Type } from "@google/genai";
import { DiagnosisResult, Alarm, Machine } from "../types";

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    // Correct initialization: Always use named parameter object
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  private async retrieveRelevantContext(
    machine: Machine | undefined,
    alarmText: string,
    history: Alarm[]
  ): Promise<string> {
    const relevantHistory = history
      .filter(h => h.actualCause && (
        h.machineName === machine?.name || 
        alarmText.toLowerCase().includes(h.alarmText.toLowerCase())
      ))
      .slice(0, 5);

    let context = "";

    if (machine?.indexingStatus === 'COMPLETED') {
      context += `[PRIORITY: DIGITAL TWIN INDEX DATA]\n`;
      context += `Equipment Blueprint: ${machine.make} ${machine.modelNo}.\n`;
      context += `Indexed Knowledge Nodes: ${machine.knowledgeTags?.join(', ')}.\n`;
      context += `Source Manual: ${machine.manualName}. Status: Fully Indexed by MaintAI OCR.\n\n`;
    }

    if (relevantHistory.length > 0) {
      context += `[PRIORITY: HISTORICAL PLANT RESOLUTIONS]\n`;
      context += relevantHistory.map(h => 
        `- Case ${h.id}: Resolved as "${h.actualCause}". Notes: ${h.remarks}`
      ).join('\n');
    }

    return context || "No local plant knowledge found. Initializing General Maintenance Engine.";
  }

  async diagnoseFault(
    machineName: string, 
    alarmText: string, 
    symptoms: string, 
    history: Alarm[] = [], 
    machines: Machine[] = [],
    imageData?: string
  ): Promise<DiagnosisResult> {
    
    const machine = machines.find(m => m.name === machineName);
    const context = await this.retrieveRelevantContext(machine, alarmText, history);

    const prompt = `
      ROLE: You are the MaintAI Virtual Maintenance Engineer (Tier 3 Support).
      
      CONTEXT FOR THIS DIAGNOSIS:
      ${context}

      CURRENT FAULT DETAILS:
      Machine: ${machineName}
      Alarm Message: ${alarmText}
      Technician Observations: ${symptoms}

      INSTRUCTIONS:
      Return a strictly formatted JSON response detailing root causes and safety protocols.
    `;

    const parts: any[] = [{ text: prompt }];
    if (imageData) {
      const base64Data = imageData.includes('base64,') ? imageData.split(',')[1] : imageData;
      parts.push({
        inlineData: {
          mimeType: "image/jpeg",
          data: base64Data
        }
      });
    }

    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: { parts },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              rankedCauses: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    cause: { type: Type.STRING },
                    probability: { type: Type.NUMBER },
                    description: { type: Type.STRING },
                    source: { type: Type.STRING }
                  },
                  propertyOrdering: ["cause", "probability", "description", "source"]
                }
              },
              checklist: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    step: { type: Type.STRING },
                    isSafetyCritical: { type: Type.BOOLEAN }
                  },
                  propertyOrdering: ["step", "isSafetyCritical"]
                }
              },
              safetyWarnings: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              referencedDocs: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              }
            },
            propertyOrdering: ["summary", "rankedCauses", "checklist", "safetyWarnings"]
          }
        }
      });

      return JSON.parse(response.text || '{}') as DiagnosisResult;
    } catch (error) {
      console.error("Diagnosis error:", error);
      throw new Error("AI analysis failed.");
    }
  }
}

export const geminiService = new GeminiService();
