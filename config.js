// SuiSweep — Single source of truth for Cetus Aggregator V3 Overlay Fee & Public Goods support.
// Zero-custody, MIT-licensed Sui yield sweeper. Private keys are never requested or stored.

const OVERLAY_FEE_RECEIVER = "0x711ec17bc04d82d6b9da72922647c71772973de42a84c9c89ebf6f08fa582557";
const OVERLAY_FEE_BPS = 35; // 0.35% (decimal overlayFeeRate = 0.0035, max allowed by Cetus V3 is 0.1 = 10%)
const CETUS_AGGREGATOR_VERSION = "v3"; // V3 required; V4 returns OVERLAY_FEE_UNSUPPORTED
const CETUS_AGGREGATOR_ENDPOINT = "https://api-sui.cetus.zone/router_v2/find_routes";
const SUI_MAINNET_RPC = "https://fullnode.mainnet.sui.io:443";

// Optional Quadratic Funding (Gitcoin / Giveth / Sui QF) round integration.
// Leave empty ("") to keep the QF amplification banner hidden.
const QF_ROUND_URL = "";
const QF_ROUND_LABEL = "";

// 10-chain voluntary open-source maintenance addresses (Save-to-Tip).
const SUPPORT_CHAINS = [
  { id: "sui", label: "SUI", address: "0x711ec17bc04d82d6b9da72922647c71772973de42a84c9c89ebf6f08fa582557" },
  { id: "evm", label: "ETH / EVM (Base, Arb, OP, BNB)", address: "0xa22BbF67c85264e2606E133315858f9567DEfF8D" },
  { id: "sol", label: "SOL", address: "27f9r4obVczWnFMiUxq34jMN5eve5CuNTWYhY7EyCQsR" },
  { id: "ton", label: "TON", address: "UQBimKw2uQPOZYXFYHNL6pcT3NwtUiBKrsQCPayIhPoArNlV" },
  { id: "btc", label: "BTC", address: "bc1qundf3kjswctgmhz9k2tdggmu4xgx60hsjrxap4" },
  { id: "tron", label: "USDT (TRC-20)", address: "TQTtLjSknfuu9Esd2bzYTgXMkNJH8FKWdg" },
  { id: "apt", label: "APT", address: "0x8153e3b24171a17a8dce96b11e11d95328cc4ec193595b3865f31cc91b93422c" },
  { id: "atom", label: "ATOM", address: "cosmos156ga4ygep3tsle8kd3rezk7r8r0uzpma3tpt3u" },
  { id: "near", label: "NEAR", address: "099388ec47e5c114dc1d8203e7edf5de59db2d2aa3a3ad6514bac06574e33b7e" },
  { id: "ltc", label: "LTC", address: "ltc1q36gg8k4t2arwpz307p4pkqhkdnudgfw6hlkfru" },
];

// Preset Sui DeFi reward tokens for Dry-Run simulation & PTB preview.
const DEFAULT_REWARD_TOKENS = [
  { symbol: "CETUS", coinType: "0x06864a6f921804860930db6ddbe2e16acdf8504495ea7481637a1c8b9a8fe54b::cetus::CETUS", balance: 420.5, usdPrice: 0.24, decimals: 9, selected: true },
  { symbol: "SCA", coinType: "0x7016aae72cfc67f2fadf55769c0a7dd54291a583b63051a5ed71081cce836ac6::sca::SCA", balance: 310.0, usdPrice: 0.18, decimals: 9, selected: true },
  { symbol: "NAVX", coinType: "0xa99b8952d4f7d947ea77fe0ecdcc9e5fc0bcab2841d6e2a5aa00c3044e5544b5::navx::NAVX", balance: 850.0, usdPrice: 0.095, decimals: 9, selected: true },
  { symbol: "DEEP", coinType: "0xdeeb7a4662eec9f2f3def03fb937a663dddaa2e215b8078a284d026b7946c270::deep::DEEP", balance: 1200.0, usdPrice: 0.12, decimals: 6, selected: true },
  { symbol: "TURBOS", coinType: "0x5d1f47ea69bb0de31c313d7acf89b890dbb8991ea8e03c6c355171f84bb1ba4a::turbos::TURBOS", balance: 18500.0, usdPrice: 0.0028, decimals: 9, selected: false },
];

const TARGET_TOKENS = {
  USDC: { symbol: "USDC", coinType: "0xdba34672e30cb065b1f93e3ab55318768fd6fef66c15942c9f7cb846e2f900e7::usdc::USDC", usdPrice: 1.0, decimals: 6 },
  SUI: { symbol: "SUI", coinType: "0x2::sui::SUI", usdPrice: 3.2, decimals: 9 },
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    OVERLAY_FEE_RECEIVER,
    OVERLAY_FEE_BPS,
    CETUS_AGGREGATOR_VERSION,
    CETUS_AGGREGATOR_ENDPOINT,
    SUI_MAINNET_RPC,
    QF_ROUND_URL,
    QF_ROUND_LABEL,
    SUPPORT_CHAINS,
    DEFAULT_REWARD_TOKENS,
    TARGET_TOKENS,
  };
}

// Fee recipient and support addresses are pinned: frozen at load, never read from URL, cookies or storage.
try { Object.freeze(SUPPORT_CHAINS); } catch (e) {}
