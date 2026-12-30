"use client";

import { useCallback, useState } from "react";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { Header } from "@/components/Header";
import { DividendStaking } from "@/components/DividendStaking";
import { PartnershipStaking } from "@/components/PartnershipStaking";
import { DataProviderStaking } from "@/components/DataProviderStaking";
import { useGlobalConfig } from "@/hooks/useGlobalConfig";
import { useUserStakes } from "@/hooks/useUserStakes";
import {
  createUnstakeDividendsTransaction,
  createClaimDividendsTransaction,
  createUnstakePartnershipTransaction,
  createClaimReferralTransaction,
  createClosePartnershipStakeTransaction,
  createUnstakeDataProviderTransaction,
} from "@/lib/transactions";
import { sendAndConfirm, txErrorMessage } from "@/lib/send";

export default function Home() {
  const { connection } = useConnection();
  const { publicKey, sendTransaction } = useWallet();
  const { config, refetch: refetchConfig } = useGlobalConfig();
  const {
    dividendStake,
    partnershipStake,
    dataProviderStake,
    loading: stakesLoading,
    error: stakesError,
    refetch: refetchStakes,
  } = useUserStakes();

  const [txStatus, setTxStatus] = useState<string | null>(null);

  const handleUnstakeDividends = useCallback(async () => {
    if (!publicKey) return;

    try {
      setTxStatus("Building transaction...");
      const tx = await createUnstakeDividendsTransaction(connection, publicKey);

      setTxStatus("Please approve the transaction in your wallet...");
      await sendAndConfirm(connection, tx, sendTransaction, () =>
        setTxStatus("Confirming transaction..."),
      );

      setTxStatus("Success!");
      await Promise.all([refetchConfig(), refetchStakes()]);
      setTimeout(() => setTxStatus(null), 3000);
    } catch (err: unknown) {
      console.error("Unstake error:", err);
      setTxStatus(`Error: ${txErrorMessage(err)}`);
      setTimeout(() => setTxStatus(null), 8000);
    }
  }, [connection, publicKey, sendTransaction, refetchConfig, refetchStakes]);

  const handleClaimDividends = useCallback(async () => {
    if (!publicKey) return;

    try {
      setTxStatus("Building transaction...");
      const tx = await createClaimDividendsTransaction(connection, publicKey);

      setTxStatus("Please approve the transaction in your wallet...");
      await sendAndConfirm(connection, tx, sendTransaction, () =>
        setTxStatus("Confirming transaction..."),
      );

      setTxStatus("Success!");
      await Promise.all([refetchConfig(), refetchStakes()]);
      setTimeout(() => setTxStatus(null), 3000);
    } catch (err: unknown) {
      console.error("Claim error:", err);
      setTxStatus(`Error: ${txErrorMessage(err)}`);
      setTimeout(() => setTxStatus(null), 8000);
    }
  }, [connection, publicKey, sendTransaction, refetchConfig, refetchStakes]);

  const handleUnstakePartnership = useCallback(async () => {
    if (!publicKey) return;

    try {
      setTxStatus("Building transaction...");
      const tx = await createUnstakePartnershipTransaction(
        connection,
        publicKey,
      );

      setTxStatus("Please approve the transaction in your wallet...");
      await sendAndConfirm(connection, tx, sendTransaction, () =>
        setTxStatus("Confirming transaction..."),
      );

      setTxStatus("Success!");
      await refetchStakes();
      setTimeout(() => setTxStatus(null), 3000);
    } catch (err: unknown) {
      console.error("Unstake partnership error:", err);
      setTxStatus(`Error: ${txErrorMessage(err)}`);
      setTimeout(() => setTxStatus(null), 8000);
    }
  }, [connection, publicKey, sendTransaction, refetchStakes]);

  const handleClaimReferral = useCallback(async () => {
    if (!publicKey) return;

    try {
      setTxStatus("Building transaction...");
      const tx = await createClaimReferralTransaction(connection, publicKey);

      setTxStatus("Please approve the transaction in your wallet...");
      await sendAndConfirm(connection, tx, sendTransaction, () =>
        setTxStatus("Confirming transaction..."),
      );

      setTxStatus("Success!");
      await refetchStakes();
      setTimeout(() => setTxStatus(null), 3000);
    } catch (err: unknown) {
      console.error("Claim referral error:", err);
      setTxStatus(`Error: ${txErrorMessage(err)}`);
      setTimeout(() => setTxStatus(null), 8000);
    }
  }, [connection, publicKey, sendTransaction, refetchStakes]);

  const handleClosePartnership = useCallback(async () => {
    if (!publicKey) return;

    try {
      setTxStatus("Building transaction...");
      const tx = await createClosePartnershipStakeTransaction(
        connection,
        publicKey,
      );

      setTxStatus("Please approve the transaction in your wallet...");
      await sendAndConfirm(connection, tx, sendTransaction, () =>
        setTxStatus("Confirming transaction..."),
      );

      setTxStatus("Account closed.");
      await refetchStakes();
      setTimeout(() => setTxStatus(null), 3000);
    } catch (err: unknown) {
      console.error("Close partnership error:", err);
      setTxStatus(`Error: ${txErrorMessage(err)}`);
      setTimeout(() => setTxStatus(null), 8000);
    }
  }, [connection, publicKey, sendTransaction, refetchStakes]);

  const handleUnstakeDataProvider = useCallback(async () => {
    if (!publicKey) return;

    try {
      setTxStatus("Building transaction...");
      const tx = await createUnstakeDataProviderTransaction(
        connection,
        publicKey,
      );

      setTxStatus("Please approve the transaction in your wallet...");
      await sendAndConfirm(connection, tx, sendTransaction, () =>
        setTxStatus("Confirming transaction..."),
      );

      setTxStatus("Success!");
      await refetchStakes();
      setTimeout(() => setTxStatus(null), 3000);
    } catch (err: unknown) {
      console.error("Unstake data provider error:", err);
      setTxStatus(`Error: ${txErrorMessage(err)}`);
      setTimeout(() => setTxStatus(null), 8000);
    }
  }, [connection, publicKey, sendTransaction, refetchStakes]);

  return (
    <div className="min-h-screen">
      <Header />

      {/* Transaction status toast */}
      {txStatus && (
        <div className="fixed top-20 right-4 z-50 bg-gray-800 border border-gray-700 rounded-lg p-4 shadow-xl max-w-sm">
          <p
            className={`text-sm ${txStatus.startsWith("Error") ? "text-red-400" : txStatus === "Success!" ? "text-green-400" : "text-gray-300"}`}
          >
            {txStatus}
          </p>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <section className="bg-gray-800 rounded-xl p-8 border border-gray-700 mb-8">
          <h1 className="text-3xl font-bold text-white mb-4">Staking is closed</h1>
          <p className="text-gray-300">
            $UNSYS staking is closed to new participation. $UNSYS continues as a
            utility and access token for Uncertain Systems. Existing commitments
            will be honored.
          </p>
        </section>

        {/* Program status */}
        {config?.paused && (
          <div className="bg-red-900/30 border border-red-500/50 rounded-lg p-4 mb-8">
            <p className="text-red-300 font-semibold">
              Program is currently paused. Staking and claiming are disabled.
            </p>
          </div>
        )}

        <section id="existing-positions">
          <h2 className="text-xl font-bold text-white mb-4">Existing positions</h2>
          {!publicKey ? (
            <p className="text-gray-400">
              Connect your wallet to view existing positions, unstake or claim.
            </p>
          ) : stakesError ? (
            <p className="text-red-300">
              Could not load existing positions. Please refresh the page to try
              again.
            </p>
          ) : null}
          {publicKey && stakesLoading && !dividendStake && !partnershipStake && !dataProviderStake && (
            <p className="text-gray-400 mb-4">Loading positions...</p>
          )}
          {publicKey && !stakesLoading && !stakesError &&
            !(dividendStake?.isInitialized && dividendStake.amount > 0n) &&
            !(partnershipStake?.isInitialized && partnershipStake.stakedAmount > 0n) &&
            !(partnershipStake && !partnershipStake.isInitialized && partnershipStake.stakedAmount === 0n) &&
            !(dataProviderStake?.isInitialized && dataProviderStake.stakedAmount > 0n) && (
              <p className="text-gray-400">
                No existing positions found for this wallet.
              </p>
            )}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <DividendStaking
              stake={dividendStake}
              config={config}
              onUnstake={handleUnstakeDividends}
              onClaim={handleClaimDividends}
            />
            <PartnershipStaking
              stake={partnershipStake}
              onUnstake={handleUnstakePartnership}
              onClaimReferral={handleClaimReferral}
              onClose={handleClosePartnership}
            />
            <DataProviderStaking
              stake={dataProviderStake}
              onUnstake={handleUnstakeDataProvider}
            />
          </div>
        </section>

        {/* Footer */}
        <footer className="mt-16 py-8 border-t border-gray-800 text-center text-gray-500 text-sm">
          <p>
            Program ID:{" "}
            <code className="text-gray-400">
              GSxEFVkssh6trQ97WZBsMGs1iahdJ6Z2fSPjQ617nKLN
            </code>
          </p>
          <p className="mt-2">
            Built on Solana |{" "}
            <a
              href="https://github.com/dncolomer/unsys_staking"
              target="_blank"
              rel="noopener noreferrer"
              className="text-purple-400 hover:text-purple-300"
            >
              GitHub
            </a>
          </p>
        </footer>
      </main>
    </div>
  );
}
