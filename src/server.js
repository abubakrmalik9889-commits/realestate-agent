import dotenv from 'dotenv';

// Load environment variables FIRST, before anything else
dotenv.config();

import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import rateLimit from 'express-rate-limit';
import chatRoutes from './routes/chat.js';
import leadRoutes from './routes/leads.js';
import bookingRoutes from './routes/bookings.js';
import agencyRoutes from './routes/agencies.js';
import adminRoutes from './routes/admin.js';
import { errorHandler } from './middleware/errorHandler.js';
import { requestLogger } from './middleware/logger.js';
import { followUpService } from './services/followUpService.js';

const app = express();
const PORT = process.env.PORT || 3000;

// ==================== MIDDLEWARE ====================

// Rate limiting for security
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: process.env.API_RATE_LIMIT || 100,
    message: 'Too many requests from this IP, please try again later.'
});

// Body parsing
app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ limit: '10mb', extended: true }));

// CORS configuration
app.use(cors({
    origin: process.env.CORS_ORIGIN || '*',
    credentials: true
}));

// Request logging
app.use(requestLogger);

// Apply rate limiting to API routes
app.use('/api/', limiter);

// ==================== STATIC FILES ====================
app.use(express.static('public'));

// ==================== ROUTES ====================

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/chat', chatRoutes);
app.use('/api/leads', leadRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/agencies', agencyRoutes);
app.use('/api/admin', adminRoutes);

// Widget initialization endpoint
app.get('/api/widget/config/:agencyId', (req, res) => {
    const { agencyId } = req.params;

    // In production, fetch from database
    const config = {
        agencyId,
        agencyName: process.env.DEFAULT_AGENCY_NAME,
        agentName: process.env.AGENT_NAME,
        agentTitle: process.env.AGENT_TITLE,
        logoUrl: process.env.AGENCY_LOGO_URL,
        colors: {
            primary: '#1e40af',
            secondary: '#3b82f6'
        }
    };

    res.json(config);
});

// 404 Handler
app.use((req, res) => {
    res.status(404).json({
        error: 'Endpoint not found',
        path: req.path
    });
});

// Error handling middleware
app.use(errorHandler);

// ==================== START SERVER ====================
app.listen(PORT, () => {
    followUpService.start();
    console.log(`
╔════════════════════════════════════════════════╗
║   REAL ESTATE AI CHAT AGENT - SERVER RUNNING   ║
║          Port: ${PORT}                              ║
║          Environment: ${process.env.NODE_ENV}              ║
╚════════════════════════════════════════════════╝
  `);
});

export default app;
