import { useEffect, useMemo, useState } from 'react'
import { createMusic } from './music.js'
import { EVENTO, Snow, Lights, Cactus, Hat, Reveal, Salon, useCountdown, aportes } from './App.jsx'
import { rsvpActivo, obtenerConfirmacion, confirmarAsistencia, listaConfirmaciones } from './rsvp.js'
import './especial.css'

/* ============ INVITADOS ESPECIALES ============
   Cada invitado tiene su propio enlace:  /especiales/<slug>
   `pases` = personas que pueden entrar con ese pase (invitado + acompañantes). */
const INVITADOS = [
  { slug: 'humberto-montesinos', folio: '01', titulo: 'Dr.', nombre: 'Humberto Montesinos Ruiz', cargo: 'Presidente del Comité Coordinador', pases: 2 },
  { slug: 'jose-antonio-aguilar', folio: '02', titulo: 'Dr.', nombre: 'José Antonio Aguilar Meza', cargo: 'Auditoría Superior del Estado de Chiapas', pases: 2 },
  { slug: 'miriam-benitez', folio: '03', titulo: 'Mtra.', nombre: 'Miriam Guadalupe Benítez Cruz', cargo: 'Fiscalía de Combate a la Corrupción', pases: 2 },
  { slug: 'maria-de-lourdes-hernandez', folio: '04', titulo: 'Dra.', nombre: 'María de Lourdes Hernández Bonilla', cargo: 'Representante del Consejo de la Judicatura del Estado de Chiapas', pases: 2 },
  { slug: 'ana-laura-romero', folio: '05', titulo: 'Mtra.', nombre: 'Ana Laura Romero Basurto', cargo: 'Secretaría Anticorrupción y Buen Gobierno', pases: 2 },
  { slug: 'edna-morales', folio: '06', titulo: 'Lic.', nombre: 'Edna Maritza Morales Bautista', cargo: 'Tribunal de Justicia Administrativa del Estado de Chiapas', pases: 2 },
]
/* =============================================== */

const slugActual = () => window.location.pathname.replace(/^\/especiales\/?/, '').replace(/\/+$/, '').toLowerCase()

function descargarCalendario() {
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Posada Vaquera 2026//ES', 'BEGIN:VEVENT',
    'UID:posada-vaquera-2026-especiales@invitacion',
    'DTSTAMP:20261201T000000Z',
    'DTSTART:20261217T160000', 'DTEND:20261217T200000',
    'SUMMARY:Posada Navideña Vaquera 2026 (Invitado especial)',
    'LOCATION:' + `${EVENTO.lugar}, ${EVENTO.direccion}`.replace(/,/g, '\\,'),
    `DESCRIPTION:Pase para 2 personas. ${EVENTO.mapsUrl}`,
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n')
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: 'posada-vaquera-2026.ics' })
  a.click()
  URL.revokeObjectURL(url)
}

function Pase({ g }) {
  return (
    <Reveal className="pase-wrap">
      <article className="pase" aria-label={`Pase de acceso de ${g.titulo} ${g.nombre}`}>
        <div className="pase-main">
          <span className="pase-tag">★ Invitado especial ★</span>
          <p className="pase-lbl">Pase de acceso a nombre de</p>
          <h2 className="pase-name"><small>{g.titulo}</small> {g.nombre}</h2>
          <p className="pase-cargo">{g.cargo}</p>
          <dl className="pase-data">
            <div><dt>Fecha</dt><dd>Jue 17 Dic 2026</dd></div>
            <div><dt>Hora</dt><dd>4:00 PM</dd></div>
            <div><dt>Lugar</dt><dd>Salón Bambú</dd></div>
          </dl>
        </div>
        <div className="pase-stub">
          <span className="pase-lbl">Admite</span>
          <b className="pase-num">{g.pases}</b>
          <span className="pase-per">personas</span>
          <small>Usted + {g.pases - 1} acompañante{g.pases - 1 > 1 ? 's' : ''}</small>
          <em>Folio VIP-{g.folio}</em>
        </div>
      </article>
    </Reveal>
  )
}

