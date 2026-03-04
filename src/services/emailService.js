/**
 * Email Service
 * Send admin/customer notifications via SMTP
 */

import nodemailer from 'nodemailer';

export class EmailService {
    constructor() {
        this.enabled = !!(
            process.env.SMTP_HOST &&
            process.env.SMTP_PORT &&
            process.env.SMTP_USER &&
            process.env.SMTP_PASS &&
            process.env.ADMIN_EMAIL
        );

        if (this.enabled) {
            this.transporter = nodemailer.createTransport({
                host: process.env.SMTP_HOST,
                port: parseInt(process.env.SMTP_PORT),
                secure: process.env.SMTP_PORT === '465',
                auth: {
                    user: process.env.SMTP_USER,
                    pass: process.env.SMTP_PASS
                }
            });
        }
    }

    async sendLeadAlert(leadData) {
        if (!this.enabled) {
            console.log('[EMAIL] Service not configured. Email would be sent to:', process.env.ADMIN_EMAIL);
            return { success: true, mock: true, message: 'Email queued (mock mode)' };
        }

        try {
            const subject = `New Lead Alert - ${leadData.name}`;
            const html = this.generateLeadHtml(leadData);

            const result = await this.transporter.sendMail({
                from: process.env.SMTP_USER,
                to: process.env.ADMIN_EMAIL,
                subject,
                html
            });

            console.log(`[EMAIL] Lead alert sent to ${process.env.ADMIN_EMAIL}`);
            return { success: true, messageId: result.messageId, email: process.env.ADMIN_EMAIL };
        } catch (error) {
            console.error('[EMAIL] Lead alert error:', error.message);
            return { success: false, error: error.message };
        }
    }

    async sendCustomerConfirmation(leadData) {
        if (!this.enabled) {
            console.log('[EMAIL] Customer confirmation would be sent to:', leadData.email);
            return { success: true, mock: true };
        }

        try {
            const subject = 'Thank you for your inquiry - Real Estate Agency';
            const html = this.generateCustomerHtml(leadData);

            const result = await this.transporter.sendMail({
                from: process.env.SMTP_USER,
                to: leadData.email,
                subject,
                html
            });

            console.log(`[EMAIL] Customer confirmation sent to ${leadData.email}`);
            return { success: true, messageId: result.messageId };
        } catch (error) {
            console.error('[EMAIL] Customer confirmation error:', error.message);
            return { success: false, error: error.message };
        }
    }

    async sendBookingNotifications(booking, lead) {
        if (!this.enabled) {
            return { success: false, skipped: true, reason: 'Email service not configured' };
        }

        const adminResult = await this.sendBookingAdminAlert(booking, lead);
        let customerResult = { success: false, skipped: true, reason: 'Lead email missing' };

        if (lead?.email) {
            customerResult = await this.sendBookingCustomerConfirmation(booking, lead);
        }

        return {
            success: adminResult.success || customerResult.success,
            adminEmailSent: adminResult.success,
            customerEmailSent: customerResult.success
        };
    }

    async sendBookingAdminAlert(booking, lead) {
        try {
            const subject = `New Booking - ${lead?.name || booking.leadId} (${booking.date} ${booking.time})`;
            const html = this.generateBookingAdminHtml(booking, lead);
            const result = await this.transporter.sendMail({
                from: process.env.SMTP_USER,
                to: process.env.ADMIN_EMAIL,
                subject,
                html
            });
            return { success: true, messageId: result.messageId };
        } catch (error) {
            console.error('[EMAIL] Booking admin alert error:', error.message);
            return { success: false, error: error.message };
        }
    }

    async sendBookingCustomerConfirmation(booking, lead) {
        try {
            const subject = 'Your booking is scheduled';
            const html = this.generateBookingCustomerHtml(booking, lead);
            const result = await this.transporter.sendMail({
                from: process.env.SMTP_USER,
                to: lead.email,
                subject,
                html
            });
            return { success: true, messageId: result.messageId };
        } catch (error) {
            console.error('[EMAIL] Booking customer email error:', error.message);
            return { success: false, error: error.message };
        }
    }

    async sendFollowUpEmail(leadData, stage = 'day1') {
        if (!this.enabled || !leadData?.email) {
            return { success: false, skipped: true };
        }

        try {
            const subject =
                stage === 'day3'
                    ? 'Still Looking? New Property Matches Are Available'
                    : 'Quick Follow-up on Your Property Inquiry';

            const html = this.generateFollowUpHtml(leadData, stage);
            const result = await this.transporter.sendMail({
                from: process.env.SMTP_USER,
                to: leadData.email,
                subject,
                html
            });

            return { success: true, messageId: result.messageId };
        } catch (error) {
            console.error('[EMAIL] Follow-up error:', error.message);
            return { success: false, error: error.message };
        }
    }

