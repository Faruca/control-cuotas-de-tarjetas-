// Funciones para leer los consumos guardados y hacer cálculos con ellos.

export function crearId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

// Fecha de hoy (hora local) en formato AAAA-MM-DD, el que usa <input type="date">
export function hoy() {
  const f = new Date()
  const mes = String(f.getMonth() + 1).padStart(2, '0')
  const dia = String(f.getDate()).padStart(2, '0')
  return `${f.getFullYear()}-${mes}-${dia}`
}

// Los consumos guardados con versiones anteriores no tenían id, fecha ni cuotas
// pagadas: acá se completan para no perderlos.
export function cargarConsumos() {
  const guardados = JSON.parse(localStorage.getItem('consumos') || '[]')
  return guardados.map(c => ({
    id: c.id ?? crearId(),
    producto: c.producto,
    tarjeta: c.tarjeta.trim(),
    fecha: c.fecha ?? '',
    total: Number(c.total) || 0,
    cuotas: Math.max(1, Math.floor(Number(c.cuotas)) || 1),
    pagadas: c.pagadas ?? [], // números de las cuotas pagadas, ej: [1, 2]
  }))
}

// Monto de cada cuota. Se calcula en centavos y la última cuota absorbe el
// redondeo, así la suma siempre da el total exacto.
export function montosDeCuotas({ total, cuotas }) {
  const centavos = Math.round(total * 100)
  const base = Math.floor(centavos / cuotas)
  return Array.from({ length: cuotas }, (_, i) =>
    (i === cuotas - 1 ? centavos - base * (cuotas - 1) : base) / 100
  )
}

// Lo que falta pagar de un consumo
export function deudaDe(consumo) {
  return montosDeCuotas(consumo).reduce(
    (suma, monto, i) => consumo.pagadas.includes(i + 1) ? suma : suma + monto, 0
  )
}

export function formatoPlata(monto) {
  return '$' + monto.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    useGrouping: 'always',
  })
}

export function formatoFecha(fecha) {
  return fecha ? fecha.split('-').reverse().join('/') : 'Sin fecha'
}
