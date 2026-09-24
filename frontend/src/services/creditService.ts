// ============================================================================
// AI TOKEN USAGE / CREDIT ACCOUNTING - DISABLED
// ----------------------------------------------------------------------------
// This entire file belongs to the AI token-usage (credit) tracking feature,
// which has been switched off. Nothing below is compiled or wired into the app.
// Kept commented out rather than deleted so the feature can be restored later.
// ============================================================================

// import { CreditAccount, CreditRates, CreditTransaction } from '../types/index.js';
// import { api } from './api.js';
//
// // Fallback shown only until the first fetch of GET /api/credits/rates resolves.
// // The backend's CREDIT_RATES in credits.service.ts is the source of truth.
// const FALLBACK_RATES: CreditRates = {
//   DISCOVERY_TURN: 0.0125,
//   USECASE_GEN: 0.018,
//   COST_MODEL_GEN: 0.016,
//   SALES_PLAYBOOK_GEN: 0.014,
//   MARKET_STUDY_GEN: 0.015,
//   SCORECARD_GEN: 0.012,
//   FULL_BLUEPRINT_GEN: 0.075,
//   REQUIREMENT_UPDATE: 0.005,
// };
//
// type CreditListener = (account: CreditAccount) => void;
// const listeners: Set<CreditListener> = new Set();
// let cached: CreditAccount | null = null;
// let cachedRates: CreditRates | null = null;
//
// function notify(account: CreditAccount) {
//   cached = account;
//   listeners.forEach((fn) => fn(account));
// }
//
// export const creditService = {
//   getAccount(): CreditAccount {
//     return (
//       cached || {
//         total_granted: 0,
//         available_balance: 0,
//         total_spent: 0,
//         transactions: [],
//       }
//     );
//   },
//
//   getRates(): CreditRates {
//     return cachedRates || FALLBACK_RATES;
//   },
//
//   subscribe(listener: CreditListener): () => void {
//     listeners.add(listener);
//     return () => listeners.delete(listener);
//   },
//
//   async refresh(): Promise<CreditAccount> {
//     const [account, rates] = await Promise.all([
//       api.getCredits(),
//       api.getCreditRates().catch(() => cachedRates || FALLBACK_RATES),
//     ]);
//     cachedRates = rates;
//     notify(account);
//     return account;
//   },
//
//   hasEnoughCredit(cost: number): boolean {
//     return (cached?.available_balance || 0) >= cost;
//   },
//
//   async deduct(_params: {
//     action_type: CreditTransaction['action_type'];
//     amount: number;
//     project_id?: string;
//     project_title?: string;
//     details: string;
//     model_used?: string;
//   }): Promise<CreditTransaction | null> {
//     // Server deducts on AI routes; refresh local balance afterward
//     const account = await this.refresh();
//     return account.transactions[0] || null;
//   },
//
//   async refill(amount: number): Promise<CreditAccount> {
//     const account = await api.refillCredits(amount);
//     notify(account);
//     return account;
//   },
// };