    generateLeadHtml(lead) {
        return this.buildEmailLayout({
            title: 'New Lead Alert',
            subtitle: 'A new lead has been captured from your website chat.',
            rows: [
                ['Name', lead.name || 'N/A'],
                ['Email', lead.email ? `<a href="mailto:${lead.email}">${lead.email}</a>` : 'N/A'],
                ['Phone', lead.phone ? `<a href="tel:${lead.phone}">${lead.phone}</a>` : 'N/A'],
                ['Intent', this.formatIntent(lead.type)],
                ['Priority', lead.priority || 'cold'],
                ['Score', String(lead.score || 0)],
                ['Time', new Date(lead.createdAt).toLocaleString()]
            ]
        });
    }

    generateCustomerHtml(lead) {
        return this.buildEmailLayout({
            title: `Thank you, ${lead.name || 'there'}`,
            subtitle: 'Your inquiry has been received. Our specialist will contact you shortly.',
            rows: [
                ['Name', lead.name || 'N/A'],
                ['Email', lead.email || 'N/A'],
                ['Phone', lead.phone || 'Not provided'],
                ['Reference', lead.id || 'Lead request']
            ],
            footerNote: 'This is an automated confirmation email.'
        });
    }

    generateBookingAdminHtml(booking, lead) {
        return this.buildEmailLayout({
            title: 'New Booking Received',
            subtitle: 'A customer has scheduled an appointment.',
            rows: [
                ['Lead', lead?.name || booking.leadId],
                ['Email', lead?.email || 'N/A'],
                ['Phone', lead?.phone || 'N/A'],
                ['Type', booking.type === 'consultation_call' ? 'Consultation Call' : 'Property Visit'],
                ['Date', booking.date],
                ['Time', booking.time],
                ['Property', booking.property || 'N/A'],
                ['Booking ID', booking.id]
            ]
        });
    }

    generateBookingCustomerHtml(booking, lead) {
        return this.buildEmailLayout({
            title: 'Your Booking Is Confirmed',
            subtitle: 'Thank you for scheduling with us. Here are your appointment details.',
            rows: [
                ['Name', lead?.name || 'Customer'],
                ['Type', booking.type === 'consultation_call' ? 'Consultation Call' : 'Property Visit'],
                ['Date', booking.date],
                ['Time', booking.time],
                ['Property', booking.property || 'To be confirmed'],
                ['Booking ID', booking.id]
            ],
            footerNote: 'If you need to reschedule, reply to this email.'
        });
    }

    generateFollowUpHtml(lead, stage) {
        const message =
            stage === 'day3'
                ? 'We wanted to check in again and share fresh opportunities that may match your needs.'
                : 'Just following up to help you move forward with the right property options.';

        return this.buildEmailLayout({
            title: 'Quick Follow-up',
            subtitle: message,
            rows: [
                ['Name', lead.name || 'N/A'],
                ['Email', lead.email || 'N/A'],
                ['Next Step', 'Reply with preferred area, budget, and timeline']
            ]
        });
    }

    buildEmailLayout({ title, subtitle, rows = [], footerNote }) {
        const rowsHtml = rows
            .map(
                ([label, value]) => `
                <tr>
                    <td style="padding:10px 12px;border-bottom:1px solid #edf2f7;width:36%;color:#64748b;font-size:13px;">${label}</td>
                    <td style="padding:10px 12px;border-bottom:1px solid #edf2f7;color:#0f172a;font-size:14px;font-weight:600;">${value}</td>
                </tr>
            `
            )
            .join('');

        return `
            <!DOCTYPE html>
            <html>
            <body style="margin:0;padding:24px;background:#f1f5f9;font-family:Segoe UI,Arial,sans-serif;color:#0f172a;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                    <tr>
                        <td align="center">
                            <table role="presentation" width="640" cellpadding="0" cellspacing="0" style="max-width:640px;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e2e8f0;">
                                <tr>
                                    <td style="padding:22px 24px;background:#0f172a;color:#ffffff;">
                                        <div style="font-size:22px;font-weight:700;letter-spacing:.2px;">${title}</div>
                                        <div style="font-size:14px;color:#cbd5e1;margin-top:6px;">${subtitle}</div>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding:20px 24px;">
                                        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e2e8f0;border-radius:10px;overflow:hidden;">
                                            ${rowsHtml}
                                        </table>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding:14px 24px;background:#f8fafc;color:#64748b;font-size:12px;">
                                        ${footerNote || `Real Estate AI Chat Agent | ${new Date().getFullYear()}`}
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>
            </body>
            </html>
        `;
    }

    formatIntent(type) {
        const intents = {
            buyer: 'Looking to Buy',
            seller: 'Looking to Sell',
            investor: 'Investment Opportunity',
            inquiry: 'General Inquiry'
        };
        return intents[type] || type;
    }

    isConfigured() {
        return this.enabled;
    }

    getStatus() {
        return {
            enabled: this.enabled,
            adminEmail: process.env.ADMIN_EMAIL || 'Not configured',
            smtpHost: process.env.SMTP_HOST || 'Not configured'
        };
    }
}

export const emailService = new EmailService();
