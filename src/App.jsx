import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [producto, setProducto] = useState('')
  const [tarjeta, setTarjeta] = useState('')
  const [total, setTotal] = useState('')
  const [cuotas, setCuotas] = useState('')
  const [consumos, setConsumos] = useState(() => {
    const guardados = localStorage.getItem('consumos')
    return guardados ? JSON.parse(guardados) : []
  })

  useEffect(() => {
    localStorage.setItem('consumos', JSON.stringify(consumos))
  }, [consumos])

  function guardar(e) {
    e.preventDefault()
    const nuevo = { producto, tarjeta, total, cuotas }
    setConsumos([...consumos, nuevo])
    setProducto('')
    setTarjeta('')
    setTotal('')
    setCuotas('')
  }

  function borrar(indice) {
    setConsumos(consumos.filter((c, i) => i !== indice))
  }

  return (
    <div>
      <h1>Control de Tarjetas</h1>

      <form onSubmit={guardar}>
        <input placeholder="Producto" value={producto} onChange={e => setProducto(e.target.value)} />
        <input placeholder="Tarjeta" value={tarjeta} onChange={e => setTarjeta(e.target.value)} />
        <input type="number" placeholder="Total" value={total} onChange={e => setTotal(e.target.value)} />
        <input type="number" placeholder="Cuotas" value={cuotas} onChange={e => setCuotas(e.target.value)} />
        <button>Guardar</button>
      </form>

      <ul>
        {consumos.map((c, i) => (
          <li key={i}>{c.producto} - {c.tarjeta} - ${c.total} en {c.cuotas} cuotas de ${(c.total / c.cuotas).toFixed(2)} <button onClick={() => borrar(i)}>Borrar</button></li>
        ))}
      </ul>
    </div>
  )
}

export default App