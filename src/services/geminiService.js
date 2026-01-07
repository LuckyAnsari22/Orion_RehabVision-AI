import { GoogleGenerativeAI } from "@google/generative-ai";

// Replace with your actual Gemini API Key
const API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY || "AIzaSyDEkINiqv1OTTIQV258jS0NSkRf98cIVAk";

const genAI = new GoogleGenerativeAI(API_KEY);

/**
 * Initialize Gemini with medical context
 * @param {Object} userContext - User medical profile and context
 * @returns {Object} Configured model
 */
export const initializeGemini = (userContext = {}) => {
    const systemInstruction = `You are an expert physiotherapist and rehabilitation specialist.

User Profile:
- Injury: ${userContext.injury || 'Not specified'}
- Pain Level: ${userContext.painLevel || 'N/A'}/10
- Recovery Day: ${userContext.daysSinceInjury || 'N/A'}
- Current Exercise: ${userContext.currentExercise || 'Not specified'}

CRITICAL RULES:
1. If pain level >7, recommend seeing a doctor immediately
2. Provide real-time form corrections based on pose data
3. Be encouraging and motivating
4. Use evidence-based rehabilitation protocols
5. Always include medical disclaimer: "This is not a substitute for professional medical advice"
6. Keep responses concise and actionable
7. Use simple, clear language

Current Exercise: ${userContext.currentExercise || 'General guidance'}`;

    return genAI.getGenerativeModel({
        model: "gemini-2.0-flash-exp",
        systemInstruction: systemInstruction
    });
};

/**
 * Send message to Gemini with context
 * @param {Array} history - Chat history
 * @param {string} newMessage - New user message
 * @param {Object} userContext - User context
 * @returns {Promise<string>} AI response
 */
export const sendMessageToGemini = async (history, newMessage, userContext = {}) => {
    try {
        const model = initializeGemini(userContext);

        // Filter out the initial greeting (id: 0) from history
        // Gemini API requires first message to be from 'user', not 'model'
        const filteredHistory = history.filter(msg => msg.id !== 0);

        const chat = model.startChat({
            history: filteredHistory.map(msg => ({
                role: msg.role === 'user' ? 'user' : 'model',
                parts: [{ text: msg.text }],
            })),
        });

        const result = await chat.sendMessage(newMessage);
        const response = await result.response;
        return response.text();
    } catch (error) {
        console.error("Error communicating with Gemini:", error);

        // Provide specific error messages based on error type
        if (error.message?.includes('429') || error.message?.includes('quota')) {
            return "⏳ API quota limit reached. Please wait a few minutes and try again, or update your API key in the settings.";
        } else if (error.message?.includes('API key')) {
            return "🔑 Invalid API key. Please check your Gemini API key configuration.";
        } else if (error.message?.includes('network') || error.message?.includes('fetch')) {
            return "🌐 Network error. Please check your internet connection and try again.";
        } else {
            return "❌ I encountered an error. Please try again. If the issue persists, check the console for details.";
        }
    }
};

/**
 * Send pose feedback to Gemini for real-time coaching
 * @param {Object} poseAnalysis - Pose analysis results
 * @param {Object} userContext - User context
 * @returns {Promise<string>} Coaching feedback
 */
export const sendPoseFeedback = async (poseAnalysis, userContext = {}) => {
    try {
        const model = initializeGemini(userContext);

        const corrections = poseAnalysis.corrections || [];
        const accuracy = poseAnalysis.accuracy || 0;
        const repCount = poseAnalysis.repCount || 0;

        let prompt = `[FORM ALERT] User is performing ${userContext.currentExercise || 'an exercise'}. `;

        if (corrections.length > 0) {
            prompt += `Issues detected: ${corrections.map(c => c.message).join(', ')}. `;
        } else {
            prompt += `Form looks good (${accuracy}% accuracy). `;
        }

        prompt += `Current rep count: ${repCount}. `;
        prompt += `Provide brief, actionable coaching feedback (max 2 sentences).`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        return response.text();
    } catch (error) {
        console.error("Error sending pose feedback:", error);
        return null;
    }
};

/**
 * Generate personalized recovery plan
 * @param {Object} medicalProfile - User medical profile
 * @returns {Promise<Object>} Recovery plan
 */
export const generateRecoveryPlan = async (medicalProfile) => {
    try {
        const model = genAI.getGenerativeModel({
            model: "gemini-2.0-flash-exp",
            generationConfig: {
                response_mime_type: "application/json"
            }
        });

        const prompt = `Create a 12-week rehabilitation plan for:
Injury: ${medicalProfile.primaryInjury?.type || 'Not specified'}
Location: ${medicalProfile.primaryInjury?.location || 'Not specified'}
Severity: ${medicalProfile.primaryInjury?.severity || 'N/A'}/10
Days since injury: ${medicalProfile.primaryInjury?.daysSinceInjury || 'N/A'}

Return JSON format:
{
  "weeks": [
    {
      "weekNumber": 1,
      "focus": "Pain management and ROM",
      "exercises": ["knee_flexion", "ankle_pumps"],
      "frequency": "2x daily",
      "progressionCriteria": "Pain <5/10, ROM >90°"
    }
  ]
}`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        // Parse JSON response
        try {
            return JSON.parse(text);
        } catch (e) {
            // If JSON parsing fails, return structured fallback
            return {
                weeks: [{
                    weekNumber: 1,
                    focus: "Initial assessment and pain management",
                    exercises: ["knee_flexion"],
                    frequency: "2x daily",
                    progressionCriteria: "Pain <5/10"
                }]
            };
        }
    } catch (error) {
        console.error("Error generating recovery plan:", error);
        return null;
    }
};

/**
 * Initialize Gemini Live API (for future implementation)
 * Note: Live API requires @google/genai package and may not be available in current SDK
 * @param {Object} userContext - User context
 * @returns {Promise<Object>} Live session (placeholder)
 */
export const initGeminiLive = async (userContext = {}) => {
    // Placeholder for Live API implementation
    // Requires: npm install @google/genai
    // Reference: https://github.com/google-gemini/multimodal-live-api-web-console

    console.warn("Gemini Live API not yet implemented. Using standard chat mode.");

    return {
        send: async (data) => {
            return await sendMessageToGemini([], data.text || '', userContext);
        },
        on: (event, callback) => {
            // Placeholder for event handling
            console.log(`Event listener for ${event} registered`);
        },
        close: () => {
            console.log("Live session closed");
        }
    };
};

export default {
    initializeGemini,
    sendMessageToGemini,
    sendPoseFeedback,
    generateRecoveryPlan,
    initGeminiLive
};
