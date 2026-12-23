# UNSYS staking

Solana program (Anchor) for Uncertain Systems investors, plus an admin CLI and a wallet web app. It provides dividend staking, tiered partnership referrals, data-provider registration, and legacy OMEGA holder migration.

This repository is not part of the Uncertain Systems app, the Unsys Canvas package, or the embeddings service. It is the on-chain staking surface for the UNSYS token.

Deployed addresses are in `devnet-addresses.json` and `mainnet-addresses.json`. The program id used on devnet and mainnet is `GSxEFVkssh6trQ97WZBsMGs1iahdJ6Z2fSPjQ617nKLN`. Localnet (see `Anchor.toml`) uses `8fQT7WjAw2BLYJcbTPYxLciPmUgh5GS4Jj2Vo1uhoK2q`. The web UI is at [unsys-staking.vercel.app](https://unsys-staking.vercel.app).

## Architecture

On-chain accounts (PDA seeds in parentheses):

| Account | Seed | Role |
| --- | --- | --- |
| `GlobalConfig` | `global_config_v3` | Mints, vaults, admin, dividend epoch, snapshot pool, pause state |
| `DividendStake` | `dividend_stake` + user | Per-user dividend stake, lock period, share multiplier, epoch tracking |
| `PartnershipStake` | `partnership_stake` + user | Partnership tier (1/2/3), optional referrer, referral balance |
| `DataProviderStake` | `data_provider_stake` + user | Data-provider registration (admin activation required) |
| `LegacyOmegaStake` | `legacy_omega` + holder | Admin-registered legacy OMEGA holder with a tier |

Tokens: **UNSYS** (staking), **OMEGA** (legacy migration), **USDC** (revenue distribution).

Dividends: admin deposits USDC via `deposit_revenue` into the dividend pool and increments an epoch. Stakers claim their share once per epoch from `user_shares / total_shares`. Unclaimed funds roll into the next epoch. Referral deposits are calculated off-chain by partner tier (10% / 30% / 50%) and paid on-chain with `deposit_referral_revenue`.

Instructions live in `programs/unsys_staking/src/lib.rs` (initialize, admin transfer, pause, dividend and partnership stake/unstake, claims, data-provider validation, legacy OMEGA registration, and account close). Integration tests in `tests/` cover these paths.

## Local setup

**Prerequisites:** Rust 1.85.0 (pinned in `rust-toolchain.toml`), Solana CLI v1.18+, Anchor CLI v0.30.1, Node.js 18+, and Yarn. The on-chain crate uses Anchor 0.29.0.

```bash
yarn install
anchor build --no-idl
anchor test --skip-build
```

Pre-built IDL and TypeScript types are in `idl/`. On macOS, if the test ledger hits a `._genesis.bin` error:

```bash
rm -rf .anchor/test-ledger test-ledger
COPYFILE_DISABLE=1 anchor test --skip-build
```

Admin CLI (`cli/`):

```bash
cd cli && npm install
npx ts-node src/index.ts --help
```

See [`cli/README.md`](cli/README.md) for commands (info, revenue deposits, legacy registration, data-provider validation, admin transfer). The CLI talks to devnet or mainnet; pass a keypair path, do not commit key files.

Web app (`web/`):

```bash
cd web && npm install && npm run dev
```

Opens [http://localhost:3000](http://localhost:3000). Set `NEXT_PUBLIC_RPC_URL` to a Solana RPC endpoint. Do not commit RPC API keys.

## Deploy

```bash
solana config set --url devnet
anchor build --no-idl
anchor deploy --provider.cluster devnet
npx ts-node migrations/deploy.ts
npx ts-node scripts/devnet-smoke-test.ts
```

Devnet deploy needs SOL for the wallet in `Anchor.toml` (`~/.config/solana/id.json`). The web app deploys to Vercel. Mainnet and devnet addresses are in the JSON files at the repo root — do not treat this README as the source of vault or mint addresses.

## Layout

```
programs/unsys_staking/   # on-chain program
tests/                    # Anchor integration tests
idl/                      # IDL and TypeScript types
cli/                      # admin CLI
web/                      # Next.js wallet UI
migrations/deploy.ts      # initialize after deploy
scripts/                  # devnet smoke test
devnet-addresses.json
mainnet-addresses.json
```

## License

[ISC](LICENSE)
