import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
  BelongsTo,
  PrimaryKey,
  Default,
} from 'sequelize-typescript';
import { User } from './user.model';
import { Organization } from './organization.model';

@Table({ tableName: 'projects', timestamps: true, underscored: true })
export class Project extends Model {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column(DataType.UUID)
  declare id: string;

  @Column({ type: DataType.STRING, allowNull: false })
  declare title: string;

  @Column({ type: DataType.TEXT, allowNull: false })
  declare initialRequirement: string;

  @Column({
    type: DataType.ENUM(
      'draft',
      'discovering',
      'discovery_completed',
      'generating',
      'completed',
      'failed',
    ),
    allowNull: false,
    defaultValue: 'discovering',
  })
  declare status: string;

  @Column({ type: DataType.STRING, allowNull: false, defaultValue: 'openai' })
  declare providerUsed: string;

  @Column({ type: DataType.STRING, allowNull: false, defaultValue: 'gpt-4o-mini' })
  declare modelUsed: string;

  @Column({ type: DataType.JSONB, allowNull: false, defaultValue: {} })
  declare requirementState: Record<string, unknown>;

  @Column({ type: DataType.JSONB, allowNull: false, defaultValue: {} })
  declare discoveryProgress: Record<string, unknown>;

  @Column({ type: DataType.JSONB, allowNull: false, defaultValue: [] })
  declare chatHistory: Record<string, unknown>[];

  @Column({ type: DataType.JSONB, allowNull: false, defaultValue: {} })
  declare artifacts: Record<string, unknown>;

  // AI TOKEN USAGE (disabled): per-project credit/token spend summary column
  // @Column({ type: DataType.JSONB, allowNull: true })
  // declare creditUsage: Record<string, unknown> | null;

  @ForeignKey(() => Organization)
  @Column({ type: DataType.UUID, allowNull: false })
  declare organizationId: string;

  @ForeignKey(() => User)
  @Column({ type: DataType.UUID, allowNull: false })
  declare createdByUserId: string;

  @BelongsTo(() => Organization)
  declare organization: Organization;

  @BelongsTo(() => User, 'createdByUserId')
  declare creator: User;
}
