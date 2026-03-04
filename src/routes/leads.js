import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { asyncHandler } from '../middleware/errorHandler.js';
import { leadsStore } from '../data/leadsStore.js';

const router = express.Router();

/**
 * POST /api/leads
 * Create a new lead
 */
router.post(
    '/',
    asyncHandler(async (req, res) => {
        const { name, email, phone, agencyId, sessionId, interest, budget } = req.body;

        // Validate required fields
        if (!name || !email) {
            return res.status(400).json({
                success: false,
                error: 'Name and email are required'
            });
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid email format'
            });
        }

        const lead = {
            id: uuidv4(),
            name: name.trim(),
            email: email.trim().toLowerCase(),
            phone: phone ? phone.trim() : null,
            agencyId: agencyId || process.env.DEFAULT_AGENCY_ID,
            sessionId: sessionId || null,
            interest: interest || 'general', // buyer, seller, renter, investor, general
            budget: budget || null,
            status: 'new', // new, contacted, qualified, converted, lost
            createdAt: new Date(),
            updatedAt: new Date(),
            notes: []
        };

        // Store lead
        leadsStore.add(lead);

        // In production: Send confirmation email, add to CRM, etc.
        console.log(`[LEAD CAPTURED] ${name} (${email}) - Session: ${sessionId}`);

        res.json({
            success: true,
            data: {
                leadId: lead.id,
                message: 'Lead captured successfully. Our specialist will contact you shortly.'
            }
        });
    })
);

/**
 * GET /api/leads/:agencyId
 * Get all leads for an agency
 */
router.get(
    '/:agencyId',
    asyncHandler(async (req, res) => {
        const { agencyId } = req.params;
        // In production: Verify authorization

        const leads = leadsStore.getByAgency(agencyId);

        res.json({
            success: true,
            data: {
                agencyId,
                totalLeads: leads.length,
                leads: leads
            }
        });
    })
);

/**
 * GET /api/leads/id/:leadId
 * Get specific lead details
 */
router.get(
    '/id/:leadId',
    asyncHandler(async (req, res) => {
        const { leadId } = req.params;

        const lead = leadsStore.getById(leadId);

        if (!lead) {
            return res.status(404).json({
                success: false,
                error: 'Lead not found'
            });
        }

        res.json({
            success: true,
            data: lead
        });
    })
);

/**
 * PATCH /api/leads/:leadId
 * Update lead status or notes
 */
router.patch(
    '/:leadId',
    asyncHandler(async (req, res) => {
        const { leadId } = req.params;
        const { status, note } = req.body;

        const lead = leadsStore.getById(leadId);
        if (!lead) {
            return res.status(404).json({
                success: false,
                error: 'Lead not found'
            });
        }

        // Update status if provided
        if (status && ['new', 'contacted', 'qualified', 'converted', 'lost'].includes(status)) {
            lead.status = status;
        }

        // Add note if provided
        if (note) {
            lead.notes.push({
                timestamp: new Date(),
                text: note
            });
        }

        lead.updatedAt = new Date();
        leadsStore.update(lead);

        res.json({
            success: true,
            data: lead
        });
    })
);

export default router;
