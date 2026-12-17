import { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [transacciones, setTransacciones] = useState([]);
  const [descripcion, setDescripcion] = useState('');
  const [monto, setMonto] = useState('');
  const [tipo, setTipo] = useState('GASTO');
  const [categoria, setCategoria] = useState('Comida');

const API_URL = 'http://127.0.0.1' + ':8085/api/transacciones';

  // 1. Cargar transacciones desde Java al abrir la página
  useEffect(() => {
    obtenerTransacciones();
  }, []);

  const obtenerTransacciones = async () => {
    try {
      const respuesta = await fetch(API_URL);
      const datos = await respuesta.json();
      setTransacciones(datos);
    } catch (error) {
      console.error('Error al conectar con el backend:', error);
    }
  };

  // 2. Enviar nueva transacción a Java (POST)
  const agregarTransaccion = async (e) => {
    e.preventDefault();
    if (!descripcion || !monto) return;

    const nueva = {
      descripcion,
      monto: parseFloat(monto),
      tipo,
      categoria
    };

    try {
      const respuesta = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nueva)
      });

      if (respuesta.ok) {
        setDescripcion('');
        setMonto('');
        obtenerTransacciones(); // Recarga la lista
      }
    } catch (error) {
      console.error('Error al guardar:', error);
    }
  };

  // 3. Eliminar transacción en Java (DELETE)
  const eliminarTransaccion = async (id) => {
    try {
      await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      obtenerTransacciones();
    } catch (error) {
      console.error('Error al eliminar:', error);
    }
  };

  // Cálculos automáticos para las tarjetas superiores
  const totalIngresos = transacciones
    .filter((t) => t.tipo === 'INGRESO')
    .reduce((acc, t) => acc + t.monto, 0);

  const totalGastos = transacciones
    .filter((t) => t.tipo === 'GASTO')
    .reduce((acc, t) => acc + t.monto, 0);

  const saldo = totalIngresos - totalGastos;

  return (
    <div className="contenedor">
      <h1>💰 Gestor de Finanzas Personales</h1>

      {/* Tarjetas de Resumen */}
      <div className="resumen">
        <div className="tarjeta saldo">
          <h3>Saldo Disponible</h3>
          <p>${saldo.toFixed(2)}</p>
        </div>
        <div className="tarjeta ingreso">
          <h3>Ingresos</h3>
          <p>+${totalIngresos.toFixed(2)}</p>
        </div>
        <div className="tarjeta gasto">
          <h3>Gastos</h3>
          <p>-${totalGastos.toFixed(2)}</p>
        </div>
      </div>

      {/* Formulario */}
      <form onSubmit={agregarTransaccion} className="formulario">
        <input
          type="text"
          placeholder="Descripción (ej. Tacos, Quincena)"
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
          required
        />
        <input
          type="number"
          step="0.01"
          placeholder="Monto ($)"
          value={monto}
          onChange={(e) => setMonto(e.target.value)}
          required
        />
        <select value={tipo} onChange={(e) => setTipo(e.target.value)}>
          <option value="GASTO">Gasto (-)</option>
          <option value="INGRESO">Ingreso (+)</option>
        </select>
        <select value={categoria} onChange={(e) => setCategoria(e.target.value)}>
          <option value="Comida">Comida</option>
          <option value="Transporte">Transporte</option>
          <option value="Servicios">Servicios</option>
          <option value="Entretenimiento">Entretenimiento</option>
          <option value="Trabajo">Trabajo / Sueldo</option>
        </select>
        <button type="submit">Agregar</button>
      </form>

      {/* Historial de Movimientos */}
      <div className="historial">
        <h2>Historial de Movimientos</h2>
        {transacciones.length === 0 ? (
          <p className="vacio">Aún no hay movimientos registrados.</p>
        ) : (
          <ul>
            {transacciones.map((t) => (
              <li key={t.id} className={t.tipo === 'INGRESO' ? 'item-ingreso' : 'item-gasto'}>
                <div>
                  <strong>{t.descripcion}</strong>
                  <span className="etiqueta">{t.categoria} • {t.fecha}</span>
                </div>
                <div className="acciones">
                  <span className="monto">
                    {t.tipo === 'INGRESO' ? '+' : '-'}${t.monto.toFixed(2)}
                  </span>
                  <button onClick={() => eliminarTransaccion(t.id)} className="btn-borrar">✕</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default App;
