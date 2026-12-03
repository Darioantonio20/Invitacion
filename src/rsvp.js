// Confirmaciones de asistencia (Supabase). Si faltan las variables, la sección se oculta.
const URL_ = import.meta.env.VITE_SUPABASE_URL
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY
export const rsvpActivo = Boolean(URL_ && KEY)

const rpc = async (fn, body) => {
  const r = await fetch(`${URL_}/rest/v1/rpc/${fn}`, {
    method: 'POST',
    // Las llaves nuevas (sb_publishable_...) van solo en `apikey`; las antiguas (JWT) también como Bearer.
    headers: { apikey: KEY, ...(KEY.startsWith('sb_') ? {} : { Authorization: `Bearer ${KEY}` }), 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!r.ok) throw new Error(await r.text())
  return r.status === 204 ? null : r.json()
}

export const obtenerConfirmacion = async (slug) => (await rpc('obtener_confirmacion', { p_slug: slug }))?.[0] ?? null
export const confirmarAsistencia = (slug, asistira, acompanantes, nombre) =>
  rpc('confirmar_asistencia', { p_slug: slug, p_asistira: asistira, p_acompanantes: acompanantes, p_nombre_acomp: nombre || null })

export const listaConfirmaciones = (pin) => rpc('lista_confirmaciones', { p_pin: pin })
