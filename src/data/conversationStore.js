/**
 * In-memory conversation store
 * For production, use Redis or database
 */
import { persistenceService } from '../services/persistenceService.js';

export class ConversationStore {
    constructor() {
        this.store = new Map(
            Object.entries(persistenceService.readJson('conversations.json', {}))
        );
        this.metadata = new Map(
            Object.entries(persistenceService.readJson('conversation-metadata.json', {}))
        );

        // Cleanup expired conversations every 1 hour
        setInterval(() => this.cleanup(), 60 * 60 * 1000);
    }

    set(sessionId, conversation) {
        this.store.set(sessionId, conversation);
        this.metadata.set(sessionId, {
            created: this.metadata.has(sessionId) ? this.metadata.get(sessionId).created : Date.now(),
            lastAccess: Date.now()
        });
        this.persist();
    }

    get(sessionId) {
        if (this.metadata.has(sessionId)) {
            const meta = this.metadata.get(sessionId);
            meta.lastAccess = Date.now();
        }
        return this.store.get(sessionId);
    }

    getAll() {
        return Object.fromEntries(this.store);
    }

    delete(sessionId) {
        this.store.delete(sessionId);
        this.metadata.delete(sessionId);
        this.persist();
    }

    setMeta(sessionId, patch) {
        const current = this.metadata.get(sessionId) || {
            created: Date.now(),
            lastAccess: Date.now()
        };
        this.metadata.set(sessionId, {
            ...current,
            ...patch,
            lastAccess: Date.now()
        });
        this.persist();
    }

    getMeta(sessionId) {
        return this.metadata.get(sessionId) || null;
    }

    cleanup() {
        const now = Date.now();
        const timeout = 24 * 60 * 60 * 1000; // 24 hours

        for (const [sessionId, meta] of this.metadata.entries()) {
            if (now - meta.lastAccess > timeout) {
                this.delete(sessionId);
                console.log(`[Cleanup] Removed expired conversation: ${sessionId}`);
            }
        }
    }

    persist() {
        persistenceService.writeJson('conversations.json', Object.fromEntries(this.store));
        persistenceService.writeJson('conversation-metadata.json', Object.fromEntries(this.metadata));
    }
}

export const conversationStore = new ConversationStore();
