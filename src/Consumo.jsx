import { deudaDe, formatoFecha, formatoPlata, montosDeCuotas } from './consumos'

function Consumo({ consumo, onCuota, onEditar, onBorrar }) {
  const { producto, tarjeta, fecha, total, cuotas, pagadas } = consumo
  const faltan = cuotas - pagadas.length

  return (
    <li className="consumo">
      <div className="encabezado">
        <h2>{producto}</h2>
        <strong>{formatoPlata(total)}</strong>
      </div>
      <p className="detalle">{tarjeta} · {formatoFecha(fecha)}</p>

      <div className="progreso" aria-hidden="true">
        <div style={{ width: `${pagadas.length / cuotas * 100}%` }} />
      </div>

      {faltan === 0
        ? <p className="listo">✓ Listo</p>
        : <p>
            {faltan === 1 ? 'Falta' : 'Faltan'} <strong>{faltan}</strong> de {cuotas} {cuotas === 1 ? 'cuota' : 'cuotas'}
            {' '}({formatoPlata(deudaDe(consumo))})
          </p>}

      <div className="cuotas">
        {montosDeCuotas(consumo).map((monto, i) => {
          const numero = i + 1
          const pagada = pagadas.includes(numero)
          return (
            <label key={numero} className={pagada ? 'cuota pagada' : 'cuota'}>
              <input type="checkbox" checked={pagada} onChange={() => onCuota(numero)} />
              <span>Cuota {numero}</span>
              <span>{formatoPlata(monto)}</span>
            </label>
          )
        })}
      </div>

      <div className="acciones">
        <button type="button" onClick={onEditar}>Editar</button>
        <button type="button" className="peligro" onClick={onBorrar}>Borrar</button>
      </div>
    </li>
  )
}

export default Consumo
