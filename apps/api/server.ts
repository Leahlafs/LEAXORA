import { readFileSync, existsSync } from 'node:fs';
import { z } from 'zod';
import { createAccountServer } from './app';
import { supabaseBackend } from './backend';

const schema = z.object({ url: z.url().refine((v) => new URL(v).protocol === 'https:'), publishableKey: z.string().startsWith('sb_publishable_') });
let config: z.infer<typeof schema> | null = null;
try {
  const input: unknown = process.env.LEAXORA_SUPABASE_URL ? { url: process.env.LEAXORA_SUPABASE_URL, publishableKey: process.env.LEAXORA_SUPABASE_PUBLISHABLE_KEY } : existsSync('.local/account-server.json') ? JSON.parse(readFileSync('.local/account-server.json', 'utf8')) : null;
  if (input !== null) config = schema.parse(input);
} catch { console.error('Configuración de cuentas inválida. No se inicia el servidor.'); process.exit(1); }
const origins = process.env.LEAXORA_ORIGINS?.split(',') ?? ['http://127.0.0.1:5180', 'http://127.0.0.1:4180', 'http://127.0.0.1:5181'];
const secureCookie = origins.every((origin) => origin.startsWith('https://'));
if (!secureCookie && origins.some((origin) => !/^http:\/\/127\.0\.0\.1:\d+$/.test(origin))) throw new Error('Usa HTTPS fuera del entorno local.');
const server = createAccountServer({ backend: config ? supabaseBackend(config.url, config.publishableKey) : null, origins, secureCookie, registrationReady: process.env.LEAXORA_REGISTRATION_READY === 'true' });
server.listen(5182, '127.0.0.1', () => console.log(`API LEAXORA en 127.0.0.1:5182 · cuentas ${config ? 'configuradas' : 'no configuradas'}`));
server.on('error', () => { console.error('No se pudo iniciar la API en el puerto 5182.'); process.exit(1); });
for (const signal of ['SIGINT', 'SIGTERM'] as const) process.on(signal, () => server.close(() => process.exit(0)));
