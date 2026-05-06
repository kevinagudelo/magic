import { useEffect, useMemo, useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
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
    quantity: '',
    unitCost: '',
    expenseType: '',
  };
}

function createEmptyIncome() {
  return {
    date: todayISO(),
    product: '',
    quantitySold: '',
    unitPrice: '',
    paymentMethod: '',
  };
}

function validateExpenseForm(form) {
  if (!form.date?.trim()) return 'Indica la fecha.';
  if (!form.product?.trim()) return 'Indica el producto.';
  if (!form.description?.trim()) return 'Indica la descripcion.';
  if (!form.expenseType?.trim()) return 'Indica el tipo de gasto.';
  const quantity = Number(form.quantity);
  const unitCost = Number(form.unitCost);
  if (form.quantity === '' || form.quantity === null || form.quantity === undefined) {
    return 'Indica la cantidad.';
  }
  if (form.unitCost === '' || form.unitCost === null || form.unitCost === undefined) {
    return 'Indica el costo unitario.';
  }
  if (!Number.isFinite(quantity) || quantity <= 0) return 'La cantidad debe ser mayor que cero.';
  if (!Number.isFinite(unitCost) || unitCost <= 0) return 'El costo unitario debe ser mayor que cero.';
  return null;
}

function validateIncomeForm(form) {
  if (!form.date?.trim()) return 'Indica la fecha.';
  if (!form.product?.trim()) return 'Indica el producto.';
  if (!form.paymentMethod?.trim()) return 'Indica el metodo de pago.';
  const qty = Number(form.quantitySold);
  const price = Number(form.unitPrice);
  if (form.quantitySold === '' || form.quantitySold === null || form.quantitySold === undefined) {
    return 'Indica la cantidad vendida.';
  }
  if (form.unitPrice === '' || form.unitPrice === null || form.unitPrice === undefined) {
    return 'Indica el precio unitario.';
  }
  if (!Number.isFinite(qty) || qty <= 0) return 'La cantidad vendida debe ser mayor que cero.';
  if (!Number.isFinite(price) || price <= 0) return 'El precio unitario debe ser mayor que cero.';
  return null;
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
  const [expenseEditingId, setExpenseEditingId] = useState(null);
  const [incomeEditingId, setIncomeEditingId] = useState(null);
  const [expenseFeedback, setExpenseFeedback] = useState('');
  const [incomeFeedback, setIncomeFeedback] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const money = useMemo(
    () =>
      new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'COP',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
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

  function cancelExpenseEdit() {
    setExpenseEditingId(null);
    setExpenseForm(createEmptyExpense());
    setExpenseFeedback('');
  }

  function startEditExpense(item) {
    setExpenseEditingId(item.id);
    setExpenseForm({
      date: item.date,
      product: item.product,
      description: item.description,
      quantity: item.quantity,
      unitCost: item.unitCost,
      expenseType: item.expenseType,
    });
    setExpenseFeedback('');
  }

  async function submitExpense(event) {
    event.preventDefault();
    const validationError = validateExpenseForm(expenseForm);
    if (validationError) {
      setExpenseFeedback(validationError);
      return;
    }
    setExpenseFeedback('');
    const payload = {
      date: expenseForm.date.trim(),
      product: expenseForm.product.trim(),
      description: expenseForm.description.trim(),
      expenseType: expenseForm.expenseType.trim(),
      quantity: Number(expenseForm.quantity),
      unitCost: Number(expenseForm.unitCost),
    };

    const url =
      expenseEditingId != null
        ? `${API_URL}/expenses/${expenseEditingId}`
        : `${API_URL}/expenses`;
    const method = expenseEditingId != null ? 'PATCH' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      setExpenseFeedback('No se pudo guardar el gasto. Intenta de nuevo.');
      return;
    }

    cancelExpenseEdit();
    loadData();
  }

  async function removeExpense(item) {
    if (!window.confirm(`Eliminar gasto de "${item.product}" (${item.date})?`)) return;
    const res = await fetch(`${API_URL}/expenses/${item.id}`, { method: 'DELETE' });
    if (!res.ok) {
      setError('No se pudo eliminar el gasto.');
      return;
    }
    if (expenseEditingId === item.id) {
      cancelExpenseEdit();
    }
    loadData();
  }

  function cancelIncomeEdit() {
    setIncomeEditingId(null);
    setIncomeForm(createEmptyIncome());
    setIncomeFeedback('');
  }

  function startEditIncome(item) {
    setIncomeEditingId(item.id);
    setIncomeForm({
      date: item.date,
      product: item.product,
      quantitySold: item.quantitySold,
      unitPrice: item.unitPrice,
      paymentMethod: item.paymentMethod,
    });
    setIncomeFeedback('');
  }

  async function submitIncome(event) {
    event.preventDefault();
    const validationError = validateIncomeForm(incomeForm);
    if (validationError) {
      setIncomeFeedback(validationError);
      return;
    }
    setIncomeFeedback('');
    const payload = {
      date: incomeForm.date.trim(),
      product: incomeForm.product.trim(),
      paymentMethod: incomeForm.paymentMethod.trim(),
      quantitySold: Number(incomeForm.quantitySold),
      unitPrice: Number(incomeForm.unitPrice),
    };

    const url =
      incomeEditingId != null
        ? `${API_URL}/incomes/${incomeEditingId}`
        : `${API_URL}/incomes`;
    const method = incomeEditingId != null ? 'PATCH' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      setIncomeFeedback('No se pudo guardar el ingreso. Intenta de nuevo.');
      return;
    }

    cancelIncomeEdit();
    loadData();
  }

  async function removeIncome(item) {
    if (!window.confirm(`Eliminar ingreso de "${item.product}" (${item.date})?`)) return;
    const res = await fetch(`${API_URL}/incomes/${item.id}`, { method: 'DELETE' });
    if (!res.ok) {
      setError('No se pudo eliminar el ingreso.');
      return;
    }
    if (incomeEditingId === item.id) {
      cancelIncomeEdit();
    }
    loadData();
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header-inner">
          <div className="header-logo-wrap">
            <img src="/logo.jpeg" alt="Magic Candle" className="app-header-logo" />
          </div>
          <div className="app-header-text">
            <span className="app-header-brand">Magic Candle</span>
            <span className="app-header-tagline">Inventario, gastos e ingresos</span>
          </div>
        </div>
      </header>

      <main className="container main-content">
      <h1>Control de Inventario: Gastos e Ingresos</h1>
      <p className="form-hint currency-note">
        Montos mostrados en pesos colombianos (COP).
      </p>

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
          <h2>{expenseEditingId != null ? 'Editar gasto' : 'Agregar gasto'}</h2>
          <p className="form-hint">
            Todos los campos son obligatorios. Cantidad y costo unitario empiezan vacíos y deben ser mayores que cero.
          </p>
          <input type="date" value={expenseForm.date} onChange={(e) => setExpenseForm({ ...expenseForm, date: e.target.value })} />
          <input placeholder="Producto" value={expenseForm.product} onChange={(e) => setExpenseForm({ ...expenseForm, product: e.target.value })} />
          <input placeholder="Descripcion" value={expenseForm.description} onChange={(e) => setExpenseForm({ ...expenseForm, description: e.target.value })} />
          <input min="0" step="any" type="number" placeholder="Cantidad" value={expenseForm.quantity} onChange={(e) => setExpenseForm({ ...expenseForm, quantity: e.target.value === '' ? '' : Number(e.target.value) })} />
          <input min="0" step="0.01" type="number" placeholder="Costo unitario" value={expenseForm.unitCost} onChange={(e) => setExpenseForm({ ...expenseForm, unitCost: e.target.value === '' ? '' : Number(e.target.value) })} />
          <input placeholder="Tipo de gasto" value={expenseForm.expenseType} onChange={(e) => setExpenseForm({ ...expenseForm, expenseType: e.target.value })} />
          {expenseFeedback ? <p className="error">{expenseFeedback}</p> : null}
          <div className="form-actions">
            <button type="submit">{expenseEditingId != null ? 'Actualizar gasto' : 'Guardar gasto'}</button>
            {expenseEditingId != null ? (
              <button type="button" className="btn-secondary" onClick={cancelExpenseEdit}>
                Cancelar edicion
              </button>
            ) : null}
          </div>
        </form>

        <form className="card form-card" onSubmit={submitIncome}>
          <h2>{incomeEditingId != null ? 'Editar ingreso' : 'Agregar ingreso'}</h2>
          <p className="form-hint">
            Todos los campos obligatorios. Cantidad vendida y precio unitario empiezan vacíos y deben ser mayores que cero.
          </p>
          <input type="date" value={incomeForm.date} onChange={(e) => setIncomeForm({ ...incomeForm, date: e.target.value })} />
          <input placeholder="Producto" value={incomeForm.product} onChange={(e) => setIncomeForm({ ...incomeForm, product: e.target.value })} />
          <input min="0" step="any" type="number" placeholder="Cantidad vendida" value={incomeForm.quantitySold} onChange={(e) => setIncomeForm({ ...incomeForm, quantitySold: e.target.value === '' ? '' : Number(e.target.value) })} />
          <input min="0" step="0.01" type="number" placeholder="Precio unitario" value={incomeForm.unitPrice} onChange={(e) => setIncomeForm({ ...incomeForm, unitPrice: e.target.value === '' ? '' : Number(e.target.value) })} />
          <input placeholder="Metodo de pago" value={incomeForm.paymentMethod} onChange={(e) => setIncomeForm({ ...incomeForm, paymentMethod: e.target.value })} />
          {incomeFeedback ? <p className="error">{incomeFeedback}</p> : null}
          <div className="form-actions">
            <button type="submit">{incomeEditingId != null ? 'Actualizar ingreso' : 'Guardar ingreso'}</button>
            {incomeEditingId != null ? (
              <button type="button" className="btn-secondary" onClick={cancelIncomeEdit}>
                Cancelar edicion
              </button>
            ) : null}
          </div>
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
                  <th>Acciones</th>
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
                    <td className="table-actions-cell">
                      <div className="table-actions">
                        <button
                          type="button"
                          className="btn-icon btn-secondary"
                          aria-label={`Editar gasto: ${item.product}`}
                          title="Editar"
                          onClick={() => startEditExpense(item)}
                        >
                          <Pencil size={14} strokeWidth={2} aria-hidden />
                        </button>
                        <button
                          type="button"
                          className="btn-icon btn-danger"
                          aria-label={`Eliminar gasto: ${item.product}`}
                          title="Eliminar"
                          onClick={() => removeExpense(item)}
                        >
                          <Trash2 size={14} aria-hidden />
                        </button>
                      </div>
                    </td>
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
                  <th>Acciones</th>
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
                    <td className="table-actions-cell">
                      <div className="table-actions">
                        <button
                          type="button"
                          className="btn-icon btn-secondary"
                          aria-label={`Editar ingreso: ${item.product}`}
                          title="Editar"
                          onClick={() => startEditIncome(item)}
                        >
                          <Pencil size={14} strokeWidth={2} aria-hidden />
                        </button>
                        <button
                          type="button"
                          className="btn-icon btn-danger"
                          aria-label={`Eliminar ingreso: ${item.product}`}
                          title="Eliminar"
                          onClick={() => removeIncome(item)}
                        >
                          <Trash2 size={14} aria-hidden />
                        </button>
                      </div>
                    </td>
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
            © {new Date().getFullYear()} Magic Candle. ING K.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
