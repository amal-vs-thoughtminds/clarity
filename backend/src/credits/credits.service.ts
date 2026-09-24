// ============================================================================
// AI TOKEN USAGE / CREDIT ACCOUNTING - DISABLED
// ----------------------------------------------------------------------------
// This entire file belongs to the AI token-usage (credit) tracking feature,
// which has been switched off. Nothing below is compiled or wired into the app.
// Kept commented out rather than deleted so the feature can be restored later.
// ============================================================================

// import {
//   BadRequestException,
//   Injectable,
// } from '@nestjs/common';
// import { InjectModel } from '@nestjs/sequelize';
// import { ConfigService } from '@nestjs/config';
// import { CreditAccount } from '../models/credit-account.model';
// import { CreditTransaction } from '../models/credit-transaction.model';
//
// export const CREDIT_RATES = {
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
// /** Real per-1M-token list pricing, used to bill deliverable generation by actual usage
//  * instead of the flat estimates in CREDIT_RATES above. */
// export const MODEL_PRICING: Record<string, { inputPerM: number; outputPerM: number }> = {
//   'gpt-4o-mini': { inputPerM: 0.15, outputPerM: 0.6 },
//   'gpt-4o': { inputPerM: 2.5, outputPerM: 10.0 },
// };
//
// export function computeUsageCost(
//   model: string,
//   usage: { inputTokens: number; outputTokens: number },
// ): number {
//   const rate = MODEL_PRICING[model] || MODEL_PRICING['gpt-4o-mini'];
//   const cost =
//     (usage.inputTokens / 1_000_000) * rate.inputPerM +
//     (usage.outputTokens / 1_000_000) * rate.outputPerM;
//   return Number(cost.toFixed(6));
// }
//
// @Injectable()
// export class CreditsService {
//   constructor(
//     @InjectModel(CreditAccount)
//     private readonly accountModel: typeof CreditAccount,
//     @InjectModel(CreditTransaction)
//     private readonly txModel: typeof CreditTransaction,
//     private readonly config: ConfigService,
//   ) {}
//
//   async ensureAccount(userId: string): Promise<CreditAccount> {
//     let account = await this.accountModel.findOne({ where: { userId } });
//     if (account) return account;
//
//     const grant =
//       this.config.get<number>('defaults.initialUserCredit') ?? 1.0;
//
//     account = await this.accountModel.create({
//       userId,
//       totalGranted: grant,
//       availableBalance: grant,
//       totalSpent: 0,
//     });
//
//     await this.txModel.create({
//       creditAccountId: account.id,
//       actionType: 'initial_grant',
//       amountDeducted: 0,
//       balanceAfter: grant,
//       details: `Complimentary trial credit ($${grant.toFixed(2)})`,
//     });
//
//     return account;
//   }
//
//   async getAccount(userId: string) {
//     const account = await this.ensureAccount(userId);
//     const transactions = await this.txModel.findAll({
//       where: { creditAccountId: account.id },
//       order: [['createdAt', 'DESC']],
//       limit: 100,
//     });
//
//     return {
//       total_granted: Number(account.totalGranted),
//       available_balance: Number(account.availableBalance),
//       total_spent: Number(account.totalSpent),
//       transactions: transactions.map((t) => ({
//         id: t.id,
//         timestamp: t.createdAt?.toISOString?.() || new Date().toISOString(),
//         action_type: t.actionType,
//         project_id: t.projectId,
//         project_title: t.projectTitle,
//         amount_deducted: Number(t.amountDeducted),
//         balance_after: Number(t.balanceAfter),
//         input_tokens: t.inputTokens,
//         output_tokens: t.outputTokens,
//         model_used: t.modelUsed,
//         details: t.details,
//       })),
//     };
//   }
//
//   async hasEnough(userId: string, cost: number): Promise<boolean> {
//     const account = await this.ensureAccount(userId);
//     return Number(account.availableBalance) >= cost;
//   }
//
//   async deduct(params: {
//     userId: string;
//     amount: number;
//     actionType: string;
//     projectId?: string;
//     projectTitle?: string;
//     details: string;
//     modelUsed?: string;
//     inputTokens?: number;
//     outputTokens?: number;
//   }) {
//     await this.ensureAccount(params.userId);
//     const sequelize = this.accountModel.sequelize!;
//
//     const tx = await sequelize.transaction(async (t) => {
//       const account = await this.accountModel.findOne({
//         where: { userId: params.userId },
//         transaction: t,
//         lock: t.LOCK.UPDATE,
//       });
//       if (!account) {
//         throw new BadRequestException('Credit account not found');
//       }
//
//       const balance = Number(account.availableBalance);
//       if (balance < params.amount) {
//         throw new BadRequestException('Insufficient AI credit balance');
//       }
//
//       const newBalance = Number((balance - params.amount).toFixed(4));
//       const newSpent = Number(
//         (Number(account.totalSpent) + params.amount).toFixed(4),
//       );
//
//       await account.update(
//         {
//           availableBalance: newBalance,
//           totalSpent: newSpent,
//         },
//         { transaction: t },
//       );
//
//       return this.txModel.create(
//         {
//           creditAccountId: account.id,
//           actionType: params.actionType,
//           projectId: params.projectId || null,
//           projectTitle: params.projectTitle || null,
//           amountDeducted: params.amount,
//           balanceAfter: newBalance,
//           modelUsed: params.modelUsed || null,
//           inputTokens: params.inputTokens ?? null,
//           outputTokens: params.outputTokens ?? null,
//           details: params.details,
//         },
//         { transaction: t },
//       );
//     });
//
//     return {
//       id: tx.id,
//       timestamp: tx.createdAt?.toISOString?.() || new Date().toISOString(),
//       action_type: tx.actionType,
//       project_id: tx.projectId,
//       project_title: tx.projectTitle,
//       amount_deducted: Number(tx.amountDeducted),
//       balance_after: Number(tx.balanceAfter),
//       model_used: tx.modelUsed,
//       input_tokens: tx.inputTokens,
//       output_tokens: tx.outputTokens,
//       details: tx.details,
//     };
//   }
//
//   async refill(userId: string, amount: number) {
//     if (amount <= 0) throw new BadRequestException('Amount must be positive');
//     await this.ensureAccount(userId);
//     const sequelize = this.accountModel.sequelize!;
//
//     await sequelize.transaction(async (t) => {
//       const account = await this.accountModel.findOne({
//         where: { userId },
//         transaction: t,
//         lock: t.LOCK.UPDATE,
//       });
//       if (!account) {
//         throw new BadRequestException('Credit account not found');
//       }
//
//       const newBalance = Number(
//         (Number(account.availableBalance) + amount).toFixed(4),
//       );
//       const newGranted = Number(
//         (Number(account.totalGranted) + amount).toFixed(4),
//       );
//       await account.update(
//         {
//           availableBalance: newBalance,
//           totalGranted: newGranted,
//         },
//         { transaction: t },
//       );
//
//       await this.txModel.create(
//         {
//           creditAccountId: account.id,
//           actionType: 'refill',
//           amountDeducted: 0,
//           balanceAfter: newBalance,
//           details: `Credit refill +$${amount.toFixed(4)}`,
//         },
//         { transaction: t },
//       );
//     });
//
//     return this.getAccount(userId);
//   }
// }
