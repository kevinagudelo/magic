import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { mkdirSync } from 'fs';
import { join } from 'path';
import { ExpenseEntity } from './entities/expense.entity';
import { IncomeEntity } from './entities/income.entity';

function buildOptions(config: ConfigService) {
  const entities = [ExpenseEntity, IncomeEntity];

  if (process.env.NODE_ENV === 'test') {
    return {
      type: 'better-sqlite3' as const,
      database: ':memory:',
      entities,
      synchronize: true,
    };
  }

  const databaseUrl = config.get<string>('DATABASE_URL')?.trim();
  if (databaseUrl) {
    return {
      type: 'postgres' as const,
      url: databaseUrl,
      entities,
      synchronize: true,
      ssl: databaseUrl.includes('localhost')
        ? false
        : { rejectUnauthorized: false },
    };
  }

  const dir = join(process.cwd(), 'data');
  mkdirSync(dir, { recursive: true });
  return {
    type: 'better-sqlite3' as const,
    database: join(dir, 'sqlite.db'),
    entities,
    synchronize: true,
  };
}

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => buildOptions(config),
    }),
    TypeOrmModule.forFeature([ExpenseEntity, IncomeEntity]),
  ],
  exports: [TypeOrmModule],
})
export class TypeormRootModule {}
