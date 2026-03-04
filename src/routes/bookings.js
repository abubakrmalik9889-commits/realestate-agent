import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { asyncHandler } from '../middleware/errorHandler.js';
import { bookingsStore } from '../data/bookingsStore.js';
import { leadsStore } from '../data/leadsStore.js';
import { calendarService } from '../services/calendarService.js';
import { crmService } from '../services/crmService.js';
import { emailService } from '../services/emailService.js';

const router = express.Router();

/**
 * POST /api/bookings
 * Create a new appointment booking
 */
router.post(
    '/',
    asyncHandler(async (req, res) => {
        const { leadId, properties, date, time, type, agencyId, notes } = req.body;

        // Validate required fields
        if (!leadId || !date || !time) {
            return res.status(400).json({
                success: false,
                error: 'Lead ID, date, and time are required'
            });
        }

        // Validate date format YYYY-MM-DD
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid date format (use YYYY-MM-DD)'
            });
        }

        // Validate time format HH:MM
        if (!/^\d{2}:\d{2}$/.test(time)) {
            return res.status(400).json({
                success: false,
                error: 'Invalid time format (use HH:MM)'
            });
        }

        const lead = leadsStore.getById(leadId);
        if (!lead) {
            return res.status(404).json({
                success: false,
                error: 'Lead not found for booking'
            });
        }

        const bookingDateTime = new Date(`${date}T${time}:00`);
        const booking = {
            id: uuidv4(),
            leadId,
            leadName: lead.name,
            propertyIds: properties || [],
            property: Array.isArray(properties) && properties.length > 0 ? properties.join(', ') : 'General inquiry',
            date,
            time,
            datetime: bookingDateTime.toISOString(),
            type: type || 'property_visit', // property_visit, consultation_call
            agencyId: agencyId || process.env.DEFAULT_AGENCY_ID,
            status: 'scheduled', // scheduled, confirmed, completed, cancelled
            notes: notes || '',
            createdAt: new Date(),
            updatedAt: new Date()
        };

        // Store booking
        bookingsStore.add(booking);

        // Optional external integrations
        await calendarService.createBookingEvent({ booking, lead });
        await crmService.pushBooking(booking);
        const emailResult = await emailService.sendBookingNotifications(booking, lead);

        console.log(`[BOOKING CREATED] Lead: ${leadId} | Date: ${date} ${time}`);

        res.json({
            success: true,
            data: {
                bookingId: booking.id,
                confirmationMessage: `Perfect! Your ${booking.type === 'property_visit' ? 'property visit' : 'consultation call'} is scheduled for ${date} at ${time}. Our team will confirm details shortly.`,
                emailSent: emailResult
            }
        });
    })
);

/**
 * GET /api/bookings/:agencyId
 * Get all bookings for an agency
 */
router.get(
    '/:agencyId',
    asyncHandler(async (req, res) => {
        const { agencyId } = req.params;
        // In production: Verify authorization

        const bookings = bookingsStore.getByAgency(agencyId);

        res.json({
            success: true,
            data: {
                agencyId,
                totalBookings: bookings.length,
                bookings: bookings
            }
        });
    })
);

/**
 * GET /api/bookings/lead/:leadId
 * Get bookings for a specific lead
 */
router.get(
    '/lead/:leadId',
    asyncHandler(async (req, res) => {
        const { leadId } = req.params;

        const bookings = bookingsStore.getByLeadId(leadId);

        res.json({
            success: true,
            data: {
                leadId,
                bookings: bookings
            }
        });
    })
);

/**
 * PATCH /api/bookings/:bookingId
 * Update booking status
 */
router.patch(
    '/:bookingId',
    asyncHandler(async (req, res) => {
        const { bookingId } = req.params;
        const { status } = req.body;

        const booking = bookingsStore.getById(bookingId);
        if (!booking) {
            return res.status(404).json({
                success: false,
                error: 'Booking not found'
            });
        }

        if (status && ['scheduled', 'confirmed', 'completed', 'cancelled'].includes(status)) {
            booking.status = status;
            booking.updatedAt = new Date();
            bookingsStore.update(booking);
        }

        res.json({
            success: true,
            data: booking
        });
    })
);

/**
 * DELETE /api/bookings/:bookingId
 * Cancel booking
 */
router.delete(
    '/:bookingId',
    asyncHandler(async (req, res) => {
        const { bookingId } = req.params;

        const booking = bookingsStore.getById(bookingId);
        if (!booking) {
            return res.status(404).json({
                success: false,
                error: 'Booking not found'
            });
        }

        booking.status = 'cancelled';
        booking.updatedAt = new Date();
        bookingsStore.update(booking);

        res.json({
            success: true,
            message: 'Booking cancelled successfully'
        });
    })
);

export default router;
