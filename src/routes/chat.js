import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { AIService } from '../services/aiService.js';
import { leadCaptureService } from '../services/leadCaptureService.js';
import { conversationStore } from '../data/conversationStore.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = express.Router();
const aiService = new AIService();

/**
 * POST /api/chat/message
 * Send a message and get AI response
 */
router.post(
    '/message',
    asyncHandler(async (req, res) => {
        const { message, sessionId, agencyId, context, language } = req.body;

        // Validate required fields
        if (!message || !message.trim()) {
            return res.status(400).json({
                success: false,
                error: 'Message cannot be empty'
            });
        }

        const currentSessionId = sessionId || uuidv4();
        const agency = agencyId || process.env.DEFAULT_AGENCY_ID;

        // Call AI service
        const response = await aiService.chat(
            currentSessionId,
            message.trim(),
            agency,
            {
                ...(context || {}),
                language: language || context?.language || 'en'
            }
        );

        // Get conversation history to check if we should show lead form
        const conversation = conversationStore.get(currentSessionId) || [];
        const shouldShowForm = leadCaptureService.shouldShowLeadForm(conversation);
        const intentType = leadCaptureService.detectIntentType(conversation);

        res.json({
            success: true,
            data: {
                ...response,
                shouldShowLeadForm: shouldShowForm,
                intentType: intentType,
                leadQualified: shouldShowForm && intentType !== 'inquiry'
            }
        });
    })
);

/**
 * POST /api/chat/init
 * Initialize a new chat session
 */
router.post(
    '/init',
    asyncHandler(async (req, res) => {
        const { agencyId, language } = req.body;
        const sessionId = uuidv4();
        const agency = agencyId || process.env.DEFAULT_AGENCY_ID;
        const selectedLanguage = language || 'en';

        // Initial greeting
        const greeting = selectedLanguage === 'ur'
            ? `Assalam o Alaikum! Main ${process.env.AGENT_NAME}, aap ki Virtual Real Estate Consultant hoon. Kya aap buy, sell ya rent ke liye property dekh rahe hain?`
            : `Hi there! I'm ${process.env.AGENT_NAME}, a Virtual Real Estate Consultant here to help you find your perfect property. Are you looking to buy, sell, or rent?`;

        conversationStore.setMeta(sessionId, { language: selectedLanguage });

        res.json({
            success: true,
            data: {
                sessionId,
                agencyId: agency,
                language: selectedLanguage,
                initialMessage: greeting,
                timestamp: new Date().toISOString()
            }
        });
    })
);

/**
 * GET /api/chat/session/:sessionId
 * Get conversation history
 */
router.get(
    '/session/:sessionId',
    asyncHandler(async (req, res) => {
        const { sessionId } = req.params;

        // In production, verify ownership before returning
        const { conversationStore } = await import('../data/conversationStore.js');
        const conversation = conversationStore.get(sessionId);

        res.json({
            success: true,
            data: {
                sessionId,
                conversation: conversation || [],
                messageCount: conversation?.length || 0
            }
        });
    })
);

/**
 * POST /api/chat/capture-lead
 * Auto-capture lead with email notification
 */
router.post(
    '/capture-lead',
    asyncHandler(async (req, res) => {
        const { name, email, phone, sessionId, agencyId } = req.body;

        // Validate required fields
        if (!name || !email) {
            return res.status(400).json({
                success: false,
                error: 'Name and email are required'
            });
        }

        const conversation = conversationStore.get(sessionId) || [];
        const intentType = leadCaptureService.detectIntentType(conversation);

        // Submit lead with auto-capture
        const result = await leadCaptureService.submitLead({
            name,
            email,
            phone,
            type: intentType,
            agencyId: agencyId || process.env.DEFAULT_AGENCY_ID,
            sessionId,
            notes: `Captured from chat widget - Intent: ${intentType}`
        });

        res.json({
            success: true,
            data: {
                ...result,
                message: `Lead captured successfully! We'll contact you shortly via email/call.`
            }
        });
    })
);

/**
 * GET /api/chat/history/:sessionId
 * Backward-compatible alias used by admin page
 */
router.get(
    '/history/:sessionId',
    asyncHandler(async (req, res) => {
        const { sessionId } = req.params;
        const conversation = conversationStore.get(sessionId) || [];

        res.json({
            success: true,
            data: {
                sessionId,
                messages: conversation
            }
        });
    })
);

/**
 * DELETE /api/chat/session/:sessionId
 * Clear conversation history
 */
router.delete(
    '/session/:sessionId',
    asyncHandler(async (req, res) => {
        const { sessionId } = req.params;

        // In production, verify ownership before deleting
        conversationStore.delete(sessionId);

        res.json({
            success: true,
            message: 'Conversation cleared'
        });
    })
);

export default router;
