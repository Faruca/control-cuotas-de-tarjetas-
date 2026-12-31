import { formatoFecha, formatoPlata, montosDeCuotas } from './consumos'

function Consumo({ consumo, onCuota, onEditar, onBorrar }) {
  const montos = montosDeCuotas(consumo)
  const faltan = consumo.cuotas - consumo.pagadas.length
  const debe = montos.reduce(
    (suma, monto, i) => consumo.pagadas.includes(i + 1) ? suma : suma + monto, 0
  )

  return (
    <li className={faltan === 0 ? 'consumo terminado' : 'consumo'}>
      <div className="encabezado">
        <h2>{consumo.producto}</h2>
        <strong>{formatoPlata(consumo.total)}</strong>
      </div>
      <p className="detalle">{consumo.tarjeta} · {formatoFecha(consumo.fecha)}</p>

      {faltan === 0
        ? <p className="listo">✓ Listo</p>
        : <p>
            {faltan === 1 ? 'Falta' : 'Faltan'} <strong>{faltan}</strong> de {consumo.cuotas} {consumo.cuotas === 1 ? 'cuota' : 'cuotas'}
            {' '}({formatoPlata(debe)})
          </p>}

      <div className="cuotas">
        {montos.map((monto, i) => {
          const numero = i + 1
          const pagada = consumo.pagadas.includes(numero)
          return (
            <label key={numero} className={pagada ? 'cuota pagada' : 'cuota'}>
              <input type="checkbox" checked={pagada} onChange={() => onCuota(numero)} />
              <span>Cuota {numero}: {formatoPlata(monto)}</span>
            </label>
          )
        })}
      </div>

      <div className="acciones">
        <button type="button" className="secundario" onClick={onEditar}>Editar</button>
        <button type="button" className="peligro" onClick={onBorrar}>Borrar</button>
      </div>
    </li>
  )
}

export default Consumo
