import { Module, forwardRef } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Organization, Membership, User } from '../models';
import { OrganizationsService } from './organizations.service';
import { OrganizationsController } from './organizations.controller';
import { ResearchModule } from '../research/research.module';
import { LlmModule } from '../llm/llm.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    SequelizeModule.forFeature([Organization, Membership, User]),
    ResearchModule,
    LlmModule,
    forwardRef(() => AuthModule),
  ],
  controllers: [OrganizationsController],
  providers: [OrganizationsService],
  exports: [OrganizationsService],
})
export class OrganizationsModule {}
