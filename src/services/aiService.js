import { SYSTEM_PROMPT } from '../config/systemPrompt.js';
import { conversationStore } from '../data/conversationStore.js';

const OLLAMA_API_URL = process.env.OLLAMA_API_URL || 'http://localhost:11434/api';

export class AIService {
    constructor() {
        this.model = process.env.AI_MODEL || 'qwen2.5:1.5b';
        this.isOllama = true;
        this.promptTestMode = process.env.PROMPT_TEST_MODE || 'ab';
    }

    /**
     * Process user message and generate AI response using Ollama
     */
    async chat(sessionId, userMessage, agencyId, context = {}) {
        try {
            // Get conversation history
            let conversation = conversationStore.get(sessionId) || [];
            const promptVariant = this.resolvePromptVariant(sessionId);

            // Build messages array with system prompt and history
            const messages = [
                {
                    role: 'system',
                    content: this.buildSystemPrompt(agencyId, context, promptVariant)
                },
                ...conversation,
                {
                    role: 'user',
                    content: userMessage
                }
            ];

            // Call Ollama API
            const response = await fetch(`${OLLAMA_API_URL}/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    model: this.model,
                    messages: messages,
                    temperature: 0.7,
                    num_predict: 500,
                    stream: false
                })
            });

            if (!response.ok) {
                throw new Error(`Ollama API error: ${response.status} ${response.statusText}`);
            }

            const data = await response.json();
            const aiMessage = data.message?.content || '';

            if (!aiMessage) {
                throw new Error('No response from Ollama model');
            }

            // Store conversation history
            const userTimestamp = new Date().toISOString();
            const assistantTimestamp = new Date().toISOString();
            conversation.push({ role: 'user', content: userMessage, timestamp: userTimestamp });
            conversation.push({ role: 'assistant', content: aiMessage, timestamp: assistantTimestamp });

            // Keep only last 20 messages for context window management
            if (conversation.length > 40) {
                conversation = conversation.slice(-40);
            }

            conversationStore.set(sessionId, conversation);
            conversationStore.setMeta(sessionId, {
                promptVariant,
                language: context.language || 'en'
            });

            // Extract structured data from AI response
            const analysis = this.analyzeResponse(aiMessage, context);

            return {
                message: aiMessage,
                sessionId,
                promptVariant,
                timestamp: new Date().toISOString(),
                analysis: analysis
            };
        } catch (error) {
            console.error('AI Service Error:', error);
            throw new Error(`Failed to process chat: ${error.message}`);
        }
    }

    /**
     * Build system prompt with agency context
     */
    buildSystemPrompt(agencyId, context = {}, promptVariant = 'A') {
        const agencyContext = context.agency || {
            name: process.env.DEFAULT_AGENCY_NAME,
            email: process.env.DEFAULT_AGENCY_EMAIL
        };

        const specializationContext = context.specialization || 'residential real estate';
        const languageRule = context.language === 'ur'
            ? 'Respond in simple Roman Urdu with occasional English real-estate terms.'
            : 'Respond in English.';
        const variantInstruction = promptVariant === 'B'
            ? 'Variant B: be more consultative and ask timeline + budget within first 2 replies.'
            : 'Variant A: keep first replies concise and focus on location + property type.';

        return `${SYSTEM_PROMPT}

AGENCY CONTEXT:
- Agency Name: ${agencyContext.name}
- Contact Email: ${agencyContext.email}
- Specialization: ${specializationContext}
- Location: ${agencyContext.location || 'Not specified'}

AVAILABLE PROPERTIES:
${this.formatPropertiesContext(context.properties)}

Current date: ${new Date().toLocaleDateString()}
Current time: ${new Date().toLocaleTimeString()}
LANGUAGE RULE: ${languageRule}
PROMPT VARIANT: ${variantInstruction}
`;
    }

    /**
     * Format properties for context
     */
    formatPropertiesContext(properties = []) {
        if (!properties || properties.length === 0) {
            return 'Featured properties will be shared upon inquiry.';
        }

        return properties
            .slice(0, 5) // Limit to top 5 properties
            .map(
                (p) =>
                    `- ${p.address} | $${p.price} | ${p.bedrooms}BR ${p.bathrooms}BA`
            )
            .join('\n');
    }

    /**
     * Analyze response for intent and data extraction
     */
    analyzeResponse(aiMessage, context) {
        const analysis = {
            intent: null,
            hasLeadCapture: false,
            hasBookingOffer: false,
            hasPropertyInfo: false,
            extractedData: {}
        };

        const message = aiMessage.toLowerCase();

        // Intent detection
        if (message.includes('name') || message.includes('email') || message.includes('phone')) {
            analysis.hasLeadCapture = true;
            analysis.intent = 'lead_capture';
        }

        if (
            message.includes('visit') ||
            message.includes('schedule') ||
            message.includes('appointment') ||
            message.includes('tour')
        ) {
            analysis.hasBookingOffer = true;
            analysis.intent = 'booking';
        }

        if (
            message.includes('property') ||
            message.includes('bedroom') ||
            message.includes('price') ||
            message.includes('location')
        ) {
            analysis.hasPropertyInfo = true;
            analysis.intent = 'property_info';
        }

        return analysis;
    }

    /**
     * Generate lead from conversation
     */
    extractLeadData(sessionId) {
        const conversation = conversationStore.get(sessionId) || [];
        const lead = {
            name: null,
            email: null,
            phone: null,
            interest: null,
            budget: null,
            timeline: null
        };

        // Simple extraction logic - in production, use more sophisticated NLP
        conversation.forEach((msg) => {
            const content = msg.content.toLowerCase();

            // Look for email pattern
            const emailMatch = msg.content.match(/[\w\.-]+@[\w\.-]+\.\w+/);
            if (emailMatch) lead.email = emailMatch[0];

            // Look for phone pattern
            const phoneMatch = msg.content.match(/(\d{3}[-.\s]?\d{3}[-.\s]?\d{4})/);
            if (phoneMatch) lead.phone = phoneMatch[0];

            // Look for budget indicators
            if (content.includes('500k') || content.includes('$500')) lead.budget = '500000';
            if (content.includes('1m') || content.includes('1 million')) lead.budget = '1000000';
        });

        return lead;
    }

    /**
     * Clear conversation history
     */
    clearConversation(sessionId) {
        conversationStore.delete(sessionId);
    }

    resolvePromptVariant(sessionId) {
        if (this.promptTestMode !== 'ab') {
            return 'A';
        }

        const meta = conversationStore.getMeta(sessionId);
        if (meta?.promptVariant) {
            return meta.promptVariant;
        }

        let hash = 0;
        for (let i = 0; i < sessionId.length; i++) {
            hash = (hash << 5) - hash + sessionId.charCodeAt(i);
            hash |= 0;
        }

        return Math.abs(hash) % 2 === 0 ? 'A' : 'B';
    }
}

export default new AIService();
