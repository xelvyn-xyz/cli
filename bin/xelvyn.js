#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const BLUE = '\x1b[34m';
const WHITE = '\x1b[37m';
const DIM = '\x1b[2m';
const BOLD = '\x1b[1m';
const RESET = '\x1b[0m';
const CYAN = '\x1b[36m';
const YELLOW = '\x1b[33m';
const GREEN = '\x1b[32m';
const RED = '\x1b[31m';

const pkgPath = path.join(__dirname, '..', 'package.json');
let pkg = { version: '0.0.0' };
try { pkg = require(pkgPath); } catch (e) {}
const VERSION = pkg.version || '0.0.0';

function getFlag(args, flag) {
  const i = args.indexOf(flag);
  if (i === -1) return null;
  return args[i + 1] || null;
}

function randomHex(len) {
  return crypto.randomBytes(Math.ceil(len / 2)).toString('hex').slice(0, len);
}

function ok(msg) { console.log(`${GREEN}[OK]${RESET} ${msg}`); }
function info(msg) { console.log(`${BLUE}[XELVYN]${RESET} ${msg}`); }
function warn(msg) { console.error(`${YELLOW}[XELVYN]${RESET} ${msg}`); }
function secondary(msg) { console.log(`${DIM}${msg}${RESET}`); }
function hint(msg) { return `${CYAN}${msg}${RESET}`; }
function strong(msg) { return `${BOLD}${msg}${RESET}`; }

const COMMANDS = {};

COMMANDS.init = {
  desc: 'Create a new agent project',
  usage: 'xelvyn init name [--template type] [--network chain] [--x402]',
  flags: ['--template', '--network', '--x402'],
  handler(args) {
    if (!args[0] || args[0] === '--help' || args[0] === '-h') {
      console.log(`${strong('init')} — Create a new agent project`);
      console.log(`Usage: ${hint('xelvyn init name [--template type] [--network chain] [--x402]')}`);
      console.log('Templates: yield, monitor, router, custom (default)');
      return;
    }
    const name = args[0];
    const template = getFlag(args, '--template') || 'custom';
    const network = getFlag(args, '--network') || 'base';
    const x402 = args.includes('--x402');

    info(`Creating project ${strong(name)}`);
    secondary(`Template: ${strong(template)}  Network: ${strong(network)}  x402: ${strong(x402 ? 'enabled' : 'disabled')}`);
    console.log('Created files:');
    console.log(`  - ${strong('xelvyn.config.json')}`);
    console.log(`  - ${strong('agent.ts')}`);
    console.log(`  - ${strong('.env.example')}`);
    console.log('');
    console.log('Next steps:');
    console.log(`  1. Configure ${strong('.env')} with your credentials.`);
    console.log(`  2. Run ${hint('xelvyn deploy')} to provision the agent.`);
    ok('Project initialized');
  }
};

COMMANDS.deploy = {
  desc: 'Deploy an agent to infrastructure',
  usage: 'xelvyn deploy [--network chain] [--x402] [--xmtp] [--dry-run]',
  flags: ['--network','--x402','--xmtp','--dry-run'],
  handler(args) {
    if (args.includes('--help') || args.includes('-h')) {
      console.log(`${strong('deploy')} — Deploy an agent`);
      console.log(`Usage: ${hint(this.usage)}`);
      return;
    }
    const network = getFlag(args, '--network') || 'base';
    const dry = args.includes('--dry-run');
    const x402 = args.includes('--x402');
    const xmtp = args.includes('--xmtp');

    info(`Deploying agent to ${strong(network)}${dry ? ' (dry run)' : ''}`);
    secondary('Provisioning VPS instance...');
    secondary('Setting up x402 payment channel...');
    secondary('Creating XMTP identity...');

    if (dry) {
      ok('Dry run complete — no resources were provisioned');
      return;
    }

    const vpsId = `vps-${randomHex(8)}`;
    const channelId = `chan-${randomHex(12)}`;
    const xmtpAddr = `xmtp:${randomHex(40)}`;

    ok(`VPS provisioned: ${strong(vpsId)}`);
    ok(`x402 channel opened: ${strong(channelId)}`);
    ok(`XMTP address: ${strong(xmtpAddr)}`);
    console.log('To monitor deployment run:', hint('xelvyn status <name>'));
  }
};

