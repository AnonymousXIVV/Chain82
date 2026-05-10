import { Router } from "express";

const router = Router();

router.get("/config", (req, res) => {
  res.json({
    wallets: [
      {
        coin: "Bitcoin",
        symbol: "BTC",
        network: "Bitcoin",
        address: "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh",
        minAmount: 50,
        maxAmount: 20000,
        logoUrl: null,
      },
      {
        coin: "Ethereum",
        symbol: "ETH",
        network: "Ethereum (ERC-20)",
        address: "0x742d35Cc6634C0532925a3b8D4C9D5a3b1a2B3c4",
        minAmount: 30,
        maxAmount: 20000,
        logoUrl: null,
      },
      {
        coin: "Tether",
        symbol: "USDT",
        network: "Tron (TRC-20)",
        address: "TQn9Y2khEsLJW1ChVWFMSMeRDow5KcbLSE",
        minAmount: 20,
        maxAmount: 20000,
        logoUrl: null,
      },
      {
        coin: "BNB",
        symbol: "BNB",
        network: "BNB Smart Chain",
        address: "0x8Ba1f109551bD432803012645Ac136ddd64DBA72",
        minAmount: 30,
        maxAmount: 20000,
        logoUrl: null,
      },
    ],
    providers: [
      {
        id: "moonpay",
        name: "MoonPay",
        description: "Buy crypto with card or bank transfer. Fast, simple, trusted by millions.",
        supportedCoins: ["BTC", "ETH", "USDT", "BNB"],
        feePercent: 3.8,
        logoUrl: null,
      },
    ],
    supportedFiatCurrencies: ["USD", "EUR", "GBP", "CAD", "AUD"],
    defaultFiatCurrency: "USD",
    defaultFiatAmount: 100,
  });
});

export default router;
