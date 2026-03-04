/**
 * Leads data store
 * In production, this would be a database (MongoDB, PostgreSQL, etc.)
 */
import { persistenceService } from '../services/persistenceService.js';

export class LeadsStore {
    constructor() {
        this.leads = persistenceService.readJson('leads.json', []);
    }

    add(lead) {
        this.leads.push(lead);
        this.persist();
        return lead;
    }

    getById(id) {
        return this.leads.find((lead) => lead.id === id);
    }

    getByAgency(agencyId) {
        return this.leads.filter((lead) => lead.agencyId === agencyId);
    }

    getByEmail(email) {
        return this.leads.find((lead) => lead.email === email.toLowerCase());
    }

    getAll() {
        return this.leads;
    }

    update(lead) {
        const index = this.leads.findIndex((l) => l.id === lead.id);
        if (index !== -1) {
            this.leads[index] = lead;
            this.persist();
            return lead;
        }
        return null;
    }

    delete(id) {
        this.leads = this.leads.filter((lead) => lead.id !== id);
        this.persist();
    }

    getStats(agencyId) {
        const filtered = this.getByAgency(agencyId);
        return {
            total: filtered.length,
            new: filtered.filter((l) => l.status === 'new').length,
            contacted: filtered.filter((l) => l.status === 'contacted').length,
            qualified: filtered.filter((l) => l.status === 'qualified').length,
            converted: filtered.filter((l) => l.status === 'converted').length,
            lost: filtered.filter((l) => l.status === 'lost').length
        };
    }

    persist() {
        persistenceService.writeJson('leads.json', this.leads);
    }
}

export const leadsStore = new LeadsStore();
