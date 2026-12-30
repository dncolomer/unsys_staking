"use client";

import { FC, useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { DividendStake, GlobalConfig } from "@/lib/program";
import { formatUnsys, formatUsdc } from "@/lib/constants";

interface Props {
  stake: DividendStake | null;
  config: GlobalConfig | null;
  onUnstake: () => Promise<void>;
  onClaim: () => Promise<void>;
}

export const DividendStaking: FC<Props> = ({
  stake,
  config,
  onUnstake,
  onClaim,
}) => {
  const { connected } = useWallet();
  const [loading, setLoading] = useState(false);

  const hasStake = !!(stake?.isInitialized && stake.amount > 0n);

  const lockExpired = stake
    ? Date.now() / 1000 >= Number(stake.lockEnd)
    : false;

  const canClaim =
    hasStake &&
    config &&
    stake.lastClaimEpoch < config.dividendEpoch &&
    config.epochDividendSnapshot > 0n;

  const estimatedReward =
    hasStake && config && config.totalDividendShares > 0n
      ? (Number(stake.shares) * Number(config.epochDividendSnapshot)) /
        Number(config.totalDividendShares)
      : 0;

  const handleUnstake = async () => {
    setLoading(true);
    try {
      await onUnstake();
    } finally {
      setLoading(false);
    }
  };

  const handleClaim = async () => {
    setLoading(true);
    try {
      await onClaim();
    } finally {
      setLoading(false);
    }
  };

  if (!connected || !hasStake) return null;

  return (
    <div
      id="dividend"
      className="bg-gray-800 rounded-xl p-6 border border-gray-700"
    >
      <h2 className="text-xl font-bold text-white mb-4">Dividend Position</h2>

      {!connected ? (
        <div className="text-center py-8 text-gray-500">
          Connect your wallet to view existing positions.
        </div>
      ) : hasStake ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-900 rounded-lg p-4">
              <p className="text-sm text-gray-400">Staked Amount</p>
              <p className="text-lg font-bold text-white">
                {formatUnsys(stake.amount)} UNSYS
              </p>
            </div>
            <div className="bg-gray-900 rounded-lg p-4">
              <p className="text-sm text-gray-400">Shares</p>
              <p className="text-lg font-bold text-white">
                {formatUnsys(stake.shares)}
              </p>
            </div>
            <div className="bg-gray-900 rounded-lg p-4">
              <p className="text-sm text-gray-400">Multiplier</p>
              <p className="text-lg font-bold text-white">
                {(stake.multiplierBps / 10000).toFixed(2)}x
              </p>
            </div>
            <div className="bg-gray-900 rounded-lg p-4">
              <p className="text-sm text-gray-400">Lock Status</p>
              <p
                className={`text-lg font-bold ${lockExpired ? "text-green-400" : "text-yellow-400"}`}
              >
                {lockExpired
                  ? "Unlocked"
                  : `Locked until ${new Date(Number(stake.lockEnd) * 1000).toLocaleDateString()}`}
              </p>
            </div>
          </div>

          {canClaim && (
            <div className="bg-purple-900/30 border border-purple-500/50 rounded-lg p-4">
              <p className="text-sm text-purple-300">Available to Claim</p>
              <p className="text-xl font-bold text-white">
                ~{formatUsdc(estimatedReward)} USDC
              </p>
              <button
                onClick={handleClaim}
                disabled={loading}
                className="mt-3 w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
              >
                {loading ? "Processing..." : "Claim Dividends"}
              </button>
            </div>
          )}

          {lockExpired && (
            <button
              onClick={handleUnstake}
              disabled={loading}
              className="w-full bg-red-600 hover:bg-red-700 disabled:bg-gray-600 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
            >
              {loading ? "Processing..." : "Unstake All"}
            </button>
          )}

        </div>
      ) : null}
    </div>
  );
};