function Rsvp({ g }) {
  const [estado, setEstado] = useState('cargando') // cargando | form | guardando | listo | error
  const [asistira, setAsistira] = useState(null)
  const [acomp, setAcomp] = useState(1)
  const [nombre, setNombre] = useState('')
  useEffect(() => {
    obtenerConfirmacion(g.slug)
      .then((c) => {
        if (c) { setAsistira(c.asistira); setAcomp(c.acompanantes); setNombre(c.nombre_acompanante || ''); setEstado('listo') }
        else setEstado('form')
      })
      .catch(() => setEstado('form'))
  }, [g.slug])
  const enviar = async () => {
    setEstado('guardando')
    try { await confirmarAsistencia(g.slug, asistira, asistira ? acomp : 0, nombre); setEstado('listo') }
    catch { setEstado('error') }
  }
  if (estado === 'cargando') return null
  return (
    <Reveal className="rsvp-wrap">
      <section className="rsvp">
        <h3 className="section-title">Confirme su asistencia</h3>
        {estado === 'listo' ? (
          <div className="rsvp-ok">
            <span>{asistira ? '✅' : '💌'}</span>
            <p>{asistira
              ? `¡Gracias! Lo esperamos${acomp ? ' a usted y a su acompañante' : ''}.`
              : 'Gracias por avisarnos. Lamentamos que no pueda acompañarnos.'}</p>
            <button className="rsvp-link" onClick={() => setEstado('form')}>Cambiar mi respuesta</button>
          </div>
        ) : (
          <>
            <div className="rsvp-opts">
              <button className={asistira === true ? 'on' : ''} onClick={() => setAsistira(true)}>🤠 Sí, asistiré</button>
              <button className={asistira === false ? 'on no' : ''} onClick={() => setAsistira(false)}>No podré asistir</button>
            </div>
            {asistira && (
              <div className="rsvp-extra">
                <div className="rsvp-opts small">
                  <button className={acomp === 1 ? 'on' : ''} onClick={() => setAcomp(1)}>Con 1 acompañante</button>
                  <button className={acomp === 0 ? 'on' : ''} onClick={() => setAcomp(0)}>Solo yo</button>
                </div>
                {acomp === 1 && (
                  <input value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={120} placeholder="Nombre de su acompañante (opcional)" />
                )}
              </div>
            )}
            {estado === 'error' && <p className="rsvp-err">No se pudo guardar. Intente de nuevo.</p>}
            <button className="cal-btn" disabled={asistira === null || estado === 'guardando'} onClick={enviar}>
              {estado === 'guardando' ? 'Enviando…' : 'Enviar respuesta'}
            </button>
          </>
        )}
      </section>
    </Reveal>
  )
}

