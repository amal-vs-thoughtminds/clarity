import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { JwtService } from '@nestjs/jwt';
import { Organization } from '../models/organization.model';
import { Membership, MembershipRole } from '../models/membership.model';
import { User } from '../models/user.model';
import { ResearchService } from '../research/research.service';
import { LlmService } from '../llm/llm.service';
import { AuthService } from '../auth/auth.service';
import { SuggestionAgent } from '../agents/suggestion_agent';
import {
  AddMemberDto,
  CreateOrganizationDto,
  EnrichCompanyDto,
  UpdateOrganizationDto,
} from './dto/organization.dto';

@Injectable()
export class OrganizationsService {
  constructor(
    @InjectModel(Organization)
    private readonly orgModel: typeof Organization,
    @InjectModel(Membership)
    private readonly membershipModel: typeof Membership,
    @InjectModel(User) private readonly userModel: typeof User,
    private readonly research: ResearchService,
    private readonly llm: LlmService,
    private readonly authService: AuthService,
    private readonly jwt: JwtService,
  ) {}

  async enrichFromWebsite(dto: EnrichCompanyDto) {
    if (!dto.websiteUrl && !dto.name) {
      throw new BadRequestException(
        'Provide a websiteUrl or company name to enrich',
      );
    }

    const web = this.research.getWebProvider();
    let pageText = '';
    let pageTitle = '';
    let url = dto.websiteUrl || '';

    if (dto.websiteUrl) {
      try {
        const scraped = await web.scrapeUrl(dto.websiteUrl);
        pageText = scraped.text;
        pageTitle = scraped.title;
        url = scraped.url;
      } catch (err) {
        // continue with search
      }
    }

    const query = dto.name
      ? `${dto.name} company about industry`
      : `${dto.websiteUrl} company about`;
    const searchHits = await web.search(query);

    const provider = this.llm.getProvider();
    const { data: extracted } = await provider.generateStructured<{
      name?: string;
      domain?: string;
      industry?: string;
      size?: string;
      tech_stack?: string[];
      primary_cloud?: string;
      strategic_goals?: string[];
      compliance_standards?: string[];
      data_maturity?: 'Emerging' | 'Scaling' | 'Enterprise Advanced';
      summary?: string;
      missing_fields?: string[];
    }>(
      `Company name hint: ${dto.name || pageTitle || 'unknown'}
Website URL: ${url || 'none'}
Page title: ${pageTitle || 'none'}
Website content (truncated):
${pageText.slice(0, 8000) || 'unavailable'}

Web search results:
${JSON.stringify(searchHits, null, 2)}

Extract organization profile fields. If a field cannot be determined confidently, omit it and list it in missing_fields.`,
      `You extract structured company profile data for a multi-tenant SaaS onboarding flow.
Return JSON with keys: name, domain, industry, size, tech_stack (string[]), primary_cloud, strategic_goals (string[]), compliance_standards (string[]), data_maturity (Emerging|Scaling|Enterprise Advanced), summary, missing_fields (string[]).
Do not invent fake enterprise brands. Prefer null/omitted over fabricated facts.`,
      { temperature: 0.1 },
    );

    const missing = Array.isArray(extracted.missing_fields)
      ? extracted.missing_fields
      : [];

    for (const field of [
      'industry',
      'size',
      'primary_cloud',
      'summary',
    ]) {
      if (!(extracted as Record<string, unknown>)[field] && !missing.includes(field)) {
        missing.push(field);
      }
    }

    return {
      draft: {
        name: extracted.name || dto.name || pageTitle || '',
        website_url: url || dto.websiteUrl || null,
        domain:
          extracted.domain ||
          (url ? this.domainFromUrl(url) : null),
        industry: extracted.industry || null,
        size: extracted.size || null,
        tech_stack: extracted.tech_stack || [],
        primary_cloud: extracted.primary_cloud || null,
        strategic_goals: extracted.strategic_goals || [],
        compliance_standards: extracted.compliance_standards || [],
        data_maturity: extracted.data_maturity || null,
        summary: extracted.summary || null,
      },
      missing_fields: missing,
      sources: searchHits,
    };
  }

  async create(userId: string, dto: CreateOrganizationDto) {
    if (!dto.websiteUrl) {
      const missing: string[] = [];
      if (!dto.industry) missing.push('industry');
      if (!dto.size) missing.push('size');
      if (!dto.primaryCloud) missing.push('primaryCloud');
      if (missing.length > 0) {
        throw new BadRequestException({
          message:
            'Without a website URL, provide company details: industry, size, primaryCloud (and preferably techStack, strategicGoals, summary).',
          required: ['name', 'industry', 'size', 'primaryCloud'],
          missing,
        });
      }
    }

    let enriched: Awaited<ReturnType<OrganizationsService['enrichFromWebsite']>> | null =
      null;
    if (dto.websiteUrl) {
      try {
        enriched = await this.enrichFromWebsite({
          name: dto.name,
          websiteUrl: dto.websiteUrl,
        });
      } catch {
        enriched = null;
      }
    }

    const draft = enriched?.draft;
    const computedDomain =
      dto.domain ||
      draft?.domain ||
      (dto.websiteUrl ? this.domainFromUrl(dto.websiteUrl) : null);

    const org = await this.orgModel.create({
      name: dto.name.trim(),
      websiteUrl: dto.websiteUrl || draft?.website_url || null,
      domain: computedDomain ? computedDomain.toLowerCase().replace(/^www\./, '') : null,
      industry: dto.industry || draft?.industry || null,
      size: dto.size || draft?.size || null,
      techStack: dto.techStack || draft?.tech_stack || [],
      primaryCloud: dto.primaryCloud || draft?.primary_cloud || null,
      strategicGoals: dto.strategicGoals || draft?.strategic_goals || [],
      complianceStandards:
        dto.complianceStandards || draft?.compliance_standards || [],
      dataMaturity: dto.dataMaturity || draft?.data_maturity || null,
      summary: dto.summary || draft?.summary || null,
      createdByUserId: userId,
    });

    await this.membershipModel.create({
      userId,
      organizationId: org.id,
      role: 'OWNER' as MembershipRole,
    });

    await this.userModel.update(
      { onboardingCompleted: true },
      { where: { id: userId } },
    );

    const user = await this.userModel.findByPk(userId);
    const accessToken = this.jwt.sign({
      sub: userId,
      email: user!.email,
      organizationId: org.id,
      membershipRole: 'OWNER',
    });

    return {
      accessToken,
      organization: this.authService.toPublicOrg(org),
      membershipRole: 'OWNER',
      needsOrganization: false,
      enrichment_missing_fields: enriched?.missing_fields || [],
    };
  }

