import { Router } from "express";
import { db, transactionsTable } from "@workspace/db";
import { eq, desc, sql } from "drizzle-orm";
import {
  CreateTransactionBody,
  UpdateTransactionStatusBody,
  ListTransactionsQueryParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/transactions", async (req, res) => {
  try {
    const parsed = ListTransactionsQueryParams.safeParse(req.query);
    const params = parsed.success ? parsed.data : {};

    let query = db
      .select()
      .from(transactionsTable)
      .orderBy(desc(transactionsTable.createdAt));

    const rows = await query.limit(params.limit ?? 50);

    let filtered = rows;
    if (params.status) {
      filtered = rows.filter((r) => r.status === params.status);
    }

    const result = filtered.map((t) => ({
      ...t,
      fiatAmount: Number(t.fiatAmount),
      cryptoAmount: t.cryptoAmount !== null ? Number(t.cryptoAmount) : null,
      createdAt: t.createdAt.toISOString(),
      updatedAt: t.updatedAt?.toISOString() ?? null,
    }));

    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Failed to list transactions");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/transactions", async (req, res) => {
  try {
    const parsed = CreateTransactionBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid request body", details: parsed.error.issues });
      return;
    }

    const data = parsed.data;

    const [inserted] = await db
      .insert(transactionsTable)
      .values({
        provider: data.provider,
        coin: data.coin,
        walletAddress: data.walletAddress,
        fiatAmount: String(data.fiatAmount),
        fiatCurrency: data.fiatCurrency,
        cryptoAmount: data.cryptoAmount !== undefined && data.cryptoAmount !== null ? String(data.cryptoAmount) : null,
        externalId: data.externalId ?? null,
        status: "pending",
      })
      .returning();

    res.status(201).json({
      ...inserted,
      fiatAmount: Number(inserted.fiatAmount),
      cryptoAmount: inserted.cryptoAmount !== null ? Number(inserted.cryptoAmount) : null,
      createdAt: inserted.createdAt.toISOString(),
      updatedAt: inserted.updatedAt?.toISOString() ?? null,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to create transaction");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/transactions/:id", async (req, res) => {
  try {
    const id = Number(req.params["id"]);
    if (isNaN(id)) {
      res.status(400).json({ error: "Invalid ID" });
      return;
    }

    const [row] = await db
      .select()
      .from(transactionsTable)
      .where(eq(transactionsTable.id, id));

    if (!row) {
      res.status(404).json({ error: "Transaction not found" });
      return;
    }

    res.json({
      ...row,
      fiatAmount: Number(row.fiatAmount),
      cryptoAmount: row.cryptoAmount !== null ? Number(row.cryptoAmount) : null,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt?.toISOString() ?? null,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get transaction");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/transactions/:id", async (req, res) => {
  try {
    const id = Number(req.params["id"]);
    if (isNaN(id)) {
      res.status(400).json({ error: "Invalid ID" });
      return;
    }

    const parsed = UpdateTransactionStatusBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid request body", details: parsed.error.issues });
      return;
    }

    const data = parsed.data;

    const updates: Record<string, unknown> = {
      status: data.status,
      updatedAt: new Date(),
    };

    if (data.externalId !== undefined && data.externalId !== null) {
      updates["externalId"] = data.externalId;
    }
    if (data.cryptoAmount !== undefined && data.cryptoAmount !== null) {
      updates["cryptoAmount"] = String(data.cryptoAmount);
    }

    const [updated] = await db
      .update(transactionsTable)
      .set(updates)
      .where(eq(transactionsTable.id, id))
      .returning();

    if (!updated) {
      res.status(404).json({ error: "Transaction not found" });
      return;
    }

    res.json({
      ...updated,
      fiatAmount: Number(updated.fiatAmount),
      cryptoAmount: updated.cryptoAmount !== null ? Number(updated.cryptoAmount) : null,
      createdAt: updated.createdAt.toISOString(),
      updatedAt: updated.updatedAt?.toISOString() ?? null,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to update transaction");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/stats", async (req, res) => {
  try {
    const allTx = await db
      .select()
      .from(transactionsTable)
      .orderBy(desc(transactionsTable.createdAt));

    const totalTransactions = allTx.length;
    const completedTx = allTx.filter((t) => t.status === "completed");
    const pendingTx = allTx.filter((t) => t.status === "pending");
    const processingTx = allTx.filter((t) => t.status === "processing");
    const failedTx = allTx.filter((t) => t.status === "failed");

    const totalVolumeUsd = completedTx.reduce((sum, t) => sum + Number(t.fiatAmount), 0);

    const recentActivity = allTx.slice(0, 5).map((t) => ({
      ...t,
      fiatAmount: Number(t.fiatAmount),
      cryptoAmount: t.cryptoAmount !== null ? Number(t.cryptoAmount) : null,
      createdAt: t.createdAt.toISOString(),
      updatedAt: t.updatedAt?.toISOString() ?? null,
    }));

    res.json({
      totalTransactions,
      totalVolumeUsd,
      completedCount: completedTx.length,
      pendingCount: pendingTx.length,
      processingCount: processingTx.length,
      failedCount: failedTx.length,
      recentActivity,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get stats");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
