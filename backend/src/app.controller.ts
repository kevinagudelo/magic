import { Body, Controller, Get, Post } from '@nestjs/common';
import { AppService } from './app.service';
import type { Expense, Income } from './app.service';

type CreateExpenseDto = Omit<Expense, 'id' | 'totalCost'> & { totalCost?: number };
type CreateIncomeDto = Omit<Income, 'id' | 'totalSale'> & { totalSale?: number };

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get('expenses')
  getExpenses(): Promise<Expense[]> {
    return this.appService.getExpenses();
  }

  @Get('incomes')
  getIncomes(): Promise<Income[]> {
    return this.appService.getIncomes();
  }

  @Post('expenses')
  addExpense(@Body() payload: CreateExpenseDto): Promise<Expense> {
    return this.appService.addExpense(payload);
  }

  @Post('incomes')
  addIncome(@Body() payload: CreateIncomeDto): Promise<Income> {
    return this.appService.addIncome(payload);
  }

  @Get('summary')
  getSummary() {
    return this.appService.getSummary();
  }
}
