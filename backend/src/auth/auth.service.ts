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
// AI TOKEN USAGE (disabled)
// import { CreditsService } from '../credits/credits.service';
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
    // AI TOKEN USAGE (disabled)
    // private readonly credits: CreditsService,
  ) {}

  async signUp(dto: SignUpDto) {
    const normalizedEmail = dto.email.toLowerCase().trim();
    const existing = await this.userModel.findOne({
      where: { email: normalizedEmail },
    });
    if (existing) {
      throw new BadRequestException('Email already registered');
    }

    const autoMatchedOrg = await this.findMatchingOrganizationForEmail(
      normalizedEmail,
    );

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.userModel.create({
      email: normalizedEmail,
      passwordHash,
      fullName: dto.fullName.trim(),
      roleTitle: dto.roleTitle?.trim() || null,
      onboardingCompleted: Boolean(autoMatchedOrg),
    });

    if (autoMatchedOrg) {
      await this.membershipModel.create({
        userId: user.id,
        organizationId: autoMatchedOrg.id,
        role: 'MEMBER',
      });
    }

    // AI TOKEN USAGE (disabled): no credit wallet is provisioned on sign-up
    // await this.credits.ensureAccount(user.id);

    return this.buildAuthResponse(user);
  }

  /**
   * Matches an email against existing organizations by:
   * 1. Exact email domain match (e.g. thoughtminds.io == org.domain)
   * 2. Domain root name match (e.g. thoughtminds from devindipu@thoughtminds.io matching thoughtminds.ai or org.websiteUrl)
   * 3. Org name match (e.g. "ThoughtMinds", "Thought Minds", "ThoughtMinds AI")
   */
  async findMatchingOrganizationForEmail(
    email: string,
  ): Promise<Organization | null> {
    const parts = email.split('@');
    if (parts.length !== 2) return null;
    const domain = parts[1].toLowerCase().trim();

    // Ignore generic public webmail providers
    const genericDomains = new Set([
      'gmail.com',
      'googlemail.com',
      'yahoo.com',
      'ymail.com',
      'outlook.com',
      'hotmail.com',
      'live.com',
      'msn.com',
      'icloud.com',
      'me.com',
      'mac.com',
      'aol.com',
      'proton.me',
      'protonmail.com',
      'zoho.com',
      'mail.com',
      'gmx.com',
    ]);
    if (genericDomains.has(domain)) return null;

    // 1. Direct domain match
    const directMatch = await this.orgModel.findOne({
      where: { domain },
    });
    if (directMatch) return directMatch;

    // Extract domain root (e.g. "thoughtminds.io" -> "thoughtminds")
    const domainRoot = domain.split('.')[0].replace(/[^a-z0-9]/g, '');
    if (!domainRoot || domainRoot.length < 3) return null;

    const allOrgs = await this.orgModel.findAll();
    for (const org of allOrgs) {
      // Check org.domain
      if (org.domain) {
        const cleanOrgDomain = org.domain.toLowerCase().replace(/^www\./, '');
        if (cleanOrgDomain === domain) return org;

        const orgDomainRoot = cleanOrgDomain.split('.')[0].replace(/[^a-z0-9]/g, '');
        if (orgDomainRoot && orgDomainRoot === domainRoot) {
          return org;
        }
      }

      // Check org.websiteUrl
      if (org.websiteUrl) {
        try {
          const u = new URL(
            org.websiteUrl.startsWith('http')
              ? org.websiteUrl
              : `https://${org.websiteUrl}`,
          );
          const webHost = u.hostname.toLowerCase().replace(/^www\./, '');
          if (webHost === domain) return org;
          const webHostRoot = webHost.split('.')[0].replace(/[^a-z0-9]/g, '');
          if (webHostRoot && webHostRoot === domainRoot) return org;
        } catch {
          // ignore url parse error
        }
      }

      // Check normalized org.name
      const normalizedOrgName = (org.name || '')
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '');
      if (
        normalizedOrgName &&
        (normalizedOrgName === domainRoot ||
          normalizedOrgName.includes(domainRoot) ||
          domainRoot.includes(normalizedOrgName))
      ) {
        return org;
      }
    }

    return null;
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
    let memberships = await this.membershipModel.findAll({
      where: { userId: user.id },
      include: [Organization],
    });

    // If user currently has no organization membership, try auto-matching by email domain / company
    if (memberships.length === 0) {
      const autoMatchedOrg = await this.findMatchingOrganizationForEmail(
        user.email,
      );
      if (autoMatchedOrg) {
        await this.membershipModel.create({
          userId: user.id,
          organizationId: autoMatchedOrg.id,
          role: 'MEMBER',
        });
        if (!user.onboardingCompleted) {
          await this.userModel.update(
            { onboardingCompleted: true },
            { where: { id: user.id } },
          );
          user.onboardingCompleted = true;
        }
        memberships = await this.membershipModel.findAll({
          where: { userId: user.id },
          include: [Organization],
        });
      }
    }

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
