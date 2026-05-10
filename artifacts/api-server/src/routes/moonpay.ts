import { Router } from "express";
import { MoonPay } from "@moonpay/moonpay-node";

const router = Router();

function getSecretKey(): string | undefined {
  return process.env.MOONPAY_SECRET_KEY;
}

function getPublishableKey(): string | undefined {
  return process.env.VITE_MOONPAY_API_KEY;
}

function buildSignedUrl(
  params: {
    walletAddress: string;
    currencyCode: string;
    baseCurrencyCode: string;
    baseCurrencyAmount: number;
    email?: string | null;
    externalCustomerId?: string | null;
    colorCode?: string | null;
  },
  secretKey: string,
  apiKey: string
): string {
  const url = new URL("https://buy.moonpay.com");
  url.searchParams.set("apiKey", apiKey);
  url.searchParams.set("currencyCode", params.currencyCode.toLowerCase());
  url.searchParams.set("walletAddress", params.walletAddress);
  url.searchParams.set("baseCurrencyAmount", String(params.baseCurrencyAmount));
  url.searchParams.set("baseCurrencyCode", params.baseCurrencyCode.toLowerCase());
  url.searchParams.set("colorCode", params.colorCode ?? "#7c3aed");
  url.searchParams.set("lockAmount", "true");
  url.searchParams.set("showOnlyCurrencies", params.currencyCode.toLowerCase());
  if (params.email) url.searchParams.set("email", params.email);
  if (params.externalCustomerId) url.searchParams.set("externalCustomerId", params.externalCustomerId);

  const moonPay = new MoonPay(secretKey);
  const signed = moonPay.url.generateSignature(url.toString(), { returnFullUrl: true });
  return signed ?? url.toString();
}

router.post("/moonpay/sign-url", (req, res) => {
  try {
    const secretKey = getSecretKey();
    const apiKey = getPublishableKey();

    if (!secretKey || !apiKey) {
      res.status(503).json({ error: "MoonPay is not configured. Add MOONPAY_SECRET_KEY and VITE_MOONPAY_API_KEY." });
      return;
    }

    const { walletAddress, currencyCode, baseCurrencyCode, baseCurrencyAmount, email, externalCustomerId, colorCode } = req.body as {
      walletAddress: string;
      currencyCode: string;
      baseCurrencyCode: string;
      baseCurrencyAmount: number;
      email?: string;
      externalCustomerId?: string;
      colorCode?: string;
    };

    if (!walletAddress || !currencyCode || !baseCurrencyCode || !baseCurrencyAmount) {
      res.status(400).json({ error: "Missing required fields: walletAddress, currencyCode, baseCurrencyCode, baseCurrencyAmount" });
      return;
    }

    const signedUrl = buildSignedUrl(
      { walletAddress, currencyCode, baseCurrencyCode, baseCurrencyAmount, email, externalCustomerId, colorCode },
      secretKey,
      apiKey
    );

    res.json({ signedUrl });
  } catch (err) {
    req.log.error({ err }, "MoonPay URL signing failed");
    res.status(500).json({ error: "Failed to sign URL" });
  }
});

router.post("/moonpay/session", async (req, res) => {
  try {
    const secretKey = getSecretKey();

    if (!secretKey) {
      res.status(503).json({ error: "MoonPay is not configured." });
      return;
    }

    const { externalCustomerId, deviceIp } = req.body as {
      externalCustomerId: string;
      deviceIp?: string;
    };

    if (!externalCustomerId) {
      res.status(400).json({ error: "externalCustomerId is required" });
      return;
    }

    const response = await fetch("https://api.moonpay.com/platform/v1/sessions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Api-Key ${secretKey}`,
      },
      body: JSON.stringify({ externalCustomerId, deviceIp }),
    });

    const data = await response.json() as Record<string, unknown>;

    if (!response.ok) {
      req.log.error({ data }, "MoonPay session creation failed");
      res.status(response.status).json({ error: "Failed to create MoonPay session" });
      return;
    }

    res.json(data);
  } catch (err) {
    req.log.error({ err }, "MoonPay session error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