function Invitacion({ g }) {
  const [open, setOpen] = useState(false)
  const [sound, setSound] = useState(false)
  const music = useMemo(() => createMusic(), [])
  const abrir = () => { setOpen(true); music.play(); setSound(true) }
  const toggle = () => { sound ? music.stop() : music.play(); setSound(!sound) }
  const cd = useCountdown(EVENTO.fechaCuentaRegresiva)

  return (
    <main className={`vip ${open ? 'is-open' : ''}`}>
      <Snow />

      <section className={`envelope-screen ${open ? 'gone' : ''}`}>
        <div className="envelope" onClick={abrir}>
          <div className="env-back" />
          <div className="env-letter"><span>⭐</span></div>
          <div className="env-front" />
          <div className="env-flap" />
          <div className="seal">★</div>
        </div>
        <div className="env-for">
          <small>Invitación especial para</small>
          <strong>{g.titulo} {g.nombre}</strong>
        </div>
        <button className="btn-open" onClick={abrir}>Abrir invitación</button>
      </section>

      {open && (
        <button className={`music-btn ${sound ? 'on' : ''}`} onClick={toggle} aria-label={sound ? 'Silenciar música' : 'Reproducir música'}>
          {sound ? '🔊' : '🔇'}<span>{sound ? 'Música' : 'Sin música'}</span>
        </button>
      )}

      {open && (
        <div className="content">
          <Lights />

          <header className="hero">
            <Hat />
            <span className="vip-badge">★ Invitado especial ★</span>
            <p className="kicker">Con especial distinción, tiene el honor de ser invitado a la</p>
            <h1 className="title">
              <span className="t1">Posada</span>
              <span className="t2">Navideña</span>
              <span className="t3">Vaquera</span>
            </h1>
            <p className="year">✦ 2026 ✦</p>
            <p className="vip-for"><small>{g.titulo}</small> {g.nombre}</p>
            <p className="vip-cargo">{g.cargo}</p>
            <div className="scroll-hint">▼</div>
            <Cactus className="cactus left" />
            <Cactus className="cactus right" />
          </header>

          <Pase g={g} />
          {rsvpActivo && <Rsvp g={g} />}

          <section className="wanted-wrap">
            <Reveal className="wanted">
              <div className="nails"><i /><i /><i /><i /></div>
              <h2 className="se-busca">SE LE ESPERA</h2>
              <p className="wanted-sub">a usted y a su acompañante, como invitados de honor</p>
              <div className="divider">⭐ 🎄 ⭐</div>
              <div className="info-grid">
                <div className="info"><span className="ic">📅</span><small>Fecha</small><strong>{EVENTO.fechaTexto}</strong></div>
                <div className="info"><span className="ic">🕓</span><small>Hora</small><strong>{EVENTO.hora}</strong></div>
                <div className="info">
                  <span className="ic">📍</span><small>Ubicación</small>
                  <strong>{EVENTO.lugar}</strong><em>{EVENTO.direccion}</em>
                  <a className="maps" href={EVENTO.mapsUrl} target="_blank" rel="noreferrer">Ver en Google Maps →</a>
                </div>
              </div>
              <button className="cal-btn" onClick={descargarCalendario}>📆 Agregar a mi calendario</button>
              <div className="reward"><small>Recompensa</small><strong>¡Una noche inolvidable!</strong></div>
            </Reveal>
          </section>

          <Salon />

          <section className="countdown">
            <Reveal>
              <h3 className="section-title">Faltan</h3>
              <div className="cd-grid">
                {Object.entries(cd).map(([k, v]) => (
                  <div key={k} className="cd-box"><b>{String(v).padStart(2, '0')}</b><span>{k}</span></div>
                ))}
              </div>
              <p className="note">*Jueves 17 de diciembre, 4:00 PM</p>
            </Reveal>
          </section>

          <section className="features">
            <Reveal delay={0} className="card"><span className="big">🎻🪗</span><h4>¡Norteño en vivo!</h4><p>Saque las botas y prepárese para zapatear toda la noche.</p></Reveal>
            <Reveal delay={150} className="card"><span className="big">🤠👢</span><h4>Código de vestimenta</h4><p>Ambiente vaquero: sombrero, botas, cinto pitiado y camisa a cuadros.</p></Reveal>
            <Reveal delay={300} className="card"><span className="big">🎁🎄</span><h4>Espíritu navideño</h4><p>Piñatas, ponche, villancicos con acordeón y buena compañía.</p></Reveal>
          </section>

          <section className="traje">
            <Reveal>
              <h3 className="section-title">Es de traje</h3>
              <p className="traje-sub">Cada quien trae su aportación para la mesa del rancho 🍽️</p>
              <div className="aportes">
                {aportes.map((a, i) => (
                  <div key={a.t} className="aporte" style={{ animationDelay: `${i * 0.2}s` }}><span>{a.icon}</span><p>{a.t}</p></div>
                ))}
              </div>
            </Reveal>
          </section>

          <footer className="foot">
            <Reveal>
              <p className="foot-big">¡Será un honor contar con usted!</p>
              <p className="foot-small">🌵 Feliz Navidad y próspero Año Nuevo 🌵</p>
              <div className="horseshoe">🐴</div>
            </Reveal>
          </footer>
        </div>
      )}
    </main>
  )
}

