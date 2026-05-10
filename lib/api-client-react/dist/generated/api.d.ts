import type { QueryKey, UseMutationOptions, UseMutationResult, UseQueryOptions, UseQueryResult } from "@tanstack/react-query";
import type { CheckoutConfig, CheckoutStats, HealthStatus, ListTransactionsParams, MoonPaySessionRequest, MoonPaySessionResponse, MoonPaySignRequest, MoonPaySignResponse, Transaction, TransactionInput, TransactionStatusUpdate } from "./api.schemas";
import { customFetch } from "../custom-fetch";
import type { ErrorType, BodyType } from "../custom-fetch";
type AwaitedInput<T> = PromiseLike<T> | T;
type Awaited<O> = O extends AwaitedInput<infer T> ? T : never;
type SecondParameter<T extends (...args: never) => unknown> = Parameters<T>[1];
/**
 * @summary Health check
 */
export declare const getHealthCheckUrl: () => string;
export declare const healthCheck: (options?: RequestInit) => Promise<HealthStatus>;
export declare const getHealthCheckQueryKey: () => readonly ["/api/healthz"];
export declare const getHealthCheckQueryOptions: <TData = Awaited<ReturnType<typeof healthCheck>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData> & {
    queryKey: QueryKey;
};
export type HealthCheckQueryResult = NonNullable<Awaited<ReturnType<typeof healthCheck>>>;
export type HealthCheckQueryError = ErrorType<unknown>;
/**
 * @summary Health check
 */
export declare function useHealthCheck<TData = Awaited<ReturnType<typeof healthCheck>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof healthCheck>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
/**
 * Returns wallet addresses, supported coins, and providers
 * @summary Get checkout configuration
 */
export declare const getGetCheckoutConfigUrl: () => string;
export declare const getCheckoutConfig: (options?: RequestInit) => Promise<CheckoutConfig>;
export declare const getGetCheckoutConfigQueryKey: () => readonly ["/api/config"];
export declare const getGetCheckoutConfigQueryOptions: <TData = Awaited<ReturnType<typeof getCheckoutConfig>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getCheckoutConfig>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getCheckoutConfig>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetCheckoutConfigQueryResult = NonNullable<Awaited<ReturnType<typeof getCheckoutConfig>>>;
export type GetCheckoutConfigQueryError = ErrorType<unknown>;
/**
 * @summary Get checkout configuration
 */
export declare function useGetCheckoutConfig<TData = Awaited<ReturnType<typeof getCheckoutConfig>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getCheckoutConfig>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
/**
 * @summary List all transactions
 */
