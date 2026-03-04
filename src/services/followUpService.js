import { leadsStore } from '../data/leadsStore.js';
import { emailService } from './emailService.js';

const DAY_MS = 24 * 60 * 60 * 1000;

export class FollowUpService {
    constructor() {
        this.intervalHandle = null;
    }

    start() {
        if (this.intervalHandle) return;
        this.intervalHandle = setInterval(() => {
            this.runDueFollowUps().catch((error) => {
                console.error('[FollowUp] Runner error:', error.message);
            });
        }, 10 * 60 * 1000);
    }

    initializeLeadFollowUps(lead) {
        lead.followUps = {
            day1: {
                dueAt: new Date(Date.now() + DAY_MS).toISOString(),
                sentAt: null
            },
            day3: {
                dueAt: new Date(Date.now() + 3 * DAY_MS).toISOString(),
                sentAt: null
            }
        };
        leadsStore.update(lead);
    }

    async runDueFollowUps() {
        if (!emailService.isConfigured()) {
            return { success: false, skipped: true, reason: 'Email not configured' };
        }

        const now = Date.now();
        let sentCount = 0;
        const leads = leadsStore.getAll();

        for (const lead of leads) {
            if (!lead.email || !lead.followUps) continue;

            const { day1, day3 } = lead.followUps;

            if (day1?.dueAt && !day1.sentAt && new Date(day1.dueAt).getTime() <= now) {
                const sent = await emailService.sendFollowUpEmail(lead, 'day1');
                if (sent.success) {
                    lead.followUps.day1.sentAt = new Date().toISOString();
                    sentCount++;
                }
            }

            if (day3?.dueAt && !day3.sentAt && new Date(day3.dueAt).getTime() <= now) {
                const sent = await emailService.sendFollowUpEmail(lead, 'day3');
                if (sent.success) {
                    lead.followUps.day3.sentAt = new Date().toISOString();
                    sentCount++;
                }
            }

            leadsStore.update(lead);
        }

        return { success: true, sentCount };
    }
}

export const followUpService = new FollowUpService();
