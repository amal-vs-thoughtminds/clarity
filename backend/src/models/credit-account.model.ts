import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
  BelongsTo,
  HasMany,
  PrimaryKey,
  Default,
} from 'sequelize-typescript';
import { User } from './user.model';
import { CreditTransaction } from './credit-transaction.model';

@Table({ tableName: 'credit_accounts', timestamps: true, underscored: true })
export class CreditAccount extends Model {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column(DataType.UUID)
  declare id: string;

  @ForeignKey(() => User)
  @Column({ type: DataType.UUID, allowNull: false, unique: true })
  declare userId: string;

  @Column({ type: DataType.DECIMAL(12, 4), allowNull: false, defaultValue: 0 })
  declare totalGranted: number;

  @Column({ type: DataType.DECIMAL(12, 4), allowNull: false, defaultValue: 0 })
  declare availableBalance: number;

  @Column({ type: DataType.DECIMAL(12, 4), allowNull: false, defaultValue: 0 })
  declare totalSpent: number;

  @BelongsTo(() => User)
  declare user: User;

  @HasMany(() => CreditTransaction)
  declare transactions: CreditTransaction[];
}
