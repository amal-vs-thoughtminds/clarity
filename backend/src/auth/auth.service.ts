import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/sequelize';
import * as bcrypt from 'bcrypt';
import { User } from '../models/user.model';
import { Membership } from '../models/membership.model';
import { Organization } from '../models/organization.model';
import { CreditsService } from '../credits/credits.service';
import { SignInDto, SignUpDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User) private readonly userModel: typeof User,
    @InjectModel(Membership)
    private readonly membershipModel: typeof Membership,
    @InjectModel(Organization)
    private readonly orgModel: typeof Organization,
    private readonly jwt: JwtService,
    private readonly credits: CreditsService,
  ) {}

  async signUp(dto: SignUpDto) {
    const existing = await this.userModel.findOne({
      where: { email: dto.email.toLowerCase().trim() },
    });
    if (existing) {
      throw new BadRequestException('Email already registered');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.userModel.create({
      email: dto.email.toLowerCase().trim(),
      passwordHash,
      fullName: dto.fullName.trim(),
      roleTitle: dto.roleTitle?.trim() || null,
      onboardingCompleted: false,
    });

    await this.credits.ensureAccount(user.id);

    return this.buildAuthResponse(user);
  }

  async signIn(dto: SignInDto) {
    const user = await this.userModel.findOne({
      where: { email: dto.email.toLowerCase().trim() },
    });
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const ok = await bcrypt.compare(dto.password, user.passwordHash);
    if (!ok) {
      throw new UnauthorizedException('Invalid email or password');
    }

    return this.buildAuthResponse(user);
  }

  async me(userId: string) {
    const user = await this.userModel.findByPk(userId);
    if (!user) throw new UnauthorizedException();
    return this.buildAuthResponse(user);
  }

  async selectOrganization(userId: string, organizationId: string) {
    const membership = await this.membershipModel.findOne({
      where: { userId, organizationId },
      include: [Organization],
    });
    if (!membership) {
      throw new BadRequestException('You are not a member of this organization');
    }

    const user = await this.userModel.findByPk(userId);
    if (!user) throw new UnauthorizedException();

    const token = this.signToken(
      user,
      membership.organizationId,
      membership.role,
    );

    return {
      accessToken: token,
      user: this.toPublicUser(user),
      organization: this.toPublicOrg(membership.organization),
      membershipRole: membership.role,
      needsOrganization: false,
    };
  }

  private async buildAuthResponse(user: User) {
    const memberships = await this.membershipModel.findAll({
      where: { userId: user.id },
      include: [Organization],
    });

    const needsOrganization = memberships.length === 0;
    const primary = memberships[0];

    const token = this.signToken(
      user,
      primary?.organizationId,
      primary?.role,
    );

    return {
      accessToken: token,
      user: this.toPublicUser(user),
      organization: primary ? this.toPublicOrg(primary.organization) : null,
      membershipRole: primary?.role || null,
      organizations: memberships.map((m) => ({
        ...this.toPublicOrg(m.organization),
        role: m.role,
      })),
      needsOrganization,
    };
  }

  private signToken(
    user: User,
    organizationId?: string,
    membershipRole?: string,
  ) {
    return this.jwt.sign({
      sub: user.id,
      email: user.email,
      organizationId,
      membershipRole,
    });
  }

  private toPublicUser(user: User) {
    return {
      id: user.id,
      email: user.email,
      full_name: user.fullName,
      role_title: user.roleTitle,
      onboarding_completed: user.onboardingCompleted,
      created_at: user.createdAt?.toISOString?.() || new Date().toISOString(),
    };
  }

  toPublicOrg(org: Organization) {
    return {
      id: org.id,
      name: org.name,
      domain: org.domain,
      website_url: org.websiteUrl,
      industry: org.industry,
      size: org.size,
      tech_stack: org.techStack || [],
      primary_cloud: org.primaryCloud,
      strategic_goals: org.strategicGoals || [],
      compliance_standards: org.complianceStandards || [],
      data_maturity: org.dataMaturity,
      summary: org.summary,
      created_by_user_id: org.createdByUserId,
      created_at: org.createdAt?.toISOString?.() || new Date().toISOString(),
      updated_at: org.updatedAt?.toISOString?.(),
    };
  }
}
