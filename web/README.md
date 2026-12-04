# UNSYS staking web UI

Next.js wallet app for the Uncertain Systems staking program. Connect a Solana wallet to stake, unstake, and claim on the deployed program.

Program addresses are read from the repo-root `mainnet-addresses.json` / `devnet-addresses.json`. The RPC endpoint comes from `NEXT_PUBLIC_RPC_URL`. Do not commit RPC API keys.

```bash
cd web
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). `npm run build` produces the production build, which is what Vercel serves at [unsys-staking.vercel.app](https://unsys-staking.vercel.app).

See the [repository README](../README.md) for the on-chain program, CLI, and deploy steps.
