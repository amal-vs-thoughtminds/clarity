import {
  Table,
  Column,
  Model,
  DataType,
  HasMany,
  // HasOne, // AI TOKEN USAGE (disabled)
  PrimaryKey,
  Default,
} from 'sequelize-typescript';
import { Membership } from './membership.model';
import { Project } from './project.model';
// AI TOKEN USAGE (disabled)
// import { CreditAccount } from './credit-account.model';
import { Organization } from './organization.model';

@Table({ tableName: 'users', timestamps: true, underscored: true })
export class User extends Model {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column(DataType.UUID)
  declare id: string;

  @Column({ type: DataType.STRING, allowNull: false, unique: true })
  declare email: string;

  @Column({ type: DataType.STRING, allowNull: false })
  declare passwordHash: string;

  @Column({ type: DataType.STRING, allowNull: false })
  declare fullName: string;

  @Column({ type: DataType.STRING, allowNull: true })
  declare roleTitle: string | null;

  @Column({ type: DataType.BOOLEAN, allowNull: false, defaultValue: false })
  declare onboardingCompleted: boolean;

  @HasMany(() => Membership)
  declare memberships: Membership[];

  @HasMany(() => Organization, 'createdByUserId')
  declare createdOrganizations: Organization[];

  @HasMany(() => Project, 'createdByUserId')
  declare projects: Project[];

  // AI TOKEN USAGE (disabled): per-user credit wallet association
  // @HasOne(() => CreditAccount)
  // declare creditAccount: CreditAccount;
}
