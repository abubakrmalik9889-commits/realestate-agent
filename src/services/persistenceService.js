import fs from 'fs';
import path from 'path';

const DATA_DIR = path.resolve(process.cwd(), 'data');

export class PersistenceService {
    ensureDataDir() {
        if (!fs.existsSync(DATA_DIR)) {
            fs.mkdirSync(DATA_DIR, { recursive: true });
        }
    }

    readJson(fileName, fallbackValue) {
        this.ensureDataDir();
        const filePath = path.join(DATA_DIR, fileName);

        try {
            if (!fs.existsSync(filePath)) {
                return fallbackValue;
            }

            const raw = fs.readFileSync(filePath, 'utf-8');
            if (!raw.trim()) {
                return fallbackValue;
            }

            return JSON.parse(raw);
        } catch (error) {
            console.error(`[Persistence] Failed to read ${fileName}:`, error.message);
            return fallbackValue;
        }
    }

    writeJson(fileName, value) {
        this.ensureDataDir();
        const filePath = path.join(DATA_DIR, fileName);

        try {
            fs.writeFileSync(filePath, JSON.stringify(value, null, 2), 'utf-8');
            return true;
        } catch (error) {
            console.error(`[Persistence] Failed to write ${fileName}:`, error.message);
            return false;
        }
    }
}

export const persistenceService = new PersistenceService();
