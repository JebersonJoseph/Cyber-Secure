'use server';
import { config } from 'dotenv';
config();

import '@/ai/flows/automated-verdict-generation.ts';
import '@/ai/flows/incident-response-flow.ts';