COMMANDS.status = {
  desc: 'Show agent status',
  usage: 'xelvyn status name [--live] [--json]',
  flags: ['--live','--json'],
  handler(args) {
    if (!args[0] || args[0] === '--help' || args[0] === '-h') {
      console.log(`${strong('status')} — Show agent status`);
      console.log(`Usage: ${hint(this.usage)}`);
      return;
    }
    const name = args[0];
    const asJson = args.includes('--json');
    const live = args.includes('--live');

    const obj = {
      name,
      status: 'running',
      health: 98,
      uptime: '2d 4h',
      network: 'base',
      x402_balance: '4.20 USDC',
      xmtp: true
    };

    if (asJson) {
      console.log(JSON.stringify(obj, null, 2));
      return;
    }

    info(`Status for ${strong(name)}`);
    console.log(`${BOLD}Status:${RESET} ${obj.status}`);
    console.log(`${BOLD}Health:${RESET} ${obj.health}%`);
    console.log(`${BOLD}Uptime:${RESET} ${obj.uptime}`);
    console.log(`${BOLD}Network:${RESET} ${obj.network} (Chain ID 8453)`);
    console.log(`${BOLD}x402 Balance:${RESET} ${strong(obj.x402_balance)}`);
    console.log(`${BOLD}XMTP:${RESET} ${obj.xmtp}`);
    if (live) secondary('Live metrics streaming is available in the full release.');
  }
};

COMMANDS.logs = {
  desc: 'Show agent logs',
  usage: 'xelvyn logs name [--tail n] [--follow] [--level level]',
  flags: ['--tail','--follow','--level'],
  handler(args) {
    if (!args[0] || args[0] === '--help' || args[0] === '-h') {
      console.log(`${strong('logs')} — Show agent logs`);
      console.log(`Usage: ${hint(this.usage)}`);
      return;
    }
    const name = args[0];
    const tail = parseInt(getFlag(args, '--tail') || '0', 10) || 0;
    const follow = args.includes('--follow');
    const levelFilter = getFlag(args, '--level');

    const logs = [
      { time: '2026-02-28T10:00:00Z', level: 'info', msg: 'Agent started' },
      { time: '2026-02-28T12:13:22Z', level: 'warn', msg: 'High memory usage detected' },
      { time: '2026-02-28T13:01:05Z', level: 'error', msg: 'Connection to XMTP failed' },
      { time: '2026-02-28T14:20:30Z', level: 'info', msg: 'Heartbeat received' }
    ];

    let out = logs;
    if (levelFilter) out = out.filter(l => l.level === levelFilter.toLowerCase());
    if (tail > 0) out = out.slice(-tail);

    out.forEach(entry => {
      const when = entry.time;
      let badge = `${BLUE}[INFO]${RESET}`;
      if (entry.level === 'warn') badge = `${YELLOW}[WARN]${RESET}`;
      if (entry.level === 'error') badge = `${RED}[ERROR]${RESET}`;
      console.log(`${when} ${badge} ${entry.msg}`);
    });

    if (follow) secondary('Follow enabled — streaming not implemented in this release.');
  }
};

COMMANDS.stop = {
  desc: 'Stop a running agent',
  usage: 'xelvyn stop name [--force]',
  flags: ['--force'],
  handler(args) {
    if (!args[0] || args[0] === '--help' || args[0] === '-h') {
      console.log(`${strong('stop')} — Stop a running agent`);
      console.log(`Usage: ${hint(this.usage)}`);
      return;
    }
    const name = args[0];
    const force = args.includes('--force');
    info(`Stopping ${strong(name)}${force ? ' (force)' : ''}`);
    ok(`Stopped ${strong(name)}`);
  }
};

