import { spawn } from 'node:child_process';
import process from 'node:process';
const children = [spawn(process.execPath, ['--import', 'tsx', 'apps/api/server.ts'], { stdio: 'inherit' }), spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1'], { stdio: 'inherit' })];
let stopping = false;
function stop() { if (stopping) return; stopping = true; for (const child of children) child.kill(); }
for (const child of children) { child.on('error', stop); child.on('exit', (code) => { stop(); if (code) process.exitCode = code; }); }
process.on('SIGINT', stop); process.on('SIGTERM', stop);
