// ============================================================================
// AI TOKEN USAGE / CREDIT ACCOUNTING - DISABLED
// ----------------------------------------------------------------------------
// This entire file belongs to the AI token-usage (credit) tracking feature,
// which has been switched off. Nothing below is compiled or wired into the app.
// Kept commented out rather than deleted so the feature can be restored later.
// ============================================================================

// import { Module } from '@nestjs/common';
// import { SequelizeModule } from '@nestjs/sequelize';
// import { CreditAccount, CreditTransaction } from '../models';
// import { CreditsService } from './credits.service';
// import { CreditsController } from './credits.controller';
//
// @Module({
//   imports: [SequelizeModule.forFeature([CreditAccount, CreditTransaction])],
//   controllers: [CreditsController],
//   providers: [CreditsService],
//   exports: [CreditsService],
// })
// export class CreditsModule {}
