import express from 'express';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = express.Router();

/**
 * GET /api/agencies/:agencyId/config
 * Get agency configuration
 */
router.get(
    '/:agencyId/config',
    asyncHandler(async (req, res) => {
        const { agencyId } = req.params;

        // In production, fetch from database
        const config = {
            agencyId,
            name: process.env.DEFAULT_AGENCY_NAME,
            email: process.env.DEFAULT_AGENCY_EMAIL,
            phone: process.env.AGENCY_PHONE || '+1 (555) 000-0000',
            website: process.env.AGENCY_WEBSITE || 'https://realestate.example.com',
            logo: process.env.AGENCY_LOGO_URL,
            agentName: process.env.AGENT_NAME,
            agentTitle: process.env.AGENT_TITLE,
            branding: {
                primaryColor: '#1e40af',
                secondaryColor: '#3b82f6',
                accentColor: '#10b981'
            },
            features: {
                enablePropertySearch: process.env.ENABLE_PROPERTY_SEARCH === 'true',
                enableAppointmentBooking: process.env.ENABLE_APPOINTMENT_BOOKING === 'true',
                enableLeadCapture: process.env.ENABLE_LEAD_CAPTURE === 'true',
                enableHumanHandoff: process.env.ENABLE_HUMAN_HANDOFF === 'true'
            }
        };

        res.json({
            success: true,
            data: config
        });
    })
);

/**
 * GET /api/agencies/:agencyId/properties
 * Get featured properties for agency
 */
router.get(
    '/:agencyId/properties',
    asyncHandler(async (req, res) => {
        const { agencyId } = req.params;

        // In production, fetch from database with agency filter
        const properties = [
            {
                id: 'prop_001',
                address: '123 Oak Street, Downtown',
                city: 'San Francisco',
                price: 1200000,
                bedrooms: 3,
                bathrooms: 2,
                sqft: 2100,
                type: 'Single Family Home',
                image: 'https://via.placeholder.com/400x300?text=123+Oak+Street'
            },
            {
                id: 'prop_002',
                address: '456 Elm Avenue, Suburbs',
                city: 'San Francisco',
                price: 850000,
                bedrooms: 2,
                bathrooms: 1.5,
                sqft: 1400,
                type: 'Condo',
                image: 'https://via.placeholder.com/400x300?text=456+Elm+Avenue'
            },
            {
                id: 'prop_003',
                address: '789 Maple Drive, Hills',
                city: 'San Francisco',
                price: 1850000,
                bedrooms: 4,
                bathrooms: 3,
                sqft: 3200,
                type: 'Single Family Home',
                image: 'https://via.placeholder.com/400x300?text=789+Maple+Drive'
            }
        ];

        res.json({
            success: true,
            data: {
                agencyId,
                properties: properties,
                count: properties.length
            }
        });
    })
);

/**
 * GET /api/agencies/:agencyId/stats
 * Get agency statistics
 */
router.get(
    '/:agencyId/stats',
    asyncHandler(async (req, res) => {
        const { agencyId } = req.params;

        // In production, calculate from database
        const stats = {
            agencyId,
            totalLeads: 45,
            newLeads: 12,
            convertedLeads: 8,
            totalBookings: 23,
            completedBookings: 18,
            averageResponseTime: '2.3 minutes',
            conversionRate: '17.8%'
        };

        res.json({
            success: true,
            data: stats
        });
    })
);

export default router;
