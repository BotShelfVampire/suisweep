// SuiSweep — Non-custodial Cetus Aggregator V3 PTB Yield Sweeper core logic.
// Strictly uses Cetus Aggregator V3 (overlayFeeRate + overlayFeeReceiver). V4 is rejected (OVERLAY_FEE_UNSUPPORTED).
(function (root, factory) {
  if (typeof module !== "undefined" && module.exports) {
    module.exports = factory();
  } else {
    root.SuiSweepCore = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const MAX_OVERLAY_FEE_RATE = 0.1; // Cetus V3 hard cap: 10% (1,000 bps)
  const SINGLE_TX_GAS_SUI = 0.0045; // Typical individual swap tx gas on Sui
  const PTB_BASE_GAS_SUI = 0.0052;  // Base gas for 1 batched PTB
  const PTB_PER_HOP_GAS_SUI = 0.0011;

  function bpsToOverlayFeeRate(bps) {
    const n = Number(bps);
    if (!Number.isFinite(n) || n < 0 || n > 1000) {
      throw new RangeError("OVERLAY_FEE_BPS must be between 0 and 1000 (0% - 10%)");
    }
    return Number((n / 10000).toFixed(6));
  }

  function isValidSuiAddress(addr) {
    return typeof addr === "string" && /^0x[0-9a-fA-F]{64}$/.test(addr);
  }

  /**
   * Build official Cetus Aggregator V3 AggregatorClient initialization parameters.
   * Official spec: overlayFeeRate (decimal, 0.01 = 1%, max 0.1) & overlayFeeReceiver (0x... Sui address).
   * V4 does NOT support overlay fees (OVERLAY_FEE_UNSUPPORTED), so version is strictly enforced to "v3".
   */
  function buildCetusV3ClientConfig(opts) {
    const version = String((opts && opts.version) || "v3").toLowerCase();
    if (version !== "v3") {
      throw new Error("OVERLAY_FEE_UNSUPPORTED: Cetus Aggregator V3 is required for overlay fees (got " + version + ")");
    }
    const overlayFeeRate = bpsToOverlayFeeRate(opts.overlayFeeBps);
    if (overlayFeeRate > MAX_OVERLAY_FEE_RATE) {
      throw new RangeError("overlayFeeRate exceeds Cetus V3 maximum of 0.1 (10%)");
    }
    if (overlayFeeRate > 0 && !isValidSuiAddress(opts.overlayFeeReceiver)) {
      throw new Error("overlayFeeReceiver must be a valid 66-char 0x Sui address when overlayFeeRate > 0");
    }
    return {
      sdkPackage: "@cetusprotocol/aggregator-sdk",
      aggregatorVersion: "v3",
      env: "Mainnet",
      endpoint: opts.endpoint || "https://api-sui.cetus.zone/router_v2/find_routes",
      signer: opts.signerAddress || null, // Public address only; never a private key
      overlayFeeRate: overlayFeeRate,
      overlayFeeReceiver: opts.overlayFeeReceiver,
    };
  }

  function sanitizeInput(params) {
    if (params && (params.privateKey || params.mnemonic || params.seedPhrase || params.secretKey)) {
      throw new Error("NON_CUSTODIAL_VIOLATION: Private keys, mnemonics, and seed phrases are strictly forbidden.");
    }
  }

  /**
   * Simulate a multi-token yield sweep into a single Sui Programmable Transaction Block (PTB).
   * Keeps optional keepGasPct (0-50%) untouched or converted to SUI gas reserve.
   */
  function simulateBatchSweep(params) {
    sanitizeInput(params);
    const tokens = Array.isArray(params.tokens) ? params.tokens.filter(function (t) {
      return t && t.selected !== false && Number(t.balance) > 0 && Number(t.usdPrice) >= 0;
    }) : [];
    const target = params.target || { symbol: "USDC", coinType: "0xdba34672e30cb065b1f93e3ab55318768fd6fef66c15942c9f7cb846e2f900e7::usdc::USDC", usdPrice: 1.0, decimals: 6 };
    const keepGasPct = Math.max(0, Math.min(50, Number(params.keepGasPct) || 0));
    const slippageBps = Math.max(1, Math.min(1000, Number(params.slippageBps) || 50));
    const overlayFeeBps = Number(params.overlayFeeBps != null ? params.overlayFeeBps : 35);
    const overlayFeeRate = bpsToOverlayFeeRate(overlayFeeBps);
    const clientConfig = buildCetusV3ClientConfig({
      version: params.version || "v3",
      overlayFeeBps: overlayFeeBps,
      overlayFeeReceiver: params.overlayFeeReceiver,
      endpoint: params.endpoint,
      signerAddress: params.signerAddress || null,
    });

    const legs = tokens.map(function (t) {
      const grossUsd = Number(t.balance) * Number(t.usdPrice);
      const gasReserveUsd = grossUsd * (keepGasPct / 100);
      const swapGrossUsd = grossUsd - gasReserveUsd;
      // Cetus V3 incorporates overlayFeeRate directly into pre-calculated output
      const overlayFeeUsd = swapGrossUsd * overlayFeeRate;
      const dexImpactUsd = swapGrossUsd * 0.0008; // Conservative 8 bps indicative route impact
      const netOutUsd = Math.max(0, swapGrossUsd - overlayFeeUsd - dexImpactUsd);
      const netOutAmount = target.usdPrice > 0 ? netOutUsd / target.usdPrice : 0;
      const minOutAmount = netOutAmount * (1 - slippageBps / 10000);
      return {
        symbol: t.symbol,
        coinType: t.coinType,
        amountIn: Number(t.balance),
        grossUsd: grossUsd,
        gasReserveUsd: gasReserveUsd,
        swapGrossUsd: swapGrossUsd,
        overlayFeeUsd: overlayFeeUsd,
        netOutUsd: netOutUsd,
        netOutAmount: netOutAmount,
        minOutAmount: minOutAmount,
        cetusV3Call: {
          method: "fastRouterSwap",
          from: t.coinType,
          target: target.coinType,
          byAmountIn: true,
          slippage: Number((slippageBps / 10000).toFixed(4)),
          overlayFeeRate: overlayFeeRate,
          overlayFeeReceiver: clientConfig.overlayFeeReceiver,
        },
      };
    });

    const tokenCount = legs.length;
    const totalGrossUsd = legs.reduce(function (s, l) { return s + l.grossUsd; }, 0);
    const totalGasReserveUsd = legs.reduce(function (s, l) { return s + l.gasReserveUsd; }, 0);
    const totalOverlayFeeUsd = legs.reduce(function (s, l) { return s + l.overlayFeeUsd; }, 0);
    const totalNetOutUsd = legs.reduce(function (s, l) { return s + l.netOutUsd; }, 0);
    const totalNetOutAmount = target.usdPrice > 0 ? totalNetOutUsd / target.usdPrice : 0;

    const separateTxs = tokenCount;
    const savedTxs = Math.max(0, tokenCount - 1);
    const separateGasSui = tokenCount * SINGLE_TX_GAS_SUI;
    const ptbGasSui = tokenCount > 0 ? PTB_BASE_GAS_SUI + (tokenCount - 1) * PTB_PER_HOP_GAS_SUI : 0;
    const savedGasSui = Math.max(0, separateGasSui - ptbGasSui);

    // Unsigned PTB blueprint ready for local wallet / bot signing (never signed by SuiSweep)
    const unsignedPtbBlueprint = {
      schema: "suisweep.unsigned-ptb.v1",
      network: "sui:mainnet",
      custody: "non-custodial-unsigned-only",
      sender: params.signerAddress || "<LOCAL_WALLET_ADDRESS>",
      aggregator: clientConfig,
      targetCoinType: target.coinType,
      targetSymbol: target.symbol,
      keepGasPct: keepGasPct,
      slippageBps: slippageBps,
      commands: legs.map(function (l, idx) {
        return {
          index: idx,
          kind: "MoveCall",
          protocol: "cetus-aggregator-v3",
          fromCoinType: l.coinType,
          targetCoinType: target.coinType,
          amountIn: l.amountIn,
          minAmountOut: Number(l.minOutAmount.toFixed(6)),
          overlayFeeRate: overlayFeeRate,
          overlayFeeReceiver: clientConfig.overlayFeeReceiver,
        };
      }),
      gasBudgetMist: Math.ceil((ptbGasSui * 1.5) * 1e9),
      signingNote: "Sign locally with Sui Wallet Standard or your bot's local signer. Never paste private keys into any web UI or remote server.",
    };

    return {
      tokenCount: tokenCount,
      targetSymbol: target.symbol,
      keepGasPct: keepGasPct,
      slippageBps: slippageBps,
      overlayFeeBps: overlayFeeBps,
      overlayFeeRate: overlayFeeRate,
      overlayFeeReceiver: clientConfig.overlayFeeReceiver,
      aggregatorVersion: "v3",
      totalGrossUsd: totalGrossUsd,
      totalGasReserveUsd: totalGasReserveUsd,
      totalOverlayFeeUsd: totalOverlayFeeUsd,
      totalNetOutUsd: totalNetOutUsd,
      totalNetOutAmount: totalNetOutAmount,
      separateTxs: separateTxs,
      ptbTxCount: tokenCount > 0 ? 1 : 0,
      savedTxs: savedTxs,
      separateGasSui: separateGasSui,
      ptbGasSui: ptbGasSui,
      savedGasSui: savedGasSui,
      legs: legs,
      unsignedPtbBlueprint: unsignedPtbBlueprint,
    };
  }

  return {
    MAX_OVERLAY_FEE_RATE: MAX_OVERLAY_FEE_RATE,
    bpsToOverlayFeeRate: bpsToOverlayFeeRate,
    isValidSuiAddress: isValidSuiAddress,
    buildCetusV3ClientConfig: buildCetusV3ClientConfig,
    simulateBatchSweep: simulateBatchSweep,
  };
});
