import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppModule } from './app.module';

describe('AppController', () => {
  let appController: AppController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  describe('summary', () => {
    it('should start with zero values', async () => {
      await expect(appController.getSummary()).resolves.toEqual({
        totalExpenses: 0,
        totalIncomes: 0,
        profit: 0,
      });
    });
  });
});