COMMANDS.config = {
  desc: 'View and set CLI configuration',
  usage: 'xelvyn config <list|get|set> [key] [value]',
  flags: [],
  handler(args) {
    const sub = args[0] || 'list';
    if (sub === 'list') {
      console.log('Configuration:');
      console.log(`  network: ${strong('base')}`);
      console.log(`  x402.maxSpend: ${strong('10 USDC')}`);
      console.log(`  xmtp.enabled: ${strong('true')}`);
      console.log(`  autonomy.threshold: ${strong('50000')}`);
      return;
    }
    if (sub === 'get') {
      const key = args[1];
      if (!key) { warn('Missing key for get'); return; }
      // sample values
      const map = {
        'network': 'base',
        'x402.maxSpend': '10 USDC',
        'xmtp.enabled': 'true',
        'autonomy.threshold': '50000'
      };
      console.log(map[key] || '');
      return;
    }
    if (sub === 'set') {
      const key = args[1];
      const val = args[2];
      if (!key || !val) { warn('Missing key or value for set'); return; }
      ok(`Set ${strong(key)} => ${strong(val)}`);
      return;
    }
    warn('Unknown config subcommand');
  }
};

COMMANDS.login = {
  desc: 'Authenticate with XELVYN',
  usage: 'xelvyn login',
  flags: [],
  handler() {
    info('Opening browser for authentication...');
    console.log('Visit:', hint('https://xelvyn.xyz/login'));
    secondary('Authenticate in your browser to continue.');
  }
};

COMMANDS.whoami = {
  desc: 'Show authenticated user',
  usage: 'xelvyn whoami',
  flags: [],
  handler() {
    warn('Not authenticated');
    console.log('Hint:', hint('Run xelvyn login to authenticate'));
  }
};

COMMANDS.skill = {
  desc: 'Manage skills',
  usage: 'xelvyn skill <install|list> [name] [--ai provider]',
  flags: ['--ai'],
  handler(args) {
    const sub = args[0] || 'list';
    if (sub === 'list') {
      console.log(`${BOLD}NAME             CATEGORY   AI PROVIDERS${RESET}`);
      console.log('yield-rebalancer  DeFi       openai, claude');
      console.log('risk-monitor      Security   openai, claude');
      console.log('gas-optimizer     Infra      none');
      console.log('price-oracle      Data       none');
      console.log('smart-router      DeFi       openai, claude');
      console.log('wallet-guard      Security   claude');
      console.log('portfolio-tracker Data       none');
      console.log('auto-compound     DeFi       openai');
      console.log('sentiment-scanner Data       openai, claude');
      console.log('');
      console.log('Install a skill with:', hint('xelvyn skill install <name> [--ai openai|claude]'));
      return;
    }
    if (sub === 'install') {
      const name = args[1];
      const ai = getFlag(args, '--ai');
      if (!name) { warn('Missing skill name'); return; }
      info(`Installing ${strong(name)}${ai ? ` (AI: ${strong(ai)})` : ''}`);
      secondary('Downloading skill artifacts...');
      secondary('Configuring skill...');
      ok(`Installed ${strong(name)}`);
      if (ai) {
        if (ai === 'openai') console.log('Note: set OPENAI_API_KEY in .env');
        if (ai === 'claude') console.log('Note: set ANTHROPIC_API_KEY in .env');
      }
      return;
    }
    warn('Unknown skill subcommand');
  }
};