export declare const getListTransactionsUrl: (params?: ListTransactionsParams) => string;
export declare const listTransactions: (params?: ListTransactionsParams, options?: RequestInit) => Promise<Transaction[]>;
export declare const getListTransactionsQueryKey: (params?: ListTransactionsParams) => readonly ["/api/transactions", ...ListTransactionsParams[]];
export declare const getListTransactionsQueryOptions: <TData = Awaited<ReturnType<typeof listTransactions>>, TError = ErrorType<unknown>>(params?: ListTransactionsParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof listTransactions>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof listTransactions>>, TError, TData> & {
    queryKey: QueryKey;
};
export type ListTransactionsQueryResult = NonNullable<Awaited<ReturnType<typeof listTransactions>>>;
export type ListTransactionsQueryError = ErrorType<unknown>;
/**
 * @summary List all transactions
 */
export declare function useListTransactions<TData = Awaited<ReturnType<typeof listTransactions>>, TError = ErrorType<unknown>>(params?: ListTransactionsParams, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof listTransactions>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
/**
 * @summary Create a new transaction record
 */
export declare const getCreateTransactionUrl: () => string;
export declare const createTransaction: (transactionInput: TransactionInput, options?: RequestInit) => Promise<Transaction>;
export declare const getCreateTransactionMutationOptions: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof createTransaction>>, TError, {
        data: BodyType<TransactionInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof createTransaction>>, TError, {
    data: BodyType<TransactionInput>;
}, TContext>;
export type CreateTransactionMutationResult = NonNullable<Awaited<ReturnType<typeof createTransaction>>>;
export type CreateTransactionMutationBody = BodyType<TransactionInput>;
export type CreateTransactionMutationError = ErrorType<unknown>;
/**
 * @summary Create a new transaction record
 */
export declare const useCreateTransaction: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof createTransaction>>, TError, {
        data: BodyType<TransactionInput>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof createTransaction>>, TError, {
    data: BodyType<TransactionInput>;
}, TContext>;
/**
 * @summary Get transaction by ID
 */
export declare const getGetTransactionUrl: (id: number) => string;
export declare const getTransaction: (id: number, options?: RequestInit) => Promise<Transaction>;
export declare const getGetTransactionQueryKey: (id: number) => readonly [`/api/transactions/${number}`];
export declare const getGetTransactionQueryOptions: <TData = Awaited<ReturnType<typeof getTransaction>>, TError = ErrorType<void>>(id: number, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getTransaction>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getTransaction>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetTransactionQueryResult = NonNullable<Awaited<ReturnType<typeof getTransaction>>>;
export type GetTransactionQueryError = ErrorType<void>;
/**
 * @summary Get transaction by ID
 */
export declare function useGetTransaction<TData = Awaited<ReturnType<typeof getTransaction>>, TError = ErrorType<void>>(id: number, options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getTransaction>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
/**
 * @summary Update transaction status
 */
export declare const getUpdateTransactionStatusUrl: (id: number) => string;
export declare const updateTransactionStatus: (id: number, transactionStatusUpdate: TransactionStatusUpdate, options?: RequestInit) => Promise<Transaction>;
export declare const getUpdateTransactionStatusMutationOptions: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof updateTransactionStatus>>, TError, {
        id: number;
        data: BodyType<TransactionStatusUpdate>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof updateTransactionStatus>>, TError, {
    id: number;
    data: BodyType<TransactionStatusUpdate>;
}, TContext>;
export type UpdateTransactionStatusMutationResult = NonNullable<Awaited<ReturnType<typeof updateTransactionStatus>>>;
export type UpdateTransactionStatusMutationBody = BodyType<TransactionStatusUpdate>;
export type UpdateTransactionStatusMutationError = ErrorType<unknown>;
/**
 * @summary Update transaction status
 */
export declare const useUpdateTransactionStatus: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof updateTransactionStatus>>, TError, {
        id: number;
        data: BodyType<TransactionStatusUpdate>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof updateTransactionStatus>>, TError, {
    id: number;
    data: BodyType<TransactionStatusUpdate>;
}, TContext>;
/**
 * @summary Generate a signed MoonPay widget URL
 */
export declare const getSignMoonPayUrlUrl: () => string;
export declare const signMoonPayUrl: (moonPaySignRequest: MoonPaySignRequest, options?: RequestInit) => Promise<MoonPaySignResponse>;
export declare const getSignMoonPayUrlMutationOptions: <TError = ErrorType<void>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof signMoonPayUrl>>, TError, {
        data: BodyType<MoonPaySignRequest>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof signMoonPayUrl>>, TError, {
    data: BodyType<MoonPaySignRequest>;
}, TContext>;
export type SignMoonPayUrlMutationResult = NonNullable<Awaited<ReturnType<typeof signMoonPayUrl>>>;
export type SignMoonPayUrlMutationBody = BodyType<MoonPaySignRequest>;
export type SignMoonPayUrlMutationError = ErrorType<void>;
/**
 * @summary Generate a signed MoonPay widget URL
 */
export declare const useSignMoonPayUrl: <TError = ErrorType<void>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof signMoonPayUrl>>, TError, {
        data: BodyType<MoonPaySignRequest>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof signMoonPayUrl>>, TError, {
    data: BodyType<MoonPaySignRequest>;
}, TContext>;
/**
 * @summary Create a MoonPay Platform session token
 */
export declare const getCreateMoonPaySessionUrl: () => string;
export declare const createMoonPaySession: (moonPaySessionRequest: MoonPaySessionRequest, options?: RequestInit) => Promise<MoonPaySessionResponse>;
export declare const getCreateMoonPaySessionMutationOptions: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof createMoonPaySession>>, TError, {
        data: BodyType<MoonPaySessionRequest>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationOptions<Awaited<ReturnType<typeof createMoonPaySession>>, TError, {
    data: BodyType<MoonPaySessionRequest>;
}, TContext>;
export type CreateMoonPaySessionMutationResult = NonNullable<Awaited<ReturnType<typeof createMoonPaySession>>>;
export type CreateMoonPaySessionMutationBody = BodyType<MoonPaySessionRequest>;
export type CreateMoonPaySessionMutationError = ErrorType<unknown>;
/**
 * @summary Create a MoonPay Platform session token
 */
export declare const useCreateMoonPaySession: <TError = ErrorType<unknown>, TContext = unknown>(options?: {
    mutation?: UseMutationOptions<Awaited<ReturnType<typeof createMoonPaySession>>, TError, {
        data: BodyType<MoonPaySessionRequest>;
    }, TContext>;
    request?: SecondParameter<typeof customFetch>;
}) => UseMutationResult<Awaited<ReturnType<typeof createMoonPaySession>>, TError, {
    data: BodyType<MoonPaySessionRequest>;
}, TContext>;
/**
 * @summary Get checkout stats summary
 */
export declare const getGetStatsUrl: () => string;
export declare const getStats: (options?: RequestInit) => Promise<CheckoutStats>;
export declare const getGetStatsQueryKey: () => readonly ["/api/stats"];
export declare const getGetStatsQueryOptions: <TData = Awaited<ReturnType<typeof getStats>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getStats>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}) => UseQueryOptions<Awaited<ReturnType<typeof getStats>>, TError, TData> & {
    queryKey: QueryKey;
};
export type GetStatsQueryResult = NonNullable<Awaited<ReturnType<typeof getStats>>>;
export type GetStatsQueryError = ErrorType<unknown>;
/**
 * @summary Get checkout stats summary
 */
export declare function useGetStats<TData = Awaited<ReturnType<typeof getStats>>, TError = ErrorType<unknown>>(options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getStats>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
};
export {};
//# sourceMappingURL=api.d.ts.map