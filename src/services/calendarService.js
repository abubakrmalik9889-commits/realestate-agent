export class CalendarService {
    constructor() {
        this.webhookUrl = process.env.GOOGLE_CALENDAR_WEBHOOK_URL || '';
        this.enabled = Boolean(this.webhookUrl);
    }

    async createBookingEvent({ booking, lead }) {
        if (!this.enabled) {
            return { success: false, skipped: true, reason: 'Calendar webhook not configured' };
        }

        try {
            const response = await fetch(this.webhookUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    event: 'calendar.booking',
                    timestamp: new Date().toISOString(),
                    data: {
                        bookingId: booking.id,
                        title: `${booking.type === 'consultation_call' ? 'Consultation Call' : 'Property Visit'} - ${lead?.name || booking.leadId}`,
                        date: booking.date,
                        time: booking.time,
                        durationMinutes: 30,
                        lead: lead || null,
                        notes: booking.notes || ''
                    }
                })
            });

            if (!response.ok) {
                throw new Error(`Calendar webhook failed: ${response.status}`);
            }

            return { success: true };
        } catch (error) {
            console.error('[Calendar] Booking sync error:', error.message);
            return { success: false, error: error.message };
        }
    }
}

export const calendarService = new CalendarService();
