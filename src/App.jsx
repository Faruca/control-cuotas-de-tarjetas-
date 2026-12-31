import { useState, useEffect, useRef } from 'react'
import Consumo from './Consumo'
import { cargarConsumos, crearId, hoy } from './consumos'
import './App.css'

function formularioVacio() {
  return { producto: '', tarjeta: '', fecha: hoy(), total: '', cuotas: '' }
}

const SIN_FILTROS = { desde: '', hasta: '', tarjeta: '' }

function App() {
  const [consumos, setConsumos] = useState(cargarConsumos)
  const [form, setForm] = useState(formularioVacio)
  const [editandoId, setEditandoId] = useState(null)
  const [filtros, setFiltros] = useState(SIN_FILTROS)
  const formRef = useRef(null)

  useEffect(() => {
    localStorage.setItem('consumos', JSON.stringify(consumos))
  }, [consumos])

  function cambiarCampo(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  function cambiarFiltro(e) {
    setFiltros({ ...filtros, [e.target.name]: e.target.value })
  }

  function cerrarFormulario() {
    setForm(formularioVacio())
    setEditandoId(null)
  }

  function guardar(e) {
    e.preventDefault()
    const producto = form.producto.trim()
    const tarjetaEscrita = form.tarjeta.trim()
    if (!producto || !tarjetaEscrita) return

    // "visa" y "Visa" son la misma tarjeta: se usa el nombre ya guardado
    const tarjeta = consumos.find(c =>
      c.id !== editandoId && c.tarjeta.toLowerCase() === tarjetaEscrita.toLowerCase()
    )?.tarjeta ?? tarjetaEscrita

    const datos = {
      producto,
      tarjeta,
      fecha: form.fecha,
      total: Number(form.total),
      cuotas: Number(form.cuotas),
    }

    if (editandoId) {
      setConsumos(consumos.map(c => c.id === editandoId
        // si ahora hay menos cuotas, se descartan las pagadas que ya no existen
        ? { ...c, ...datos, pagadas: c.pagadas.filter(n => n <= datos.cuotas) }
        : c
      ))
    } else {
      setConsumos([...consumos, { id: crearId(), ...datos, pagadas: [] }])
      setFiltros(SIN_FILTROS) // para que el consumo nuevo siempre se vea
    }
    cerrarFormulario()
  }

  function editar({ id, producto, tarjeta, fecha, total, cuotas }) {
    setForm({ producto, tarjeta, fecha, total, cuotas })
    setEditandoId(id)
    formRef.current.scrollIntoView({ behavior: 'smooth' })
  }

  function borrar(consumo) {
    if (!window.confirm(`¿Borrar "${consumo.producto}"?`)) return
    setConsumos(consumos.filter(c => c.id !== consumo.id))
    if (consumo.id === editandoId) cerrarFormulario()
  }

  function alternarCuota(id, numero) {
    setConsumos(consumos.map(c => {
      if (c.id !== id) return c
      const pagadas = c.pagadas.includes(numero)
        ? c.pagadas.filter(n => n !== numero)
        : [...c.pagadas, numero]
      return { ...c, pagadas }
    }))
  }

  const tarjetas = [...new Set(consumos.map(c => c.tarjeta))].filter(Boolean).sort()
  // Si se borró el último consumo de la tarjeta elegida, se muestran todas
  const tarjetaFiltrada = tarjetas.includes(filtros.tarjeta) ? filtros.tarjeta : ''
  const hayFiltros = Boolean(filtros.desde || filtros.hasta || tarjetaFiltrada)

  // Las fechas AAAA-MM-DD se pueden comparar directamente como texto
  const visibles = consumos
    .filter(c =>
      (!tarjetaFiltrada || c.tarjeta === tarjetaFiltrada) &&
      (!filtros.desde || c.fecha >= filtros.desde) &&
      (!filtros.hasta || (c.fecha && c.fecha <= filtros.hasta))
    )
    .sort((a, b) => b.fecha.localeCompare(a.fecha))

  return (
    <main>
      <h1>Control de Tarjetas</h1>

      <form ref={formRef} className="panel" onSubmit={guardar}>
        <h2>{editandoId ? 'Editar consumo' : 'Nuevo consumo'}</h2>
        <label>
          Descripción
          <input name="producto" placeholder="¿Qué compraste?" required value={form.producto} onChange={cambiarCampo} />
        </label>
        <div className="fila">
          <label>
            Tarjeta
            <input name="tarjeta" placeholder="Ej: Visa" list="tarjetas" required value={form.tarjeta} onChange={cambiarCampo} />
          </label>
          <label>
            Fecha
            <input name="fecha" type="date" required value={form.fecha} onChange={cambiarCampo} />
          </label>
        </div>
        <datalist id="tarjetas">
          {tarjetas.map(t => <option key={t} value={t} />)}
        </datalist>
        <div className="fila">
          <label>
            Precio total
            <input name="total" type="number" min="0.01" step="0.01" required value={form.total} onChange={cambiarCampo} />
          </label>
          <label>
            Cuotas
            <input name="cuotas" type="number" min="1" max="120" step="1" required value={form.cuotas} onChange={cambiarCampo} />
          </label>
        </div>
        <button className="principal">{editandoId ? 'Guardar cambios' : 'Agregar consumo'}</button>
        {editandoId && (
          <button type="button" className="secundario" onClick={cerrarFormulario}>Cancelar</button>
        )}
      </form>

      <section className="panel">
        <h2>Filtros</h2>
        <div className="fila">
          <label>
            Desde
            <input name="desde" type="date" value={filtros.desde} onChange={cambiarFiltro} />
          </label>
          <label>
            Hasta
            <input name="hasta" type="date" value={filtros.hasta} onChange={cambiarFiltro} />
          </label>
        </div>
        <label>
          Filtrar por tarjeta
          <select name="tarjeta" value={tarjetaFiltrada} onChange={cambiarFiltro}>
            <option value="">Todas</option>
            {tarjetas.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </label>
        {hayFiltros && (
          <button type="button" className="secundario" onClick={() => setFiltros(SIN_FILTROS)}>Limpiar filtros</button>
        )}
      </section>

      {visibles.length === 0 && (
        <p className="vacio">
          {hayFiltros ? 'No hay consumos con esos filtros.' : 'Todavía no cargaste ningún consumo.'}
        </p>
      )}
      <ul>
        {visibles.map(c => (
          <Consumo
            key={c.id}
            consumo={c}
            onCuota={numero => alternarCuota(c.id, numero)}
            onEditar={() => editar(c)}
            onBorrar={() => borrar(c)}
          />
        ))}
      </ul>
    </main>
  )
}

export default App
