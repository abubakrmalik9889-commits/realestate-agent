/**
 * Lead Capture Service
 * Auto-triggers lead form when customer shows strong interest
 */

import { leadsStore } from '../data/leadsStore.js';
import { conversationStore } from '../data/conversationStore.js';
import { emailService } from './emailService.js';
import { crmService } from './crmService.js';
import { followUpService } from './followUpService.js';
import { v4 as uuidv4 } from 'uuid';

export class LeadCaptureService {
    constructor() {
        // Keywords that indicate strong buying/selling/investment interest
        this.buyingKeywords = ['buy', 'purchase', 'looking', 'interested', 'want', 'need', 'property', 'house', 'apartment'];
        this.sellingKeywords = ['sell', 'selling', 'sale', 'property', 'list', 'market'];
        this.investmentKeywords = ['invest', 'investment', 'rental', 'return', 'roi', 'profit'];
    }

    /**
     * Detect if customer is showing strong buying intent
     */
    detectBuyingIntent(message) {
        const lower = message.toLowerCase();
        return this.buyingKeywords.some(keyword => lower.includes(keyword));
    }

    /**
     * Detect if customer is showing strong selling intent
     */
    detectSellingIntent(message) {
        const lower = message.toLowerCase();
        return this.sellingKeywords.some(keyword => lower.includes(keyword));
    }

    /**
     * Detect if customer is showing investment intent
     */
    detectInvestmentIntent(message) {
        const lower = message.toLowerCase();
        return this.investmentKeywords.some(keyword => lower.includes(keyword));
    }

    /**
     * Determine if lead form should be shown
     * Returns true if customer has shown strong interest multiple times
     */
    shouldShowLeadForm(conversationHistory) {
        if (!conversationHistory || conversationHistory.length < 3) {
            return false; // Need at least 2 user messages (including initial)
        }

        // Count user messages with intent
        let intentCount = 0;

        conversationHistory.forEach(msg => {
            if (msg.role === 'user') {
                if (this.detectBuyingIntent(msg.content) ||
                    this.detectSellingIntent(msg.content) ||
                    this.detectInvestmentIntent(msg.content)) {
                    intentCount++;
                }
            }
        });

        // Show form if 2+ intent signals detected
        return intentCount >= 2;
    }

    /**
     * Detect customer intent type from conversation
     */
    detectIntentType(conversationHistory) {
        let buyCount = 0, sellCount = 0, investCount = 0;

        conversationHistory.forEach(msg => {
            if (msg.role === 'user') {
                if (this.detectBuyingIntent(msg.content)) buyCount++;
                if (this.detectSellingIntent(msg.content)) sellCount++;
                if (this.detectInvestmentIntent(msg.content)) investCount++;
            }
        });

        if (buyCount >= sellCount && buyCount >= investCount) return 'buyer';
        if (sellCount > buyCount && sellCount >= investCount) return 'seller';
        if (investCount > buyCount && investCount > sellCount) return 'investor';

        return 'inquiry';
    }

    /**
     * Create a lead from customer data
     */
    createLead(data, score = 0) {
        const priority = score >= 75 ? 'hot' : score >= 45 ? 'warm' : 'cold';
        const lead = {
            id: uuidv4(),
            name: data.name,
            email: data.email,
            phone: data.phone,
            type: data.type || 'inquiry',
            agencyId: data.agencyId,
            sessionId: data.sessionId,
            status: 'new',
            source: 'chat_widget',
            score,
            priority,
            createdAt: new Date().toISOString(),
            lastActivity: new Date().toISOString(),
            notes: data.notes || ''
        };

        leadsStore.add(lead);
        return lead;
    }

    /**
     * Submit lead and send notifications
     */
    async submitLead(leadData) {
        try {
            const conversation = leadData.sessionId
                ? conversationStore.get(leadData.sessionId) || []
                : [];
            const score = this.getLeadScore(conversation, leadData);

            // Create lead in store
            const lead = this.createLead(leadData, score);

            // Send email alert to admin
            if (emailService.isConfigured()) {
                await emailService.sendLeadAlert(lead);
            }

            // Send email confirmation to customer
            if (leadData.email && emailService.isConfigured()) {
                await emailService.sendCustomerConfirmation(leadData);
            }

            // Create automated follow-up schedule
            followUpService.initializeLeadFollowUps(lead);

            // Push lead to external CRM/Sheets webhook
            await crmService.pushLead(lead);

            return {
                success: true,
                lead,
                message: 'Lead captured successfully!',
                emailSent: emailService.isConfigured()
            };
        } catch (error) {
            console.error('Lead capture error:', error);
            throw new Error(`Failed to capture lead: ${error.message}`);
        }
    }

    /**
     * Get lead scoring (how qualified the lead is)
     */
    getLeadScore(conversationHistory, leadData) {
        let score = 0;

        // Has name
        if (leadData.name) score += 20;

        // Has phone
        if (leadData.phone) score += 20;

        // Has email
        if (leadData.email) score += 15;

        // Strong intent signals
        if (this.shouldShowLeadForm(conversationHistory)) score += 25;

        // Multiple messages (engaged conversation)
        if (conversationHistory && conversationHistory.length > 6) score += 20;

        return Math.min(score, 100);
    }
}

export const leadCaptureService = new LeadCaptureService();
