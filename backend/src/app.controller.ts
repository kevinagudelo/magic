import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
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

  @Patch('expenses/:id')
  updateExpense(
    @Param('id', ParseIntPipe) id: number,
    @Body() payload: CreateExpenseDto,
  ): Promise<Expense> {
    return this.appService.updateExpense(id, payload);
  }

  @Delete('expenses/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteExpense(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.appService.deleteExpense(id);
  }

  @Post('incomes')
  addIncome(@Body() payload: CreateIncomeDto): Promise<Income> {
    return this.appService.addIncome(payload);
  }

  @Patch('incomes/:id')
  updateIncome(
    @Param('id', ParseIntPipe) id: number,
    @Body() payload: CreateIncomeDto,
  ): Promise<Income> {
    return this.appService.updateIncome(id, payload);
  }

  @Delete('incomes/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  deleteIncome(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.appService.deleteIncome(id);
  }

  @Get('summary')
  getSummary() {
    return this.appService.getSummary();
  }
}
