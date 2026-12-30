"use client";

import { FC, useState } from "react";
import { useWallet, useConnection } from "@solana/wallet-adapter-react";
import { PartnershipStake } from "@/lib/program";
import { formatUnsys, formatUsdc } from "@/lib/constants";

interface Props {
  stake: PartnershipStake | null;
  onUnstake: () => Promise<void>;
  onClaimReferral: () => Promise<void>;
  onClose: () => Promise<void>;
}

// Tier thresholds: 1M/2M/5M UNSYS tokens
const TIER_INFO = [
  { tier: 1, share: "10%", label: "Bronze" },
  { tier: 2, share: "30%", label: "Silver" },
  { tier: 3, share: "50%", label: "Gold" },
];

export const PartnershipStaking: FC<Props> = ({
  stake,
  onUnstake,
  onClaimReferral,
  onClose,
}) => {
  const { connected, publicKey } = useWallet();
  const [loading, setLoading] = useState(false);

  const hasStake = stake?.isInitialized && stake.stakedAmount > 0n;
  // PDA exists but is empty (was unstaked) - needs to be closed before re-staking
  const hasEmptyPda =
    stake !== null && !stake.isInitialized && stake.stakedAmount === 0n;
  const tierInfo = TIER_INFO.find((t) => t.tier === stake?.tier);
  const hasReferralBalance = stake && stake.referralBalance > 0n;

  const handleUnstake = async () => {
    setLoading(true);
    try {
      await onUnstake();
    } finally {
      setLoading(false);
    }
  };

  const handleClaimReferral = async () => {
    setLoading(true);
    try {
      await onClaimReferral();
    } finally {
      setLoading(false);
    }
  };

  const handleClose = async () => {
    setLoading(true);
    try {
      await onClose();
    } finally {
      setLoading(false);
    }
  };

  if (!connected || (!hasStake && !hasEmptyPda)) return null;

  return (
    <div
      id="partnership"
      className="bg-gray-800 rounded-xl p-6 border border-gray-700"
    >
      <h2 className="text-xl font-bold text-white mb-4">Partnership Position</h2>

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
                {formatUnsys(stake.stakedAmount)} UNSYS
              </p>
            </div>
            <div className="bg-gray-900 rounded-lg p-4">
              <p className="text-sm text-gray-400">Current Tier</p>
              <p className="text-lg font-bold text-purple-400">
                {tierInfo?.label || "None"} ({tierInfo?.share || "0%"})
              </p>
            </div>
          </div>

          {/* Referral Code Info */}
          <div className="bg-gray-900 border border-gray-700 rounded-lg p-4">
            <p className="text-sm text-gray-400 mb-2">Your Referral Code</p>
            <div className="flex items-center gap-2">
              <code className="flex-1 bg-gray-800 text-purple-300 px-3 py-2 rounded text-sm font-mono break-all">
                {publicKey?.toBase58()}
              </code>
              <button
                onClick={() => {
                  if (publicKey) {
                    navigator.clipboard.writeText(publicKey.toBase58());
                  }
                }}
                className="bg-gray-700 hover:bg-gray-600 text-white px-3 py-2 rounded text-sm transition-colors"
                title="Copy to clipboard"
              >
                Copy
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Your existing referral address.
            </p>
          </div>

          {hasReferralBalance && (
            <div className="bg-purple-900/30 border border-purple-500/50 rounded-lg p-4">
              <p className="text-sm text-purple-300">Referral Balance</p>
              <p className="text-xl font-bold text-white">
                {formatUsdc(stake.referralBalance)} USDC
              </p>
              <button
                onClick={handleClaimReferral}
                disabled={loading}
                className="mt-3 w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
              >
                {loading ? "Processing..." : "Claim Referral"}
              </button>
            </div>
          )}

          {!hasReferralBalance && (
            <button
              onClick={handleUnstake}
              disabled={loading}
              className="w-full bg-red-600 hover:bg-red-700 disabled:bg-gray-600 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
            >
              {loading ? "Processing..." : "Unstake & Leave Partnership"}
            </button>
          )}

          {hasReferralBalance && (
            <p className="text-sm text-yellow-500 text-center">
              Claim referral balance before unstaking
            </p>
          )}
        </div>
      ) : hasEmptyPda ? (
        <div className="space-y-4">
          <div className="bg-yellow-900/20 border border-yellow-500/30 rounded-lg p-4">
            <p className="text-sm text-yellow-300">
              You have an empty partnership account from a previous stake. You can
              close it to reclaim rent.
            </p>
          </div>
          <button
            onClick={handleClose}
            disabled={loading}
            className="w-full bg-yellow-600 hover:bg-yellow-700 disabled:bg-gray-600 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
          >
            {loading ? "Processing..." : "Close Empty Account"}
          </button>
        </div>
      ) : null}
    </div>
  );
};
