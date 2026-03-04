import dotenv from 'dotenv';

// Load environment variables BEFORE anything else
dotenv.config();

// Now import and start the server
import('./server.js');