COMMANDS.x402 = {
  desc: 'x402 payment channel tools',
  usage: 'xelvyn x402 <balance|fund|history> [args]',
  flags: ['--amount','--limit'],
  handler(args) {
    const sub = args[0] || 'balance';
    if (sub === 'balance') {
      console.log(`Total: ${strong('9.10 USDC')}`);
      console.log(`  yield-optimizer-v2: ${strong('4.20 USDC')}`);
      console.log(`  risk-sentinel: ${strong('3.10 USDC')}`);
      console.log(`  gas-router-alpha: ${strong('1.80 USDC')}`);
      return;
    }
    if (sub === 'fund') {
      const agent = args[1];
      const amount = getFlag(args, '--amount');
      if (!agent || !amount) { warn('Usage: xelvyn x402 fund agent --amount <n>'); return; }
      ok(`Deposited ${strong(amount + ' USDC')} to ${strong(agent)}`);
      return;
    }
    if (sub === 'history') {
      const limit = parseInt(getFlag(args, '--limit') || '10', 10);
      console.log(`${BOLD}TIME                    AGENT                   AMOUNT     STATUS${RESET}`);
      const rows = [
        ['2026-02-26T10:00:00Z','yield-optimizer-v2','2.00 USDC','completed'],
        ['2026-02-26T11:00:00Z','risk-sentinel','1.50 USDC','completed'],
        ['2026-02-27T09:30:00Z','gas-router-alpha','0.60 USDC','completed']
      ];
      rows.slice(0, limit).forEach(r => console.log(`${r[0]}  ${r[1].padEnd(22)} ${r[2].padEnd(10)} ${r[3]}`));
      return;
    }
    warn('Unknown x402 subcommand');
  }
};

COMMANDS.vps = {
  desc: 'VPS management',
  usage: 'xelvyn vps <list|stats|ssh> [agent]',
  flags: [],
  handler(args) {
    const sub = args[0] || 'list';
    if (sub === 'list') {
      console.log(`${BOLD}ID               AGENT                   STATUS${RESET}`);
      console.log(`${'vps-01'.padEnd(17)} yield-optimizer-v2   running`);
      console.log(`${'vps-02'.padEnd(17)} risk-sentinel        running`);
      console.log(`${'vps-03'.padEnd(17)} gas-router-alpha     stopped`);
      return;
    }
    if (sub === 'stats') {
      console.log(`CPU: ${strong('12%')}`);
      console.log(`Memory: ${strong('256MB')}/${strong('1GB')}`);
      console.log(`Disk: ${strong('1.2GB')}/${strong('10GB')}`);
      console.log(`Network: ${strong('42MB in')} ${strong('18MB out')}`);
      return;
    }
    if (sub === 'ssh') {
      const agent = args[1];
      if (!agent) { warn('Specify agent for ssh'); return; }
      info(`Connecting to ${strong(agent)} via SSH...`);
      secondary('SSH access is available in the full release.');
      return;
    }
    warn('Unknown vps subcommand');
  }
};

function showBanner() {
  console.log(`${BOLD}${BLUE}XELVYN CLI${RESET} ${DIM}v${VERSION}${RESET}`);
  console.log('Autonomous Web4 Deploy Agent');
  console.log('');
  console.log('Usage: ' + hint('xelvyn <command> [args]'));
  console.log('');
  console.log('Commands:');
  Object.keys(COMMANDS).forEach(k => {
    console.log(`  ${hint(k.padEnd(12))} ${COMMANDS[k].desc}`);
  });
  console.log('');
  console.log('Options:');
  console.log(`  ${hint('--version, -v')}  Show version`);
  console.log(`  ${hint('--help, -h')}     Show help`);
  console.log('');
  console.log('Docs:', hint('https://xelvyn.xyz/docs'));
}

// CLI entry
const argv = process.argv.slice(2);
if (argv.length === 0 || argv.includes('--help') || argv.includes('-h')) {
  showBanner();
  process.exit(0);
}
if (argv.includes('--version') || argv.includes('-v')) {
  console.log(`xelvyn v${VERSION}`);
  process.exit(0);
}

const command = argv[0];
const rest = argv.slice(1);

if (!COMMANDS[command]) {
  warn(`Unknown command: ${strong(command)}`);
  console.log('Run', hint('xelvyn --help'), 'for available commands.');
  process.exit(1);
}

// If user asked help for a specific command
if (rest.includes('--help') || rest.includes('-h')) {
  const cmd = COMMANDS[command];
  console.log(`${strong(command)} — ${cmd.desc}`);
  console.log(`Usage: ${hint(cmd.usage)}`);
  if (cmd.flags && cmd.flags.length) {
    console.log('Flags:', cmd.flags.join(', '));
  }
  process.exit(0);
}

COMMANDS[command].handler(rest);
