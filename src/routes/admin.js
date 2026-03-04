import express from 'express';
import { leadsStore } from '../data/leadsStore.js';
import { bookingsStore } from '../data/bookingsStore.js';
import { conversationStore } from '../data/conversationStore.js';
import { adminAuth } from '../middleware/adminAuth.js';
import { followUpService } from '../services/followUpService.js';

const router = express.Router();
router.use(adminAuth);

/**
 * GET /api/admin/statistics
 * Get dashboard statistics
 */
router.get('/statistics', (req, res) => {
    try {
        // Get all leads
        const leads = leadsStore.getAll();
        const bookings = bookingsStore.getAll();
        const conversations = conversationStore.getAll();

        // Calculate statistics
        const totalLeads = leads.length;
        const totalBookings = bookings.length;
        const activeSessions = Object.keys(conversations).length;
        const qualifiedLeads = leads.filter((lead) => (lead.score || 0) >= 70).length;
        const hotLeads = leads.filter((lead) => lead.priority === 'hot').length;
        const followUpsPending = leads.filter(
            (lead) =>
                lead.followUps &&
                ((!lead.followUps.day1?.sentAt && lead.followUps.day1?.dueAt) ||
                    (!lead.followUps.day3?.sentAt && lead.followUps.day3?.dueAt))
        ).length;

        // Average first response time (assistant reply after user message)
        let responseTimeTotalMs = 0;
        let responseSamples = 0;
        const promptVariants = { A: 0, B: 0 };

        Object.entries(conversations).forEach(([sessionId, messages]) => {
            const meta = conversationStore.getMeta(sessionId);
            const variant = meta?.promptVariant || 'A';
            promptVariants[variant] = (promptVariants[variant] || 0) + 1;

            for (let i = 0; i < messages.length - 1; i++) {
                const current = messages[i];
                const next = messages[i + 1];
                if (current.role === 'user' && next.role === 'assistant' && current.timestamp && next.timestamp) {
                    const delta = new Date(next.timestamp).getTime() - new Date(current.timestamp).getTime();
                    if (!Number.isNaN(delta) && delta >= 0) {
                        responseTimeTotalMs += delta;
                        responseSamples++;
                    }
                }
            }
        });

        const avgResponseTimeMs = responseSamples > 0 ? Math.round(responseTimeTotalMs / responseSamples) : 0;

        res.json({
            success: true,
            data: {
                totalLeads,
                totalBookings,
                activeSessions,
                qualifiedLeads,
                hotLeads,
                followUpsPending,
                avgResponseTimeMs,
                promptVariants,
                conversionRate: totalLeads > 0 ? (totalBookings / totalLeads) * 100 : 0,
                leads: leads.map(lead => ({
                    ...lead,
                    createdAt: new Date(lead.createdAt).toISOString()
                })),
                bookings: bookings.map(booking => ({
                    ...booking,
                    datetime: booking.datetime || new Date(`${booking.date}T${booking.time}:00`).toISOString()
                })),
                conversations: Object.entries(conversations).map(([sessionId, messages]) => ({
                    sessionId,
                    messageCount: messages.length,
                    promptVariant: conversationStore.getMeta(sessionId)?.promptVariant || 'A'
                }))
            }
        });
    } catch (error) {
        console.error('Admin Stats Error:', error);
        res.status(500).json({
            success: false,
            error: { message: error.message }
        });
    }
});

/**
 * GET /api/admin/leads
 * Get all leads
 */
router.get('/leads', (req, res) => {
    try {
        const leads = leadsStore.getAll();
        res.json({
            success: true,
            data: leads
        });
    } catch (error) {
        console.error('Get Leads Error:', error);
        res.status(500).json({
            success: false,
            error: { message: error.message }
        });
    }
});

/**
 * GET /api/admin/bookings
 * Get all bookings
 */
router.get('/bookings', (req, res) => {
    try {
        const bookings = bookingsStore.getAll();
        res.json({
            success: true,
            data: bookings
        });
    } catch (error) {
        console.error('Get Bookings Error:', error);
        res.status(500).json({
            success: false,
            error: { message: error.message }
        });
    }
});

/**
 * POST /api/admin/run-followups
 * Trigger follow-up runner manually
 */
router.post('/run-followups', async (req, res) => {
    try {
        const result = await followUpService.runDueFollowUps();
        res.json({
            success: true,
            data: result
        });
    } catch (error) {
        console.error('Run Follow-ups Error:', error);
        res.status(500).json({
            success: false,
            error: { message: error.message }
        });
    }
});

/**
 * GET /api/admin/export-leads
 * Export leads as CSV
 */
router.get('/export-leads', (req, res) => {
    try {
        const leads = leadsStore.getAll();

        // Create CSV content
        let csv = 'Name,Email,Phone,Type,Created\n';
        leads.forEach(lead => {
            csv += `"${lead.name}","${lead.email}","${lead.phone}","${lead.type}","${lead.createdAt}"\n`;
        });

        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename="leads-${new Date().toISOString().slice(0, 10)}.csv"`);
        res.send(csv);
    } catch (error) {
        console.error('Export Leads Error:', error);
        res.status(500).json({
            success: false,
            error: { message: error.message }
        });
    }
});

export default router;
