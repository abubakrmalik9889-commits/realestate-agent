export class CRMService {
    constructor() {
        this.webhookUrl = process.env.CRM_WEBHOOK_URL || '';
        this.enabled = Boolean(this.webhookUrl);
    }

    async pushLead(lead) {
        if (!this.enabled) {
            return { success: false, skipped: true, reason: 'CRM webhook not configured' };
        }

        try {
            const response = await fetch(this.webhookUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    event: 'lead.created',
                    timestamp: new Date().toISOString(),
                    data: lead
                })
            });

            if (!response.ok) {
                throw new Error(`CRM webhook failed: ${response.status}`);
            }

            return { success: true };
        } catch (error) {
            console.error('[CRM] Lead sync error:', error.message);
            return { success: false, error: error.message };
        }
    }

    async pushBooking(booking) {
        if (!this.enabled) {
            return { success: false, skipped: true, reason: 'CRM webhook not configured' };
        }

        try {
            const response = await fetch(this.webhookUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    event: 'booking.created',
                    timestamp: new Date().toISOString(),
                    data: booking
                })
            });

            if (!response.ok) {
                throw new Error(`CRM webhook failed: ${response.status}`);
            }

            return { success: true };
        } catch (error) {
            console.error('[CRM] Booking sync error:', error.message);
            return { success: false, error: error.message };
        }
    }
}

export const crmService = new CRMService();
