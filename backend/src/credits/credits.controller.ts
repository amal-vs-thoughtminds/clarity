// ============================================================================
// AI TOKEN USAGE / CREDIT ACCOUNTING - DISABLED
// ----------------------------------------------------------------------------
// This entire file belongs to the AI token-usage (credit) tracking feature,
// which has been switched off. Nothing below is compiled or wired into the app.
// Kept commented out rather than deleted so the feature can be restored later.
// ============================================================================

// import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
// import { IsNumber, Min } from 'class-validator';
// import { CREDIT_RATES, CreditsService } from './credits.service';
// import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
// import { CurrentUser } from '../common/decorators/current-user.decorator';
// import type { AuthUser } from '../common/decorators/current-user.decorator';
//
// class RefillDto {
//   @IsNumber()
//   @Min(0.01)
//   amount: number;
// }
//
// @Controller('credits')
// @UseGuards(JwtAuthGuard)
// export class CreditsController {
//   constructor(private readonly credits: CreditsService) {}
//
//   @Get()
//   getAccount(@CurrentUser() user: AuthUser) {
//     return this.credits.getAccount(user.userId);
//   }
//
//   @Get('rates')
//   getRates() {
//     return CREDIT_RATES;
//   }
//
//   @Post('refill')
//   refill(@CurrentUser() user: AuthUser, @Body() dto: RefillDto) {
//     return this.credits.refill(user.userId, dto.amount);
//   }
// }
