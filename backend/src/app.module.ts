import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { SequelizeModule } from '@nestjs/sequelize';
import configuration from './config/configuration';
import { RequestLoggerMiddleware } from './common/middleware/request-logger.middleware';
import {
  User,
  Organization,
  Membership,
  Project,
  // AI TOKEN USAGE (disabled): credit/token accounting models
  // CreditAccount,
  // CreditTransaction,
} from './models';
import { AuthModule } from './auth/auth.module';
import { OrganizationsModule } from './organizations/organizations.module';
// AI TOKEN USAGE (disabled)
// import { CreditsModule } from './credits/credits.module';
import { ProjectsModule } from './projects/projects.module';
import { OnboardingModule } from './onboarding/onboarding.module';
import { LlmModule } from './llm/llm.module';
import { ResearchModule } from './research/research.module';
import { AgentsModule } from './agents/agents.module';
import { HealthController } from './health.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      envFilePath: ['.env', '.env.local'],
    }),
    SequelizeModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        dialect: 'postgres',
        host: config.get<string>('database.host'),
        port: config.get<number>('database.port'),
        username: config.get<string>('database.username'),
        password: config.get<string>('database.password'),
        database: config.get<string>('database.name'),
        models: [
          User,
          Organization,
          Membership,
          Project,
          // AI TOKEN USAGE (disabled)
          // CreditAccount,
          // CreditTransaction,
        ],
        autoLoadModels: true,
        synchronize: config.get<boolean>('database.sync') === true,
        logging: false,
      }),
    }),
    LlmModule,
    ResearchModule,
    AgentsModule,
    AuthModule,
    OrganizationsModule,
    // AI TOKEN USAGE (disabled)
    // CreditsModule,
    ProjectsModule,
    OnboardingModule,
  ],
  controllers: [HealthController],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestLoggerMiddleware).forRoutes('*');
  }
}
