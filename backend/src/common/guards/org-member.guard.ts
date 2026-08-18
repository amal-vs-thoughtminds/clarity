import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';

@Injectable()
export class OrgMemberGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    if (!req.user?.organizationId) {
      throw new ForbiddenException(
        'No organization selected. Create or join an organization first.',
      );
    }
    return true;
  }
}
