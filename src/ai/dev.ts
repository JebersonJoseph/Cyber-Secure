import { config } from 'dotenv';
config();

import '@/ai/flows/automated-verdict-generation.ts';
import '@/ai/flows/analyze-phishing-scam.ts';
import '@/ai/flows/generate-threat-image.ts';