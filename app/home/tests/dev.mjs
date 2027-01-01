// The app with a pretend Claude and its own throw-away library, for tests: node home/tests/dev.mjs [data folder] [port]
import os from 'node:os'; import path from 'node:path';
process.env.IQ_FAKE = '1'; process.env.IQ_DATA = process.argv[2] || path.join(os.tmpdir(), 'iq-home-test'); process.env.IQ_PORT = process.argv[3] || '4181';
await import('../server.mjs');
