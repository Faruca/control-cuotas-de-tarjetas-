// Guarda la aplicación en el teléfono para que abra sin conexión.
// Los consumos no pasan por acá: están en localStorage.
const CACHE = 'control-tarjetas-v1'

self.addEventListener('install', evento => {
  evento.waitUntil(guardarAplicacion())
  self.skipWaiting()
})

self.addEventListener('activate', evento => evento.waitUntil(self.clients.claim()))

async function guardarAplicacion() {
  const cache = await caches.open(CACHE)
  const pagina = await fetch('./', { cache: 'no-cache' })
  const html = await pagina.clone().text()
  await cache.put('./', pagina)
  // El nombre de los archivos cambia en cada versión: se leen de la página
  const archivos = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(m => m[1])
  await cache.addAll(archivos)
}

self.addEventListener('fetch', evento => {
  const { request } = evento
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return
  evento.respondWith(responder(request))
})

async function responder(request) {
  const cache = await caches.open(CACHE)
  const clave = request.mode === 'navigate' ? './' : request
  const guardado = await cache.match(clave, { ignoreVary: true })
  // Los archivos de assets/ nunca cambian de contenido: se usa el guardado
  if (guardado && request.url.includes('/assets/')) return guardado
  // Para el resto se busca la última versión y, sin conexión, se usa el guardado
  try {
    const respuesta = await fetch(request)
    if (respuesta.ok) await cache.put(clave, respuesta.clone())
    return respuesta
  } catch (error) {
    if (guardado) return guardado
    throw error
  }
}