  async listForUser(userId: string) {
    const memberships = await this.membershipModel.findAll({
      where: { userId },
      include: [Organization],
    });
    return memberships.map((m) => ({
      ...this.authService.toPublicOrg(m.organization),
      role: m.role,
    }));
  }

  async getOne(userId: string, orgId: string) {
    await this.requireMembership(userId, orgId);
    const org = await this.orgModel.findByPk(orgId);
    if (!org) throw new NotFoundException('Organization not found');
    return this.authService.toPublicOrg(org);
  }

  async getSuggestions(userId: string, orgId: string) {
    const membership = await this.requireMembership(userId, orgId);
    const profile = this.authService.toPublicOrg(membership.organization);
    const agent = new SuggestionAgent(this.llm.getProvider());
    const suggestions = await agent.generateForOrganization(profile);
    return { suggestions };
  }

  async update(userId: string, orgId: string, dto: UpdateOrganizationDto) {
    const membership = await this.requireMembership(userId, orgId, [
      'OWNER',
      'ADMIN',
    ]);
    const org = membership.organization;
    await org.update({
      name: dto.name ?? org.name,
      websiteUrl: dto.websiteUrl ?? org.websiteUrl,
      domain: dto.domain ?? org.domain,
      industry: dto.industry ?? org.industry,
      size: dto.size ?? org.size,
      techStack: dto.techStack ?? org.techStack,
      primaryCloud: dto.primaryCloud ?? org.primaryCloud,
      strategicGoals: dto.strategicGoals ?? org.strategicGoals,
      complianceStandards: dto.complianceStandards ?? org.complianceStandards,
      dataMaturity: dto.dataMaturity ?? org.dataMaturity,
      summary: dto.summary ?? org.summary,
    });
    await this.userModel.update(
      { onboardingCompleted: true },
      { where: { id: userId } },
    );
    return this.authService.toPublicOrg(org);
  }

  async addMember(userId: string, orgId: string, dto: AddMemberDto) {
    const membership = await this.requireMembership(userId, orgId, [
      'OWNER',
      'ADMIN',
    ]);

    // Only org creator (OWNER) or ADMIN can add — creator is always OWNER
    if (
      membership.role !== 'OWNER' &&
      membership.organization.createdByUserId !== userId &&
      membership.role !== 'ADMIN'
    ) {
      throw new ForbiddenException(
        'Only the organization creator or admins can add users',
      );
    }

    const email = dto.email.toLowerCase().trim();
    const target = await this.userModel.findOne({ where: { email } });
    if (!target) {
      throw new NotFoundException(
        'No registered user with that email. They must sign up first, then you can add them by email.',
      );
    }

    const existing = await this.membershipModel.findOne({
      where: { userId: target.id, organizationId: orgId },
    });
    if (existing) {
      throw new BadRequestException('User is already a member');
    }

    const role: MembershipRole =
      dto.role === 'ADMIN' ? 'ADMIN' : 'MEMBER';

    if (role === 'ADMIN' && membership.role !== 'OWNER') {
      throw new ForbiddenException('Only OWNER can add ADMIN members');
    }

    const created = await this.membershipModel.create({
      userId: target.id,
      organizationId: orgId,
      role,
    });

    return {
      id: created.id,
      user: {
        id: target.id,
        email: target.email,
        full_name: target.fullName,
      },
      role: created.role,
    };
  }

  async listMembers(userId: string, orgId: string) {
    await this.requireMembership(userId, orgId);
    const members = await this.membershipModel.findAll({
      where: { organizationId: orgId },
      include: [User],
    });
    return members.map((m) => ({
      id: m.id,
      role: m.role,
      user: {
        id: m.user.id,
        email: m.user.email,
        full_name: m.user.fullName,
        role_title: m.user.roleTitle,
      },
    }));
  }

  private async requireMembership(
    userId: string,
    orgId: string,
    roles?: MembershipRole[],
  ) {
    const membership = await this.membershipModel.findOne({
      where: { userId, organizationId: orgId },
      include: [Organization],
    });
    if (!membership) {
      throw new ForbiddenException('Not a member of this organization');
    }
    if (roles && !roles.includes(membership.role)) {
      throw new ForbiddenException(
        `Requires one of roles: ${roles.join(', ')}`,
      );
    }
    return membership;
  }

  private domainFromUrl(url: string): string {
    try {
      const u = new URL(url.startsWith('http') ? url : `https://${url}`);
      return u.hostname.replace(/^www\./, '');
    } catch {
      return '';
    }
  }
}