/* Índice para el anfitrión: /especiales (las respuestas se ven con PIN) */
function Directorio() {
  const [copiado, setCopiado] = useState('')
  const [pin, setPin] = useState(() => sessionStorage.getItem('pinEspeciales') || '')
  const [resp, setResp] = useState(null) // { slug: fila }
  const [err, setErr] = useState('')
  const copiar = async (slug) => {
    await navigator.clipboard?.writeText(`${window.location.origin}/especiales/${slug}`)
    setCopiado(slug); setTimeout(() => setCopiado(''), 1800)
  }
  const cargar = async (p) => {
    setErr('')
    try {
      const filas = await listaConfirmaciones(p)
      sessionStorage.setItem('pinEspeciales', p)
      setResp(Object.fromEntries(filas.map((f) => [f.slug, f])))
    } catch {
      sessionStorage.removeItem('pinEspeciales'); setResp(null); setErr('PIN incorrecto o sin conexión.')
    }
  }
  useEffect(() => { if (rsvpActivo && pin) cargar(pin) }, []) // eslint-disable-line
  const filas = resp ? Object.values(resp) : []
  const asisten = filas.filter((f) => f.asistira)
  const personas = asisten.reduce((n, f) => n + 1 + f.acompanantes, 0)
  const estado = (g) => {
    const f = resp?.[g.slug]
    return !f ? ['Sin respuesta', 'pend'] : f.asistira ? [`Confirmó · ${1 + f.acompanantes} persona${f.acompanantes ? 's' : ''}`, 'si'] : ['No asistirá', 'no']
  }
  return (
    <main className="vip vip-dir">
      <h1 className="section-title">Invitados especiales</h1>
      <p className="traje-sub">Enlace personal de cada invitado. Cada uno tiene pase para 2 personas.</p>
      {rsvpActivo && !resp && (
        <form className="dir-pin" onSubmit={(e) => { e.preventDefault(); cargar(pin) }}>
          <input type="password" value={pin} onChange={(e) => setPin(e.target.value)} placeholder="PIN para ver confirmaciones" />
          <button>Ver</button>
          {err && <p className="rsvp-err">{err}</p>}
        </form>
      )}
      {resp && (
        <div className="dir-sum">
          <div><b>{asisten.length}</b><span>confirmaron</span></div>
          <div><b>{personas}</b><span>personas</span></div>
          <div><b>{INVITADOS.length - filas.length}</b><span>sin respuesta</span></div>
        </div>
      )}
      <ul>
        {INVITADOS.map((g) => {
          const [txt, cls] = estado(g)
          const f = resp?.[g.slug]
          return (
            <li key={g.slug}>
              <div>
                <strong>{g.titulo} {g.nombre}</strong><span>{g.cargo}</span>
                {f?.asistira && f.nombre_acompanante && <span>Acompañante: {f.nombre_acompanante}</span>}
              </div>
              {resp && <em className={`st ${cls}`}>{txt}</em>}
              <a href={`/especiales/${g.slug}`}>Ver</a>
              <button onClick={() => copiar(g.slug)}>{copiado === g.slug ? '¡Copiado!' : 'Copiar enlace'}</button>
            </li>
          )
        })}
      </ul>
    </main>
  )
}

export default function Especial() {
  const slug = slugActual()
  if (!slug) return <Directorio />
  const g = INVITADOS.find((i) => i.slug === slug)
  if (!g) {
    return (
      <main className="vip vip-dir">
        <h1 className="section-title">Invitación no encontrada</h1>
        <p className="traje-sub">Revise que el enlace esté completo o solicite uno nuevo al organizador.</p>
      </main>
    )
  }
  return <Invitacion g={g} />
}
