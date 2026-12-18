import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import * as Joi from 'joi';
import { CategoriesModule } from './categories/categories.module';
import { TransactionsModule } from './transactions/transactions.module';
import { BudgetsModule } from './budgets/budgets.module';
import { ReportsModule } from './reports/reports.module';
import { Category } from './categories/category.entity';
import { Transaction } from './transactions/transaction.entity';
import { Budget } from './budgets/budget.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
      validationSchema: Joi.object({
        NODE_ENV: Joi.string().valid('development', 'test', 'production').default('development'),
        APP_PORT: Joi.number().port().default(3000),
        DB_PATH: Joi.string().required(),
        DB_SYNCHRONIZE: Joi.boolean().truthy('true').falsy('false').default(false),
      }),
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'better-sqlite3' as const,
        database: config.get<string>('DB_PATH'),
        entities: [Category, Transaction, Budget],
        synchronize: config.get<boolean>('DB_SYNCHRONIZE'),
        logging: config.get<string>('NODE_ENV') === 'development',
      }),
    }),
    CategoriesModule,
    TransactionsModule,
    BudgetsModule,
    ReportsModule,
  ],
})
export class AppModule {}
