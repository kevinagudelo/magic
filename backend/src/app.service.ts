import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ExpenseEntity } from './entities/expense.entity';
import { IncomeEntity } from './entities/income.entity';

export interface Expense {
  id: number;
  date: string;
  product: string;
  description: string;
  quantity: number;
  unitCost: number;
  totalCost: number;
  expenseType: string;
}

export interface Income {
  id: number;
  date: string;
  product: string;
  quantitySold: number;
  unitPrice: number;
  totalSale: number;
  paymentMethod: string;
}

type CreateExpenseDto = Omit<Expense, 'id' | 'totalCost'> & { totalCost?: number };
type CreateIncomeDto = Omit<Income, 'id' | 'totalSale'> & { totalSale?: number };

@Injectable()
export class AppService {
  constructor(
    @InjectRepository(ExpenseEntity)
    private readonly expenseRepo: Repository<ExpenseEntity>,
    @InjectRepository(IncomeEntity)
    private readonly incomeRepo: Repository<IncomeEntity>,
  ) {}

  async getExpenses(): Promise<Expense[]> {
    const rows = await this.expenseRepo.find({ order: { id: 'DESC' } });
    return rows.map((e) => this.mapExpense(e));
  }

  async getIncomes(): Promise<Income[]> {
    const rows = await this.incomeRepo.find({ order: { id: 'DESC' } });
    return rows.map((i) => this.mapIncome(i));
  }

  private mapIncome(saved: IncomeEntity): Income {
    return {
      id: saved.id,
      date: saved.date,
      product: saved.product,
      quantitySold: saved.quantitySold,
      unitPrice: saved.unitPrice,
      totalSale: saved.totalSale,
      paymentMethod: saved.paymentMethod,
    };
  }

  private mapExpense(saved: ExpenseEntity): Expense {
    return {
      id: saved.id,
      date: saved.date,
      product: saved.product,
      description: saved.description,
      quantity: saved.quantity,
      unitCost: saved.unitCost,
      totalCost: saved.totalCost,
      expenseType: saved.expenseType,
    };
  }

  async addExpense(payload: CreateExpenseDto): Promise<Expense> {
    const totalCost = payload.totalCost ?? payload.quantity * payload.unitCost;
    const entity = this.expenseRepo.create({
      ...payload,
      totalCost,
    });
    const saved = await this.expenseRepo.save(entity);
    return this.mapExpense(saved);
  }

  async updateExpense(id: number, payload: CreateExpenseDto): Promise<Expense> {
    const entity = await this.expenseRepo.findOne({ where: { id } });
    if (!entity) {
      throw new NotFoundException(`Gasto ${id} no encontrado`);
    }
    const totalCost = payload.totalCost ?? payload.quantity * payload.unitCost;
    entity.date = payload.date;
    entity.product = payload.product;
    entity.description = payload.description;
    entity.quantity = payload.quantity;
    entity.unitCost = payload.unitCost;
    entity.totalCost = totalCost;
    entity.expenseType = payload.expenseType;
    const saved = await this.expenseRepo.save(entity);
    return this.mapExpense(saved);
  }

  async deleteExpense(id: number): Promise<void> {
    const res = await this.expenseRepo.delete(id);
    if (!res.affected) {
      throw new NotFoundException(`Gasto ${id} no encontrado`);
    }
  }

  async addIncome(payload: CreateIncomeDto): Promise<Income> {
    const totalSale = payload.totalSale ?? payload.quantitySold * payload.unitPrice;
    const entity = this.incomeRepo.create({
      ...payload,
      totalSale,
    });
    const saved = await this.incomeRepo.save(entity);
    return this.mapIncome(saved);
  }

  async updateIncome(id: number, payload: CreateIncomeDto): Promise<Income> {
    const entity = await this.incomeRepo.findOne({ where: { id } });
    if (!entity) {
      throw new NotFoundException(`Ingreso ${id} no encontrado`);
    }
    const totalSale = payload.totalSale ?? payload.quantitySold * payload.unitPrice;
    entity.date = payload.date;
    entity.product = payload.product;
    entity.quantitySold = payload.quantitySold;
    entity.unitPrice = payload.unitPrice;
    entity.totalSale = totalSale;
    entity.paymentMethod = payload.paymentMethod;
    const saved = await this.incomeRepo.save(entity);
    return this.mapIncome(saved);
  }

  async deleteIncome(id: number): Promise<void> {
    const res = await this.incomeRepo.delete(id);
    if (!res.affected) {
      throw new NotFoundException(`Ingreso ${id} no encontrado`);
    }
  }

  async getSummary() {
    const expRow = await this.expenseRepo
      .createQueryBuilder('e')
      .select('COALESCE(SUM(e.totalCost), 0)', 'total')
      .getRawOne<{ total: string | number }>();
    const incRow = await this.incomeRepo
      .createQueryBuilder('i')
      .select('COALESCE(SUM(i.totalSale), 0)', 'total')
      .getRawOne<{ total: string | number }>();

    const totalExpenses = Number(expRow?.total ?? 0);
    const totalIncomes = Number(incRow?.total ?? 0);

    return {
      totalExpenses,
      totalIncomes,
      profit: totalIncomes - totalExpenses,
    };
  }
}
