/**
 * Bookings data store
 * In production, use a real database
 */
import { persistenceService } from '../services/persistenceService.js';

export class BookingsStore {
    constructor() {
        this.bookings = persistenceService.readJson('bookings.json', []);
    }

    add(booking) {
        this.bookings.push(booking);
        this.persist();
        return booking;
    }

    getById(id) {
        return this.bookings.find((b) => b.id === id);
    }

    getByLeadId(leadId) {
        return this.bookings.filter((b) => b.leadId === leadId);
    }

    getByAgency(agencyId) {
        return this.bookings.filter((b) => b.agencyId === agencyId);
    }

    getAll() {
        return this.bookings;
    }

    update(booking) {
        const index = this.bookings.findIndex((b) => b.id === booking.id);
        if (index !== -1) {
            this.bookings[index] = booking;
            this.persist();
            return booking;
        }
        return null;
    }

    delete(id) {
        this.bookings = this.bookings.filter((b) => b.id !== id);
        this.persist();
    }

    getUpcoming(agencyId) {
        const now = new Date();
        return this.getByAgency(agencyId).filter((b) => {
            const bookingDate = new Date(b.date);
            return bookingDate > now && b.status !== 'cancelled';
        });
    }

    persist() {
        persistenceService.writeJson('bookings.json', this.bookings);
    }
}

export const bookingsStore = new BookingsStore();
