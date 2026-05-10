import { pgTable, serial, text, numeric, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const transactionStatusEnum = pgEnum("transaction_status", [
  "pending",
  "processing",
  "completed",
  "failed",
]);

export const transactionsTable = pgTable("transactions", {
  id: serial("id").primaryKey(),
  provider: text("provider").notNull(),
  coin: text("coin").notNull(),
  walletAddress: text("wallet_address").notNull(),
  fiatAmount: numeric("fiat_amount", { precision: 18, scale: 2 }).notNull(),
  fiatCurrency: text("fiat_currency").notNull().default("USD"),
  cryptoAmount: numeric("crypto_amount", { precision: 36, scale: 18 }),
  status: transactionStatusEnum("status").notNull().default("pending"),
  externalId: text("external_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertTransactionSchema = createInsertSchema(transactionsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertTransaction = z.infer<typeof insertTransactionSchema>;
export type Transaction = typeof transactionsTable.$inferSelect;
