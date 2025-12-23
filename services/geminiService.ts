import { GoogleGenAI } from "@google/genai";
import { Animal, InfrastructureProject } from "../types";

// Safely access process.env.API_KEY. In a browser no-build environment, 'process' might not be defined.
// We handle this to prevent a crash before the API call is even made.
let apiKey = '';
try {
  apiKey = process.env.API_KEY || '';
} catch (e) {
  console.warn("process.env.API_KEY is not accessible.");
}

const ai = new GoogleGenAI({ apiKey });

export const analyzeAnimalInvestment = async (animal: Animal): Promise<string> => {
  if (!apiKey) return "AI Analysis Unavailable: API Key is missing in the environment.";

  const prompt = `
    You are an expert livestock investment advisor for Fudfarmer.
    Analyze the following animal's performance based on the RanchOs data provided.
    
    Animal Data:
    - ID: ${animal.id}
    - Type: ${animal.type}
    - Breed: ${animal.breed}
    - Age: ${animal.ageMonths} months
    - Investment Duration: ${animal.investmentDurationMonths} months
    - Health Status: ${animal.healthStatus}
    - Current Value: ₦${animal.currentValue.toLocaleString()} (Purchased at ₦${animal.purchasePrice.toLocaleString()})
    - Weight History (Last few months): ${JSON.stringify(animal.weightHistory.slice(-3))}
    - Notes: ${animal.notes}

    Investment Rules:
    - Max duration: 18 months for 54% return.
    - Early release allowed after 6 months (6% penalty on principal).

    Provide a concise assessment (max 3 sentences) on whether the investor should hold or sell, considering the health and growth trajectory. Be professional but encouraging. Format currency in Naira (₦).
  `.trim();

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        role: 'user',
        parts: [{ text: prompt }]
      },
    });
    return response.text || "Analysis complete, but no insight generated.";
  } catch (error: any) {
    console.error("Gemini analysis failed:", error);
    
    // Provide a fallback message if the API is blocked or fails (common in demo environments)
    if (error.message?.includes('Rpc failed') || error.message?.includes('xhr error')) {
      return "Network Error: Unable to connect to RanchOs Intelligence. Please check your connection or disable ad-blockers.";
    }
    return "Unable to generate AI analysis at this time due to a service error.";
  }
};

export const analyzeInfrastructure = async (project: InfrastructureProject): Promise<string> => {
  if (!apiKey) return "AI Analysis Unavailable: API Key is missing in the environment.";

  const salesData = project.salesPerformance ? JSON.stringify(project.salesPerformance) : "Not available (Fixed Asset/Logistics)";

  const prompt = `
    You are an infrastructure investment analyst.
    Review the following project:
    - Project: ${project.name}
    - Invested: ₦${project.investedAmount.toLocaleString()}
    - Current Year: ${project.currentYear} of 5
    - Recent Sales Performance: ${salesData}
    
    Terms: 5% annual return Y1-4, 105% return + principal in Y5.

    Give a brief 2-sentence summary of the performance outlook. If sales data is unavailable, focus on the asset stability and the guaranteed terms. Format currency in Naira (₦).
  `.trim();

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        role: 'user',
        parts: [{ text: prompt }]
      },
    });
    return response.text || "Analysis complete.";
  } catch (error: any) {
    console.error("Gemini analysis failed:", error);
     if (error.message?.includes('Rpc failed') || error.message?.includes('xhr error')) {
      return "Network Error: Unable to connect to RanchOs Intelligence. Please check your connection or disable ad-blockers.";
    }
    return "Unable to generate AI analysis at this time due to a service error.";
  }
};