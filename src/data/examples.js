/**
 * EXAMPLE DATA STRUCTURES
 * Reference for how data flows through the system
 */

// ===== PROPERTY =====
export const exampleProperty = {
    id: 'prop_001',
    agencyId: 'agency_001',
    address: '123 Oak Street',
    city: 'San Francisco',
    state: 'CA',
    zipCode: '94102',
    price: 1200000,
    bedrooms: 3,
    bathrooms: 2,
    sqft: 2100,
    type: 'Single Family Home', // House, Condo, Townhouse, etc.
    yearBuilt: 2005,
    featured: true,
    images: [
        'https://example.com/prop_001_1.jpg',
        'https://example.com/prop_001_2.jpg'
    ],
    description: 'Beautiful home in desirable neighborhood',
    features: ['Hardwood floors', 'Updated kitchen', 'Garage'],
    createdAt: new Date(),
    updatedAt: new Date()
};

// ===== LEAD =====
export const exampleLead = {
    id: 'lead_123',
    agencyId: 'agency_001',
    name: 'John Doe',
    email: 'john.doe@example.com',
    phone: '+1-555-123-4567',
    sessionId: 'session_abc123',

    // Qualification info
    interest: 'buyer', // buyer, seller, renter, investor
    budget: 500000,
    budgetMax: 750000,
    timeline: '3 months', // Urgency: immediate, 1 month, 3 months, 6+ months
    location: 'Downtown',
    propertyType: '3-bedroom house',

    // Status tracking
    status: 'qualified', // new, contacted, qualified, converted, lost
    source: 'website_chat',

    // Notes from conversation
    notes: [
        {
            timestamp: new Date(),
            text: 'Interested in downtown properties with hardwood floors'
        },
        {
            timestamp: new Date(),
            text: 'Prefers homes over condos. Family of 4.'
        }
    ],

    // Internal tracking
    agentAssigned: 'agent_456',
    lastContactedAt: new Date(),
    contactAttempts: 2,
    createdAt: new Date(),
    updatedAt: new Date()
};

// ===== BOOKING/APPOINTMENT =====
export const exampleBooking = {
    id: 'booking_789',
    agencyId: 'agency_001',
    leadId: 'lead_123',
    propertyIds: ['prop_001', 'prop_002'],

    // Appointment details
    date: '2024-03-15', // YYYY-MM-DD
    time: '14:00', // HH:MM (24-hour)
    duration: 60, // minutes

    type: 'property_visit', // property_visit, consultation_call, video_tour
    status: 'scheduled', // scheduled, confirmed, completed, cancelled, no-show

    // Confirmation details
    confirmationSent: true,
    confirmationEmail: 'john.doe@example.com',
    confirmationSMS: '+1-555-123-4567',

    // Notes
    notes: 'Customer prefers morning visits. Has questions about financing.',

    // Tracking
    createdAt: new Date(),
    updatedAt: new Date(),
    completedAt: null
};

// ===== CONVERSATION =====
export const exampleConversation = [
    {
        role: 'assistant',
        content: 'Hi there! I\'m Sarah Chen, a Virtual Real Estate Consultant. Are you looking to buy, sell, or rent?'
    },
    {
        role: 'user',
        content: 'I\'m looking to buy a house'
    },
    {
        role: 'assistant',
        content: 'Great! Buying a home is exciting. What area are you most interested in exploring?'
    },
    {
        role: 'user',
        content: 'Downtown areas or suburbs. Something with 3+ bedrooms'
    },
    {
        role: 'assistant',
        content: 'Perfect! Downtown and suburbs both have great inventory. How soon are you looking to purchase?'
    },
    {
        role: 'user',
        content: 'In about 3 months'
    },
    {
        role: 'assistant',
        content: 'Three months is a comfortable timeline. Do you have a budget range in mind?'
    },
    {
        role: 'user',
        content: 'Around $500k to $750k'
    },
    {
        role: 'assistant',
        content: 'Excellent. We have some fantastic options in that range. I\'d love to connect you with our specialist who can show you the perfect properties. What\'s the best name to have on your profile?'
    },
    {
        role: 'user',
        content: 'John Doe'
    }
];

// ===== AGENCY CONFIG =====
export const exampleAgencyConfig = {
    agencyId: 'agency_001',
    name: 'Modern Realty Group',
    email: 'contact@modernrealty.com',
    phone: '+1-555-987-6543',
    website: 'https://modernrealty.com',
    address: '456 Market Street, San Francisco, CA 94102',

    // Branding
    logo: 'https://modernrealty.com/logo.png',
    colors: {
        primary: '#1e40af',
        secondary: '#3b82f6',
        accent: '#10b981'
    },

    // AI Agent customization
    agent: {
        name: 'Sarah Chen',
        title: 'Virtual Real Estate Consultant',
        subtitle: 'Specializing in residential properties'
    },

    // Feature toggles
    features: {
        enablePropertySearch: true,
        enableAppointmentBooking: true,
        enableLeadCapture: true,
        enableHumanHandoff: true,
        enableSMS: false,
        enableVideoTour: false
    },

    // Service areas
    serviceAreas: ['San Francisco', 'Oakland', 'Berkeley'],

    // Property specializations
    specializations: ['Residential', 'Luxury Homes', 'Investment Properties'],

    // Contact info for specialists
    specialists: [
        {
            id: 'agent_456',
            name: 'Maria Garcia',
            email: 'maria@modernrealty.com',
            phone: '+1-555-111-2222',
            specialization: 'Residential Sales'
        }
    ],

    // Subscription details
    subscription: {
        plan: 'professional', // starter, professional, enterprise
        billingCycle: 'monthly',
        amount: 29900, // cents
        status: 'active'
    },

    createdAt: new Date(),
    updatedAt: new Date()
};

// ===== SESSION =====
export const exampleSession = {
    sessionId: 'session_abc123',
    agencyId: 'agency_001',
    visitorId: 'visitor_xyz789',

    // Visitor info (optional)
    visitorIP: '192.168.1.1',
    visitorCountry: 'US',
    visitorCity: 'San Francisco',

    // Session metadata
    startedAt: new Date('2024-03-14T10:00:00Z'),
    lastActivityAt: new Date('2024-03-14T10:15:00Z'),
    duration: 900, // seconds
    messageCount: 10,

    // Tracking
    referrer: 'https://modernrealty.com',
    landingPage: 'https://modernrealty.com/homes',

    status: 'active' // active, closed, converted
};

// ===== ANALYTICS =====
export const exampleAnalytics = {
    agencyId: 'agency_001',
    period: 'monthly', // daily, weekly, monthly, yearly
    month: '2024-03',

    // Lead metrics
    totalLeads: 45,
    newLeads: 12,
    qualifiedLeads: 8,
    convertedLeads: 3,
    lostLeads: 2,

    // Booking metrics
    totalBookings: 23,
    completedBookings: 18,
    cancelledBookings: 2,
    noShowBookings: 3,

    // Chat metrics
    totalSessions: 156,
    averageSessionDuration: 300, // seconds
    averageMessagesPerSession: 8,
    chatbotResolutionRate: 0.65, // 65% resolved without human agent

    // Conversion metrics
    leadConversionRate: 0.18, // 18%
    bookingToConversionRate: 0.13, // 13%
    customerLifetimeValue: 12500, // dollars

    // Response metrics
    averageResponseTime: 2.3, // seconds
    peakHour: 14, // 2 PM

    // Top properties
    topProperties: [
        { id: 'prop_001', inquiries: 25 },
        { id: 'prop_002', inquiries: 18 }
    ]
};
