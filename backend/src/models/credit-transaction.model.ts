// ============================================================================
// AI TOKEN USAGE / CREDIT ACCOUNTING - DISABLED
// ----------------------------------------------------------------------------
// This entire file belongs to the AI token-usage (credit) tracking feature,
// which has been switched off. Nothing below is compiled or wired into the app.
// Kept commented out rather than deleted so the feature can be restored later.
// ============================================================================

// import {
//   Table,
//   Column,
//   Model,
//   DataType,
//   ForeignKey,
//   BelongsTo,
//   PrimaryKey,
//   Default,
// } from 'sequelize-typescript';
// import { CreditAccount } from './credit-account.model';
//
// @Table({ tableName: 'credit_transactions', timestamps: true, underscored: true })
// export class CreditTransaction extends Model {
//   @PrimaryKey
//   @Default(DataType.UUIDV4)
//   @Column(DataType.UUID)
//   declare id: string;
//
//   @ForeignKey(() => CreditAccount)
//   @Column({ type: DataType.UUID, allowNull: false })
//   declare creditAccountId: string;
//
//   @Column({ type: DataType.STRING, allowNull: false })
//   declare actionType: string;
//
//   @Column({ type: DataType.UUID, allowNull: true })
//   declare projectId: string | null;
//
//   @Column({ type: DataType.STRING, allowNull: true })
//   declare projectTitle: string | null;
//
//   @Column({ type: DataType.DECIMAL(12, 4), allowNull: false, defaultValue: 0 })
//   declare amountDeducted: number;
//
//   @Column({ type: DataType.DECIMAL(12, 4), allowNull: false })
//   declare balanceAfter: number;
//
//   @Column({ type: DataType.INTEGER, allowNull: true })
//   declare inputTokens: number | null;
//
//   @Column({ type: DataType.INTEGER, allowNull: true })
//   declare outputTokens: number | null;
//
//   @Column({ type: DataType.STRING, allowNull: true })
//   declare modelUsed: string | null;
//
//   @Column({ type: DataType.TEXT, allowNull: false, defaultValue: '' })
//   declare details: string;
//
//   @BelongsTo(() => CreditAccount)
//   declare creditAccount: CreditAccount;
// }
