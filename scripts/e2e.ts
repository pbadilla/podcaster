import { spawn, type ChildProcess } from 'node:child_process';

const MOCK_PORT = Number(process.env.MOCK_ITUNES_PORT ?? 4010);
const APP_PORT = Number(process.env.E2E_PORT ?? 3100);
const APP_URL = `http://localhost:${APP_PORT}`;
const interactive = process.argv.includes('--open');

const env = {
  ...process.env,
  ITUNES_API_URL: `http://localhost:${MOCK_PORT}`,
  NEXT_PUBLIC_CORS_PROXY_URL: `http://localhost:${MOCK_PORT}/proxy?url=`,
  MOCK_ITUNES_PORT: String(MOCK_PORT),
  MOCK_LOOKUP_DELAY_MS: process.env.MOCK_LOOKUP_DELAY_MS ?? '1500',
  NEXT_DIST_DIR: '.next-e2e',
  PORT: String(APP_PORT),
  NEXT_TELEMETRY_DISABLED: '1',
};

const children: ChildProcess[] = [];

function start(command: string, args: string[]): ChildProcess {
  const child = spawn(command, args, { env, stdio: 'inherit', detached: true });
  children.push(child);
  return child;
}

function run(command: string, args: string[]): Promise<number> {
  return new Promise((resolve) => {
    start(command, args).on('exit', (code) => resolve(code ?? 1));
  });
}

function stopAll(): void {
  for (const child of children) {
    if (child.pid && child.exitCode === null) {
      try {
        process.kill(-child.pid, 'SIGTERM');
      } catch {}
    }
  }
}

async function isUp(url: string): Promise<boolean> {
  try {
    await fetch(url);
    return true;
  } catch {
    return false;
  }
}

async function waitFor(url: string, timeoutMs = 60_000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (await isUp(url)) return;
    await Bun.sleep(250);
  }
  throw new Error(`Timed out waiting for ${url}`);
}

async function main(): Promise<number> {
  for (const [name, port] of [
    ['mock', MOCK_PORT],
    ['app', APP_PORT],
  ] as const) {
    if (await isUp(`http://localhost:${port}`)) {
      console.error(`[e2e] port ${port} (${name}) is already in use. Free it or set another port.`);
      return 1;
    }
  }

  start('bun', ['run', 'scripts/mock-itunes-server.ts']);
  await waitFor(`http://localhost:${MOCK_PORT}/health`);

  console.info('[e2e] building the app against the mock API...');
  const buildCode = await run('bun', ['run', 'build']);
  if (buildCode !== 0) return buildCode;

  start('bunx', ['next', 'start']);
  await waitFor(APP_URL);

  return run('bunx', [
    'cypress',
    interactive ? 'open' : 'run',
    '--e2e',
    '--config',
    `baseUrl=${APP_URL}`,
  ]);
}

process.on('SIGINT', () => {
  stopAll();
  process.exit(130);
});

const code = await main().catch((error: unknown) => {
  console.error('[e2e]', error);
  return 1;
});
stopAll();
process.exit(code);
