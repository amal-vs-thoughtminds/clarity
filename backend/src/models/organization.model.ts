import {
  Table,
  Column,
  Model,
  DataType,
  HasMany,
  ForeignKey,
  BelongsTo,
  PrimaryKey,
  Default,
} from 'sequelize-typescript';
import { User } from './user.model';
import { Membership } from './membership.model';
import { Project } from './project.model';

@Table({ tableName: 'organizations', timestamps: true, underscored: true })
export class Organization extends Model {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column(DataType.UUID)
  declare id: string;

  @Column({ type: DataType.STRING, allowNull: false })
  declare name: string;

  @Column({ type: DataType.STRING, allowNull: true })
  declare websiteUrl: string | null;

  @Column({ type: DataType.STRING, allowNull: true })
  declare domain: string | null;

  @Column({ type: DataType.STRING, allowNull: true })
  declare industry: string | null;

  @Column({ type: DataType.STRING, allowNull: true })
  declare size: string | null;

  @Column({ type: DataType.JSONB, allowNull: false, defaultValue: [] })
  declare techStack: string[];

  @Column({ type: DataType.STRING, allowNull: true })
  declare primaryCloud: string | null;

  @Column({ type: DataType.JSONB, allowNull: false, defaultValue: [] })
  declare strategicGoals: string[];

  @Column({ type: DataType.JSONB, allowNull: false, defaultValue: [] })
  declare complianceStandards: string[];

  @Column({
    type: DataType.ENUM('Emerging', 'Scaling', 'Enterprise Advanced'),
    allowNull: true,
  })
  declare dataMaturity: 'Emerging' | 'Scaling' | 'Enterprise Advanced' | null;

  @Column({ type: DataType.TEXT, allowNull: true })
  declare summary: string | null;

  @ForeignKey(() => User)
  @Column({ type: DataType.UUID, allowNull: false })
  declare createdByUserId: string;

  @BelongsTo(() => User, 'createdByUserId')
  declare creator: User;

  @HasMany(() => Membership)
  declare memberships: Membership[];

  @HasMany(() => Project)
  declare projects: Project[];
}
