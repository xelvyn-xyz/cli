# XELVYN CLI

Single-file Node.js CLI for deploying and managing autonomous agents on the XELVYN Web4 platform.

- Package: @xelvyn/cli
- Version: 0.1.0-beta.1
- Entry: bin/xelvyn.js
- Docs: https://xelvyn.xyz/docs

This CLI is intentionally dependency-free and runs directly with Node.js. It uses raw ANSI escape codes for colored output and supports 11 commands to manage agent lifecycle, payments via x402 (USDC on Base), XMTP identities, VPS provisioning, and skill management.

Install (local):

```bash
# make the CLI executable and run directly
node bin/xelvyn.js --help
```

See documentation at https://xelvyn.xyz/docs for full guides and examples.
