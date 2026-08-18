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

export type MembershipRole = 'OWNER' | 'ADMIN' | 'MEMBER';

@Table({ tableName: 'memberships', timestamps: true, underscored: true })
export class Membership extends Model {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column(DataType.UUID)
  declare id: string;

  @ForeignKey(() => User)
  @Column({ type: DataType.UUID, allowNull: false })
  declare userId: string;

  @ForeignKey(() => Organization)
  @Column({ type: DataType.UUID, allowNull: false })
  declare organizationId: string;

  @Column({
    type: DataType.ENUM('OWNER', 'ADMIN', 'MEMBER'),
    allowNull: false,
    defaultValue: 'MEMBER',
  })
  declare role: MembershipRole;

  @BelongsTo(() => User)
  declare user: User;

  @BelongsTo(() => Organization)
  declare organization: Organization;
}
