import { useState, useEffect, useCallback, useRef } from "react";
import {
  useGetCheckoutConfig,
  useCreateTransaction,
  useGetStats,
  useUpdateTransactionStatus,
  useSignMoonPayUrl,
  getGetCheckoutConfigQueryKey,
  getGetStatsQueryKey,
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Lock,
  ShieldCheck,
  CheckCircle2,
  ChevronLeft,
  Loader2,
  X,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type Step = "checkout" | "processing" | "success" | "error";

interface MoonPayMessage {
  moonpaySdk?: boolean;
  type?: string;
  action?: string;
  payload?: Record<string, unknown>;
  transactionId?: string;
  transactionStatus?: string;
}

function VisaIcon() {
  return (
    <svg viewBox="0 0 48 30" width="44" height="28" role="img" aria-label="Visa" className="rounded-sm overflow-hidden">
      <rect width="48" height="30" rx="4" fill="#1A1F71" />
      <text x="50%" y="20" textAnchor="middle" fill="white" fontSize="13" fontWeight="800" fontFamily="Arial,sans-serif">VISA</text>
    </svg>
  );
}
function MastercardIcon() {
  return (
    <svg viewBox="0 0 48 30" width="44" height="28" role="img" aria-label="Mastercard">
      <rect width="48" height="30" rx="4" fill="#252525" />
      <circle cx="18" cy="15" r="9" fill="#EB001B" />
      <circle cx="30" cy="15" r="9" fill="#F79E1B" />
      <path d="M24 7.6a9 9 0 0 1 0 14.8A9 9 0 0 1 24 7.6z" fill="#FF5F00" />
    </svg>
  );
}
function AmexIcon() {
  return (
    <svg viewBox="0 0 48 30" width="44" height="28" role="img" aria-label="American Express">
      <rect width="48" height="30" rx="4" fill="#2E77BC" />
      <text x="50%" y="20" textAnchor="middle" fill="white" fontSize="9" fontWeight="700" fontFamily="Arial,sans-serif">AMEX</text>
    </svg>
  );
}
function ApplePayBadge() {
  return (
    <svg viewBox="0 0 48 30" width="44" height="28" role="img" aria-label="Apple Pay">
      <rect width="48" height="30" rx="4" fill="#000" />
      <text x="50%" y="19" textAnchor="middle" fill="white" fontSize="8.5" fontWeight="400" fontFamily="-apple-system,BlinkMacSystemFont,sans-serif"> Pay</text>
    </svg>
  );
}
function GooglePayBadge() {
  return (
    <svg viewBox="0 0 48 30" width="44" height="28" role="img" aria-label="Google Pay">
      <rect width="48" height="30" rx="4" fill="#fff" stroke="#e2e8f0" />
      <text x="50%" y="19" textAnchor="middle" fill="#3c4043" fontSize="8" fontWeight="500" fontFamily="Arial,sans-serif">GPay</text>
    </svg>
  );
}

export function Home() {
  const { toast } = useToast();

  const params = new URLSearchParams(window.location.search);
  const presetAmount = parseFloat(params.get("amount") ?? "") || 0;
  const presetItem = params.get("item") ?? "";
  const presetCurrency = (params.get("currency") ?? "USD").toUpperCase();
  const presetCustomerId = params.get("customerId") ?? "";

  const { data: config, isLoading: isConfigLoading } = useGetCheckoutConfig({
    query: { queryKey: getGetCheckoutConfigQueryKey() },
  });
  const { data: stats } = useGetStats({
    query: { queryKey: getGetStatsQueryKey(), refetchInterval: 15000 },
  });

  const signUrlMutation = useSignMoonPayUrl();
  const createTx = useCreateTransaction();
  const updateTx = useUpdateTransactionStatus();

  const [email, setEmail] = useState("");
  const [amount, setAmount] = useState<string>(presetAmount > 0 ? String(presetAmount) : "100");
  const [step, setStep] = useState<Step>("checkout");
  const [iframeUrl, setIframeUrl] = useState<string | null>(null);
  const [iframeLoading, setIframeLoading] = useState(false);
  const [completedTxId, setCompletedTxId] = useState<number | null>(null);
  const [externalTxId, setExternalTxId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const dbTxId = useRef<number | null>(null);

  const resolvedAmount = parseFloat(amount) || 0;
  const resolvedCurrency = presetCurrency;
  const itemName = presetItem || "Secure Payment";

  const defaultWallet = config?.wallets?.[0];
  const isConfigured = !!import.meta.env.VITE_MOONPAY_API_KEY;

  // Listen for postMessage events from MoonPay widget
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (!event.origin.includes("moonpay.com")) return;

      try {
        const data: MoonPayMessage =
          typeof event.data === "string" ? JSON.parse(event.data) : event.data;

        // MoonPay postMessage protocol
        if (data.moonpaySdk && data.type === "resolve") {
          const action = data.action ?? "";

          if (action === "TRANSACTION_CREATED" || action === "PURCHASE_COMPLETED") {
            const txId = (data.payload?.transactionId ?? data.transactionId) as string | undefined;
            if (txId) {
              setExternalTxId(txId);
              if (dbTxId.current !== null) {
                updateTx.mutate({
                  id: dbTxId.current,
                  data: { status: "processing", externalId: txId },
                });
              }
            }
            setStep("success");
          }

          if (action === "CLOSE") {
            if (step === "processing") {
              setStep("checkout");
              setIframeUrl(null);
            }
          }
        }

        // Also handle MoonPay's legacy redirect-style events
        if (data.transactionId && data.transactionStatus) {
          setExternalTxId(data.transactionId as string);
          setStep("success");
        }
      } catch {
        // Ignore non-JSON messages
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [step, updateTx]);

  const handlePay = useCallback(async () => {
    if (!defaultWallet || resolvedAmount <= 0) return;

    if (!isConfigured) {
      toast({
        title: "Payment gateway not configured",
        description: "Add your MoonPay API keys to go live.",
        variant: "destructive",
      });
      return;
    }

    signUrlMutation.mutate(
      {
        data: {
          walletAddress: defaultWallet.address,
          currencyCode: defaultWallet.symbol,
          baseCurrencyCode: resolvedCurrency,
          baseCurrencyAmount: resolvedAmount,
          email: email || null,
          externalCustomerId: presetCustomerId || null,
          colorCode: "#7c3aed",
        },
      },
      {
        onSuccess: (result) => {
          setIframeUrl(result.signedUrl);
          setIframeLoading(true);
          setStep("processing");

          // Record in DB
          createTx.mutate(
            {
              data: {
                provider: "moonpay",
                coin: defaultWallet.symbol,
                walletAddress: defaultWallet.address,
                fiatAmount: resolvedAmount,
                fiatCurrency: resolvedCurrency,
              },
            },
            {
              onSuccess: (tx) => {
                dbTxId.current = tx.id;
                setCompletedTxId(tx.id);
              },
            }
          );
        },
        onError: (err) => {
          const message =
            err instanceof Error
              ? err.message
              : "Could not connect to payment gateway. Please try again.";
          setErrorMessage(message);
          setStep("error");
        },
      }
    );
  }, [defaultWallet, resolvedAmount, resolvedCurrency, email, presetCustomerId, isConfigured, signUrlMutation, createTx, toast]);

  const handleClose = useCallback(() => {
    setStep("checkout");
    setIframeUrl(null);
    setIframeLoading(false);
    setErrorMessage(null);
  }, []);

  const handleReset = useCallback(() => {
    setStep("checkout");
    setIframeUrl(null);
    setEmail("");
    setExternalTxId(null);
    setErrorMessage(null);
    dbTxId.current = null;
    if (!presetAmount) setAmount("100");
  }, [presetAmount]);

  const fmtAmount = (n: number) => {
    const sym = resolvedCurrency === "USD" ? "$" : resolvedCurrency === "EUR" ? "€" : resolvedCurrency === "GBP" ? "£" : "";
    return `${sym}${n.toFixed(2)}`;
  };

  if (isConfigLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">

      {/* Header */}
      <header className="w-full px-6 py-4 flex items-center justify-between border-b border-border bg-card">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shadow-sm">
            <Lock className="w-4 h-4 text-white" />
          </div>
          <span className="font-semibold text-foreground tracking-tight">SecurePay</span>
        </div>
        {stats && stats.completedCount > 0 && (
          <Badge variant="secondary" className="text-xs font-normal text-muted-foreground gap-1">
            <CheckCircle2 className="w-3 h-3 text-green-500" />
            {stats.completedCount.toLocaleString()} payments completed
          </Badge>
        )}
      </header>

      {/* Main checkout */}
      <main className="flex-1 flex items-center justify-center p-4 md:p-10">

        {step === "checkout" && (
          <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-14 items-start">

            {/* Left — order summary */}
            <div className="flex flex-col gap-6">
              <div>
                <p className="text-xs text-muted-foreground mb-1 font-medium uppercase tracking-widest">
                  You are paying for
                </p>
                <h1 className="text-3xl font-bold text-foreground tracking-tight leading-tight">{itemName}</h1>
              </div>

              {/* Amount */}
              {presetAmount > 0 ? (
                <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
                  <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">Total due</p>
                  <p className="text-5xl font-bold text-foreground tabular-nums">{fmtAmount(resolvedAmount)}</p>
                  <p className="text-sm text-muted-foreground mt-1">{resolvedCurrency}</p>
                </div>
              ) : (
                <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
                  <p className="text-xs text-muted-foreground uppercase tracking-widest mb-3">Enter amount</p>
                  <div className="relative flex items-center">
                    <span className="absolute left-0 text-2xl font-light text-muted-foreground w-8 text-center">
                      {resolvedCurrency === "USD" ? "$" : resolvedCurrency === "EUR" ? "€" : resolvedCurrency === "GBP" ? "£" : ""}
                    </span>
                    <Input
                      type="number"
                      className="pl-8 h-14 text-3xl font-bold border-0 bg-transparent focus-visible:ring-0 shadow-none"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      min={10}
                      data-testid="input-amount"
                      placeholder="0.00"
                    />
                  </div>
                  <div className="flex gap-2 mt-4 flex-wrap">
                    {["50", "100", "250", "500"].map((v) => (
                      <button
                        key={v}
                        onClick={() => setAmount(v)}
                        data-testid={`button-preset-${v}`}
                        className={`px-4 py-1.5 rounded-full text-sm border transition-all duration-150 font-medium ${
                          amount === v
                            ? "bg-primary text-white border-primary shadow-sm"
                            : "border-border text-muted-foreground hover:border-primary hover:text-primary bg-white"
                        }`}
                      >
                        {resolvedCurrency === "USD" ? "$" : resolvedCurrency === "EUR" ? "€" : ""}{v}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Trust signals */}
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
                  <ShieldCheck className="w-4 h-4 text-green-500 shrink-0" />
                  <span>256-bit SSL encryption — your payment details are fully protected.</span>
                </div>
                <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
                  <Lock className="w-4 h-4 text-green-500 shrink-0" />
                  <span>PCI DSS compliant — we never store your card information.</span>
                </div>
              </div>
            </div>

            {/* Right — payment form */}
            <div className="bg-card border border-border rounded-2xl p-7 shadow-xl flex flex-col gap-5">
              <h2 className="text-base font-semibold text-foreground">Payment details</h2>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="pay-email" className="text-sm font-medium text-foreground">
                  Email address
                </label>
                <Input
                  id="pay-email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-11 rounded-xl border-border/70 focus:border-primary"
                  data-testid="input-email"
                />
                <p className="text-xs text-muted-foreground">Your receipt will be sent here</p>
              </div>

              <div className="relative flex items-center">
                <div className="flex-1 h-px bg-border" />
                <span className="px-3 text-xs text-muted-foreground shrink-0">Pay securely with</span>
                <div className="flex-1 h-px bg-border" />
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <VisaIcon />
                <MastercardIcon />
                <AmexIcon />
                <ApplePayBadge />
                <GooglePayBadge />
              </div>

              <Button
                size="lg"
                className="w-full h-12 text-base font-semibold rounded-xl bg-primary hover:bg-primary/90 shadow-md transition-all active:scale-[0.98]"
                onClick={handlePay}
                disabled={resolvedAmount <= 0 || signUrlMutation.isPending || createTx.isPending}
                data-testid="button-pay"
              >
                {signUrlMutation.isPending ? (
                  <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Connecting...</>
                ) : (
                  <><Lock className="w-4 h-4 mr-2" />Pay {fmtAmount(resolvedAmount)} securely</>
                )}
              </Button>

              {!isConfigured && (
                <div className="flex items-start gap-2 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>Payment gateway API keys not yet configured. Add MOONPAY_SECRET_KEY and VITE_MOONPAY_API_KEY to activate.</span>
                </div>
              )}

              <p className="text-xs text-center text-muted-foreground leading-relaxed">
                By continuing you agree to our{" "}
                <span className="underline cursor-pointer hover:text-foreground">Terms of Service</span>{" "}
                and{" "}
                <span className="underline cursor-pointer hover:text-foreground">Privacy Policy</span>.
              </p>
            </div>
          </div>
        )}

        {/* Processing — MoonPay widget in overlay */}
        {step === "processing" && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div
              className="bg-white w-full max-w-[460px] rounded-2xl shadow-2xl overflow-hidden flex flex-col"
              style={{ height: "min(720px, 92vh)" }}
            >
              {/* Modal header */}
              <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-100 shrink-0">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                  <span className="text-sm font-medium text-gray-800">Complete your payment</span>
                </div>
                <button
                  onClick={handleClose}
                  className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
                  data-testid="button-close-modal"
                  aria-label="Close"
                >
                  <X className="w-4 h-4 text-gray-500" />
                </button>
              </div>

              {/* Loading skeleton */}
              {iframeLoading && (
                <div className="flex-1 flex flex-col items-center justify-center gap-4 p-8">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Loader2 className="w-5 h-5 text-primary animate-spin" />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-medium text-gray-800 mb-1">Connecting to payment gateway</p>
                    <p className="text-xs text-gray-400 max-w-xs">
                      Opening the secure payment form. Your connection is encrypted.
                    </p>
                  </div>
                </div>
              )}

              {/* MoonPay iframe */}
              {iframeUrl && (
                <iframe
                  src={iframeUrl}
                  className={`w-full flex-1 border-0 transition-opacity duration-300 ${
                    iframeLoading ? "opacity-0 absolute" : "opacity-100 relative"
                  }`}
                  allow="payment; camera; microphone; accelerometer; gyroscope"
                  sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals allow-top-navigation"
                  onLoad={() => setIframeLoading(false)}
                  data-testid="iframe-payment"
                />
              )}

              {/* Footer */}
              <div className="px-5 py-3 border-t border-gray-100 shrink-0">
                <p className="text-xs text-center text-gray-400 flex items-center justify-center gap-1.5">
                  <Lock className="w-3 h-3" />
                  Secured with 256-bit SSL encryption
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Error */}
        {step === "error" && (
          <div className="flex flex-col items-center justify-center text-center gap-5 py-12 max-w-md">
            <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center">
              <AlertCircle className="w-8 h-8 text-red-500" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-foreground mb-2">Payment could not be started</h2>
              <p className="text-sm text-muted-foreground">{errorMessage ?? "Something went wrong. Please try again."}</p>
            </div>
            <Button onClick={handleReset} className="gap-2">
              <RefreshCw className="w-4 h-4" /> Try again
            </Button>
          </div>
        )}

        {/* Success */}
        {step === "success" && (
          <div className="flex flex-col items-center justify-center text-center gap-6 py-12 max-w-md">
            <div className="w-20 h-20 rounded-full bg-green-50 flex items-center justify-center">
              <CheckCircle2 className="w-10 h-10 text-green-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-foreground mb-2">Payment received</h2>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Your payment of{" "}
                <strong>{fmtAmount(resolvedAmount)}</strong>{" "}
                has been submitted and is being processed.
                {email && ` A receipt will be sent to ${email}.`}
              </p>
            </div>
            <div className="flex flex-col gap-1.5 text-xs text-muted-foreground items-center">
              {completedTxId && (
                <span className="font-mono bg-muted px-3 py-1 rounded-lg">
                  Ref: TXN-{String(completedTxId).padStart(6, "0")}
                </span>
              )}
              {externalTxId && (
                <span className="font-mono text-[10px] text-muted-foreground/70 px-3 py-1">
                  Gateway ref: {externalTxId}
                </span>
              )}
            </div>
            <Button
              variant="outline"
              onClick={handleReset}
              className="mt-1 gap-1.5"
              data-testid="button-new-payment"
            >
              <ChevronLeft className="w-4 h-4" /> New payment
            </Button>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="w-full py-4 px-6 border-t border-border bg-card/50">
        <p className="text-xs text-center text-muted-foreground flex items-center justify-center gap-1.5">
          <Lock className="w-3 h-3" />
          Payments are processed securely. We do not store your card information.
        </p>
      </footer>
    </div>
  );
}
