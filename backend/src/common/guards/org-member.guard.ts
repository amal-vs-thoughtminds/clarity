import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Membership } from '../../models/membership.model';

@Injectable()
export class OrgMemberGuard implements CanActivate {
  constructor(
    @InjectModel(Membership)
    private readonly membershipModel: typeof Membership,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();
    const organizationId = req.user?.organizationId;
    if (!organizationId) {
      throw new ForbiddenException(
        'No organization selected. Create or join an organization first.',
      );
    }

    const membership = await this.membershipModel.findOne({
      where: { userId: req.user.userId, organizationId },
    });
    if (!membership) {
      throw new ForbiddenException(
        'You are no longer a member of this organization.',
      );
    }

    // Use the current DB role, not the (possibly stale) role embedded in the JWT.
    req.user.membershipRole = membership.role;
    return true;
  }
}
