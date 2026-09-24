import { Module } from '@nestjs/common';
// AI TOKEN USAGE (disabled): forwardRef was only needed for CreditsModule
// import { Module, forwardRef } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { SequelizeModule } from '@nestjs/sequelize';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { User, Membership, Organization } from '../models';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtStrategy } from './jwt.strategy';
// AI TOKEN USAGE (disabled)
// import { CreditsModule } from '../credits/credits.module';

@Module({
  imports: [
    SequelizeModule.forFeature([User, Membership, Organization]),
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('jwt.secret'),
        signOptions: {
          expiresIn: (config.get<string>('jwt.expiresIn') || '7d') as `${number}d`,
        },
      }),
    }),
    // AI TOKEN USAGE (disabled)
    // forwardRef(() => CreditsModule),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
  exports: [AuthService, JwtModule],
})
export class AuthModule {}
