import { useEffect, useMemo, useState } from 'react';
import './App.css';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api';

function todayISO() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function createEmptyExpense() {
  return {
    date: todayISO(),
    product: '',
    description: '',
    quantity: 1,
    unitCost: 0,
    expenseType: '',
  };
}

function createEmptyIncome() {
  return {
    date: todayISO(),
    product: '',
    quantitySold: 1,
    unitPrice: 0,
    paymentMethod: '',
  };
}

function App() {
  const [expenses, setExpenses] = useState([]);
  const [incomes, setIncomes] = useState([]);
  const [summary, setSummary] = useState({
    totalExpenses: 0,
    totalIncomes: 0,
    profit: 0,
  });
  const [expenseForm, setExpenseForm] = useState(createEmptyExpense);
  const [incomeForm, setIncomeForm] = useState(createEmptyIncome);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const money = useMemo(
    () =>
      new Intl.NumberFormat('es-MX', {
        style: 'currency',
        currency: 'MXN',
      }),
    [],
  );

  async function loadData() {
    setLoading(true);
    setError('');
    try {
      const [expensesRes, incomesRes, summaryRes] = await Promise.all([
        fetch(`${API_URL}/expenses`),
        fetch(`${API_URL}/incomes`),
        fetch(`${API_URL}/summary`),
      ]);

      const [expensesData, incomesData, summaryData] = await Promise.all([
        expensesRes.json(),
        incomesRes.json(),
        summaryRes.json(),
      ]);

      setExpenses(expensesData);
      setIncomes(incomesData);
      setSummary(summaryData);
    } catch {
      setError('No fue posible conectar con la API. Verifica que Nest este corriendo en el puerto 3000.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function submitExpense(event) {
    event.preventDefault();
    const payload = {
      ...expenseForm,
      quantity: Number(expenseForm.quantity),
      unitCost: Number(expenseForm.unitCost),
    };

    await fetch(`${API_URL}/expenses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    setExpenseForm(createEmptyExpense());
    loadData();
  }

  async function submitIncome(event) {
    event.preventDefault();
    const payload = {
      ...incomeForm,
      quantitySold: Number(incomeForm.quantitySold),
      unitPrice: Number(incomeForm.unitPrice),
    };

    await fetch(`${API_URL}/incomes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    setIncomeForm(createEmptyIncome());
    loadData();
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header-inner">
          <div className="logo-slot" aria-label="Espacio para logo">
            {/* Sustituye por <img src={logo} alt="" /> cuando tengas el archivo */}
          </div>
          <div className="app-header-text">
            <span className="app-header-brand">Magic Candle</span>
            <span className="app-header-tagline">Inventario, gastos e ingresos</span>
          </div>
        </div>
      </header>

      <main className="container main-content">
      <h1>Control de Inventario: Gastos e Ingresos</h1>

      <section className="summary-grid">
        <article className="card">
          <h2>Total Gastos</h2>
          <p>{money.format(summary.totalExpenses ?? 0)}</p>
        </article>
        <article className="card">
          <h2>Total Ingresos</h2>
          <p>{money.format(summary.totalIncomes ?? 0)}</p>
        </article>
        <article className="card">
          <h2>Ganancia</h2>
          <p>{money.format(summary.profit ?? 0)}</p>
        </article>
      </section>

      {error ? <p className="error">{error}</p> : null}

      <section className="forms-grid">
        <form className="card form-card" onSubmit={submitExpense}>
          <h2>Agregar Gasto</h2>
          <input required type="date" value={expenseForm.date} onChange={(e) => setExpenseForm({ ...expenseForm, date: e.target.value })} />
          <input required placeholder="Producto" value={expenseForm.product} onChange={(e) => setExpenseForm({ ...expenseForm, product: e.target.value })} />
          <input required placeholder="Descripcion" value={expenseForm.description} onChange={(e) => setExpenseForm({ ...expenseForm, description: e.target.value })} />
          <input required min="1" type="number" placeholder="Cantidad" value={expenseForm.quantity} onChange={(e) => setExpenseForm({ ...expenseForm, quantity: e.target.value })} />
          <input required min="0" step="0.01" type="number" placeholder="Costo unitario" value={expenseForm.unitCost} onChange={(e) => setExpenseForm({ ...expenseForm, unitCost: e.target.value })} />
          <input required placeholder="Tipo de gasto" value={expenseForm.expenseType} onChange={(e) => setExpenseForm({ ...expenseForm, expenseType: e.target.value })} />
          <button type="submit">Guardar gasto</button>
        </form>

        <form className="card form-card" onSubmit={submitIncome}>
          <h2>Agregar Ingreso</h2>
          <input required type="date" value={incomeForm.date} onChange={(e) => setIncomeForm({ ...incomeForm, date: e.target.value })} />
          <input required placeholder="Producto" value={incomeForm.product} onChange={(e) => setIncomeForm({ ...incomeForm, product: e.target.value })} />
          <input required min="1" type="number" placeholder="Cantidad vendida" value={incomeForm.quantitySold} onChange={(e) => setIncomeForm({ ...incomeForm, quantitySold: e.target.value })} />
          <input required min="0" step="0.01" type="number" placeholder="Precio unitario" value={incomeForm.unitPrice} onChange={(e) => setIncomeForm({ ...incomeForm, unitPrice: e.target.value })} />
          <input required placeholder="Metodo de pago" value={incomeForm.paymentMethod} onChange={(e) => setIncomeForm({ ...incomeForm, paymentMethod: e.target.value })} />
          <button type="submit">Guardar ingreso</button>
        </form>
      </section>

      <section className="tables-grid">
        <article className="card">
          <h2>Historial de Gastos</h2>
          {loading ? <p>Cargando...</p> : (
            <table>
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Producto</th>
                  <th>Descripcion</th>
                  <th>Cantidad</th>
                  <th>Costo unitario</th>
                  <th>Total</th>
                  <th>Tipo</th>
                </tr>
              </thead>
              <tbody>
                {expenses.map((item) => (
                  <tr key={item.id}>
                    <td>{item.date}</td>
                    <td>{item.product}</td>
                    <td>{item.description}</td>
                    <td>{item.quantity}</td>
                    <td>{money.format(item.unitCost)}</td>
                    <td>{money.format(item.totalCost)}</td>
                    <td>{item.expenseType}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </article>

        <article className="card">
          <h2>Historial de Ingresos</h2>
          {loading ? <p>Cargando...</p> : (
            <table>
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Producto</th>
                  <th>Cantidad vendida</th>
                  <th>Precio unitario</th>
                  <th>Total venta</th>
                  <th>Metodo de pago</th>
                </tr>
              </thead>
              <tbody>
                {incomes.map((item) => (
                  <tr key={item.id}>
                    <td>{item.date}</td>
                    <td>{item.product}</td>
                    <td>{item.quantitySold}</td>
                    <td>{money.format(item.unitPrice)}</td>
                    <td>{money.format(item.totalSale)}</td>
                    <td>{item.paymentMethod}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </article>
      </section>
      </main>

      <footer className="app-footer">
        <div className="app-footer-inner">
          <p className="app-footer-copy">
            © {new Date().getFullYear()} Magic Candle. By Kevin Agudelo .
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
