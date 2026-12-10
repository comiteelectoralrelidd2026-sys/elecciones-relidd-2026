'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { db } from '@/lib/firebase';
import { doc, onSnapshot, collection } from 'firebase/firestore';
import { 
  DEFAULT_CONFIG, 
  DEFAULT_CALENDAR, 
  DEFAULT_DOCUMENTS, 
  DEFAULT_CANDIDATURAS, 
  DEFAULT_COMUNICADOS 
} from '@/lib/defaultData';
import { SiteConfig, CalendarItem, DocumentItem, CandidaturaItem, ComunicadoItem } from '@/lib/types';

export default function HomePage() {
  const [config, setConfig] = useState<SiteConfig>(DEFAULT_CONFIG);
  const [calendar, setCalendar] = useState<CalendarItem[]>(DEFAULT_CALENDAR);
  const [documents, setDocuments] = useState<DocumentItem[]>(DEFAULT_DOCUMENTS);
  const [candidaturas, setCandidaturas] = useState<CandidaturaItem[]>(DEFAULT_CANDIDATURAS);
  const [comunicados, setComunicados] = useState<ComunicadoItem[]>(DEFAULT_COMUNICADOS);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showMoreAbout, setShowMoreAbout] = useState(false);
  const [activeSection, setActiveSection] = useState('inicio');

  // Real-time listener from Firestore
  useEffect(() => {
    try {
      const unsubConfig = onSnapshot(doc(db, 'config', 'general'), (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data() as Partial<SiteConfig>;
          setConfig((prev) => ({
            ...prev,
            ...data,
            enlaces: {
              ...prev.enlaces,
              ...(data.enlaces || {}),
              votacion: data.enlaces?.votacion || DEFAULT_CONFIG.enlaces.votacion,
              votacionSantaCruz: data.enlaces?.votacionSantaCruz || DEFAULT_CONFIG.enlaces.votacionSantaCruz,
            },
          }));
        }
      }, () => {});

      const unsubCalendar = onSnapshot(collection(db, 'calendario'), (snapshot) => {
        if (!snapshot.empty) {
          const items = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as CalendarItem));
          setCalendar(items);
        }
      }, () => {});

      const unsubDocs = onSnapshot(collection(db, 'documentos'), (snapshot) => {
        if (!snapshot.empty) {
          const items = snapshot.docs.map(d => {
            const item = { id: d.id, ...d.data() } as DocumentItem;
            const titleLower = (item.t || '').toLowerCase();
            if (
              (titleLower.includes('padrón') || titleLower.includes('padron')) &&
              (titleLower.includes('electoral') || (item.archivo && item.archivo.includes('padron')))
            ) {
              return {
                ...item,
                d: "Padrón Electoral Definitivo actualizado (75 habilitados y 1 inhabilitado). Verifica con tu carnet de identidad.",
                archivo: "/docs/padron-electoral-definitivo.pdf?v=2",
                estado: item.estado || "Oficial"
              };
            }
            if (
              (titleLower.includes('plan de trabajo') && titleLower.includes('santa cruz')) ||
              (item.archivo && item.archivo.includes('plan-de-trabajo-santa-cruz-paola-montecinos'))
            ) {
              return {
                ...item,
                d: "Plan de Trabajo Departamental RELIDD – Santa Cruz (Gestión 2027) presentado por la candidata Paola Andrea Montecinos Rodríguez.",
                archivo: "/docs/plan-de-trabajo-santa-cruz-paola-montecinos.pdf?v=2",
                estado: item.estado || "Oficial"
              };
            }
            return item;
          });
          const requiredDocs = DEFAULT_DOCUMENTS.slice(0, 2);
          const missingDocs = requiredDocs.filter(req =>
            !items.some(it =>
              (it.archivo && req.archivo && it.archivo.includes(req.archivo)) ||
              (it.t || '').toLowerCase() === req.t.toLowerCase()
            )
          );
          setDocuments([...missingDocs, ...items]);
        }
      }, () => {});

      const unsubCandidaturas = onSnapshot(collection(db, 'candidaturas'), (snapshot) => {
        if (!snapshot.empty) {
          const items = snapshot.docs.map(d => {
            const item = { id: d.id, ...d.data() } as CandidaturaItem;
            const nameLower = (item.nombre || '').toLowerCase();
            if (nameLower.includes('paola') || nameLower.includes('montecinos')) {
              return {
                ...item,
                plan: "/docs/plan-de-trabajo-santa-cruz-paola-montecinos.pdf?v=2",
                propuesta: "Fortalecer y posicionar a RELIDD Santa Cruz como un espacio departamental de formación, articulación, participación democrática e incidencia ciudadana, promoviendo el liderazgo juvenil, el diálogo plural y la construcción colectiva de propuestas para el desarrollo del departamento."
              };
            }
            return item;
          });
          setCandidaturas(items);
        }
      }, () => {});

      const unsubComunicados = onSnapshot(collection(db, 'comunicados'), (snapshot) => {
        if (!snapshot.empty) {
          const items = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as ComunicadoItem));
          const requiredComs = DEFAULT_COMUNICADOS.slice(0, 2);
          const missingComs = requiredComs.filter(req =>
            !items.some(it =>
              (it.archivo && req.archivo && it.archivo.includes(req.archivo)) ||
              (it.titulo || '').toLowerCase() === req.titulo.toLowerCase()
            )
          );
          setComunicados([...missingComs, ...items]);
        }
      }, () => {});

      return () => {
        unsubConfig();
        unsubCalendar();
        unsubDocs();
        unsubCandidaturas();
        unsubComunicados();
      };
    } catch (e) {
      console.log('Usando datos locales predeterminados');
    }
  }, []);

  // Sorted calendar strictly in ascending chronological order
  const sortedCalendar = useMemo(() => {
    return [...calendar].sort((a, b) => (a.ini || '').localeCompare(b.ini || ''));
  }, [calendar]);

  // Check if empadronamiento is closed
  const isCerrado = useMemo(() => {
    const cierre = config.empadronamiento?.cierre;
    if (!cierre) return false;
    return new Date() > new Date(cierre);
  }, [config.empadronamiento?.cierre]);

  // Today in YYYY-MM-DD
  const todayStr = useMemo(() => {
    const d = new Date();
    return d.toISOString().split('T')[0];
  }, []);

  // Dynamic hero stage calculated from the calendar
  const heroStage = useMemo(() => {
    // 1. If today is during Empadronamiento and it is not yet closed:
    const empItem = sortedCalendar.find(e => e.t.toLowerCase().includes('empadronamiento'));
    if (empItem && todayStr <= empItem.fin && !isCerrado) {
      return {
        mensaje: "¡Empadrónate y sé parte del proceso democrático!",
        btnTexto: "Ir al empadronamiento",
        btnHref: config.enlaces?.empadronamiento || "#calendario",
        isExternal: !!config.enlaces?.empadronamiento,
        aviso: config.aviso || "Registro individual mediante el formulario oficial."
      };
    }

    // 2. Find currently active event in calendar (today between ini and fin):
    const activeEvent = sortedCalendar.find(e => todayStr >= e.ini && todayStr <= e.fin);
    if (activeEvent) {
      if (activeEvent.t.toLowerCase().includes('votación') || activeEvent.t.toLowerCase().includes('votacion')) {
        return {
          mensaje: `Etapa en curso: ${activeEvent.t}.`,
          btnTexto: (config.enlaces?.votacion || config.enlaces?.votacionSantaCruz) ? "Ir a votar ahora" : "Ver detalles de votación",
          btnHref: "#votacion",
          isExternal: false,
          aviso: activeEvent.d
        };
      }
      if (activeEvent.t.toLowerCase().includes('inscripción') || activeEvent.t.toLowerCase().includes('candidatura')) {
        return {
          mensaje: `Etapa en curso: ${activeEvent.t}.`,
          btnTexto: config.enlaces?.inscripcion ? "Inscribir candidatura" : "Ver candidaturas",
          btnHref: config.enlaces?.inscripcion || "#candidaturas",
          isExternal: !!config.enlaces?.inscripcion,
          aviso: activeEvent.d
        };
      }
      return {
        mensaje: `Etapa en curso: ${activeEvent.t}.`,
        btnTexto: "Ver calendario electoral",
        btnHref: "#calendario",
        isExternal: false,
        aviso: activeEvent.d
      };
    }

    // 3. If between stages, display the upcoming stage:
    const nextEvent = sortedCalendar.find(e => e.ini > todayStr);
    if (nextEvent) {
      return {
        mensaje: `Próxima etapa: ${nextEvent.t} (${nextEvent.f}).`,
        btnTexto: "Ver calendario electoral",
        btnHref: "#calendario",
        isExternal: false,
        aviso: nextEvent.d
      };
    }

    // 4. If all election events completed:
    return {
      mensaje: "El proceso electoral RELIDD 2026 ha concluido satisfactoriamente.",
      btnTexto: "Ver resultados y actas",
      btnHref: "#comunicados",
      isExternal: false,
      aviso: "Gracias por participar y fortalecer la democracia institucional."
    };
  }, [sortedCalendar, todayStr, isCerrado, config.enlaces?.empadronamiento, config.enlaces?.votacion, config.enlaces?.votacionSantaCruz, config.aviso]);

  const navItems = [
    { href: '#inicio', id: 'inicio', label: 'Inicio', icon: 'home' },
    { href: '#calendario', id: 'calendario', label: 'Calendario', icon: 'cal' },
    { href: '#documentos', id: 'documentos', label: 'Documentos', icon: 'doc' },
    { href: '#candidaturas', id: 'candidaturas', label: 'Candidaturas', icon: 'users' },
    { href: '#votacion', id: 'votacion', label: 'Votación', icon: 'vote' },
    { href: '#comunicados', id: 'comunicados', label: 'Comunicados', icon: 'mega' },
    { href: '#contacto', id: 'contacto', label: 'Contacto', icon: 'mail' },
  ];

  return (
    <>
      {/* SVG Icon Sprite */}
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <symbol id="i-home" viewBox="0 0 24 24"><path d="M12 3 2 12h3v8h5v-5h4v5h5v-8h3z" fill="currentColor"/></symbol>
        <symbol id="i-cal" viewBox="0 0 24 24"><path d="M7 2v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2V2h-2v2H9V2zM5 9h14v11H5zm2 2v2h3v-2zm5 0v2h3v-2zm-5 4v2h3v-2zm5 0v2h3v-2z" fill="currentColor"/></symbol>
        <symbol id="i-doc" viewBox="0 0 24 24"><path d="M6 2a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zm7 1.5L18.5 9H13zM8 13h8v2H8zm0 4h8v2H8z" fill="currentColor"/></symbol>
        <symbol id="i-users" viewBox="0 0 24 24"><path d="M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zm7 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM9 13c-3 0-7 1.5-7 4.5V20h14v-2.5C16 14.500 12 13 9 13zm7.500.2c2.700.5 5.500 1.800 5.500 4.300V20h-4v-2.500c0-1.700-.6-3.200-1.500-4.300z" fill="currentColor"/></symbol>
        <symbol id="i-vote" viewBox="0 0 24 24"><path d="M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm1 2v14h12V5zm2.500 8.500 2 2 5-5-1.400-1.400-3.600 3.600-.6-.6z" fill="currentColor"/></symbol>
        <symbol id="i-mega" viewBox="0 0 24 24"><path d="M3 10v4a1 1 0 0 0 1 1h2l1 5h2.500l-1-5H10l9 4V5l-9 4H4a1 1 0 0 0-1 1zm17 .5v3a2 2 0 0 0 0-3z" fill="currentColor"/></symbol>
        <symbol id="i-chat" viewBox="0 0 24 24"><path d="M4 3h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H9l-5 4v-4H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm3.500 6.500a1.200 1.200 0 1 0 0 2.400 1.200 1.200 0 0 0 0-2.400zm4.500 0a1.200 1.200 0 1 0 0 2.400 1.200 1.200 0 0 0 0-2.400zm4.500 0a1.200 1.200 0 1 0 0 2.400 1.200 1.200 0 0 0 0-2.400z" fill="currentColor"/></symbol>
        <symbol id="i-mail" viewBox="0 0 24 24"><path d="M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm1.500 2L12 12.500 19.500 7zM4 9v8h16V9l-8 5.500z" fill="currentColor"/></symbol>
        <symbol id="i-dl" viewBox="0 0 24 24"><path d="M11 3h2v9l3.500-3.500 1.400 1.400L12 15.800 6.100 9.900l1.400-1.400L11 12zM5 18h14v2H5z" fill="currentColor"/></symbol>
        <symbol id="i-eye" viewBox="0 0 24 24"><path d="M12 5c5 0 9 4.500 10 7-1 2.500-5 7-10 7S3 14.500 2 12c1-2.500 5-7 10-7zm0 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z" fill="currentColor"/></symbol>
        <symbol id="i-arrow" viewBox="0 0 24 24"><path d="M4 11h13l-5-5 1.400-1.400L21 12l-7.600 7.400L12 18l5-5H4z" fill="currentColor"/></symbol>
        <symbol id="i-fb" viewBox="0 0 24 24"><path d="M13.500 22v-8.200h2.800l.5-3.300h-3.300V8.400c0-.9.400-1.700 1.800-1.700h1.600V3.900S15.600 3.700 14.400 3.700c-2.600 0-4.200 1.600-4.200 4.400v2.400H7.400v3.300h2.800V22z" fill="currentColor"/></symbol>
        <symbol id="i-ig" viewBox="0 0 24 24"><path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3zm5 3.500a4.500 4.500 0 1 1 0 9 4.500 4.500 0 0 1 0-9zm0 2a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zm5.200-3.200a1.100 1.100 0 1 1 0 2.200 1.100 1.100 0 0 1 0-2.200z" fill="currentColor"/></symbol>
        <symbol id="i-yt" viewBox="0 0 24 24"><path d="M21.600 7.200a2.500 2.500 0 0 0-1.800-1.800C18.200 5 12 5 12 5s-6.200 0-7.800.4A2.500 2.500 0 0 0 2.400 7.200C2 8.800 2 12 2 12s0 3.200.4 4.800a2.500 2.500 0 0 0 1.800 1.800C5.800 19 12 19 12 19s6.200 0 7.800-.4a2.500 2.500 0 0 0 1.800-1.800c.4-1.600.4-4.800.4-4.800s0-3.200-.4-4.800zM10 15V9l5.200 3z" fill="currentColor"/></symbol>
        <symbol id="i-lock" viewBox="0 0 24 24"><path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z" fill="currentColor"/></symbol>
      </svg>

      <a className="skip" href="#contenido">Saltar al contenido</a>

      {/* HEADER */}
      <header className="site-header">
        <div className="wrap bar">
          <a className="brand" href="#inicio" aria-label="RELIDD, Elecciones 2026">
            <img className="logo-r" src="/img/logo-relidd.png" alt="RELIDD" />
            <span className="sep" aria-hidden="true"></span>
            <img className="logo-e" src="/img/logo-elecciones.png" alt="Elecciones Nacionales y Departamentales RELIDD 2026" />
          </a>
          <button 
            className="burger" 
            aria-label="Abrir menú" 
            aria-expanded={mobileMenuOpen} 
            aria-controls="menu"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
          <nav id="menu" aria-label="Principal" className={mobileMenuOpen ? 'open' : ''}>
            {navItems.map((item) => (
              <a 
                key={item.id} 
                href={item.href} 
                className={activeSection === item.id ? 'on' : ''}
                onClick={() => {
                  setActiveSection(item.id);
                  setMobileMenuOpen(false);
                }}
              >
                <svg><use href={`#i-${item.icon}`}/></svg>
                {item.label}
              </a>
            ))}
          </nav>
        </div>
        <div className="stripe" aria-hidden="true"></div>
      </header>

      <main id="contenido">
        {/* HERO SECTION */}
        <section id="inicio" className="hero">
          <div className="hero-inner wrap">
            <figure className={`mascota ${config.banner?.transparente ? 'libre' : ''}`}>
              <img 
                id="banner-img" 
                src={config.banner?.imagen || "/img/Tilcayo-cartel.jpeg"} 
                alt="Tilkayo, mascota de RELIDD" 
                width="400" 
                height="590" 
              />
            </figure>
            <div className="hero-text">
              <h1>
                <span className="k">ELECCIONES</span>
                <span className="r">RELIDD 2026</span>
              </h1>
              <p className="lema">Participa. Decide. Construye.</p>
              <svg className="swoosh" viewBox="0 0 400 30" aria-hidden="true">
                <path d="M5 22C90 4 200 4 300 14" stroke="#A40029" strokeWidth="5" fill="none" strokeLinecap="round"/>
                <path d="M40 24C130 10 230 10 340 18" stroke="#F2C500" strokeWidth="5" fill="none" strokeLinecap="round"/>
                <path d="M90 27C170 16 250 16 360 22" stroke="#14833B" strokeWidth="5" fill="none" strokeLinecap="round"/>
              </svg>
            </div>
            <aside className="hero-side">
              <p className="mensaje">{heroStage.mensaje}</p>
              <span className="anio">2026</span>
              {heroStage.isExternal ? (
                <a 
                  className="btn btn-red" 
                  id="btn-emp" 
                  href={heroStage.btnHref} 
                  target="_blank" 
                  rel="noopener noreferrer"
                >
                  {heroStage.btnTexto} <svg><use href="#i-arrow"/></svg>
                </a>
              ) : (
                <a className="btn btn-red" id="btn-emp" href={heroStage.btnHref}>
                  {heroStage.btnTexto} <svg><use href="#i-arrow"/></svg>
                </a>
              )}
              {heroStage.aviso && (
                <p className="aviso" id="aviso">{heroStage.aviso}</p>
              )}
            </aside>
          </div>
        </section>

        {/* ACCESOS RÁPIDOS */}
        <section className="wrap cards" aria-label="Accesos rápidos">
          <a className="card c-red" href="#documentos">
            <svg><use href="#i-mega"/></svg>
            <span>Convocatoria<br/>y Reglamento</span>
          </a>
          <a className="card c-green" href="#calendario">
            <svg><use href="#i-cal"/></svg>
            <span>Calendario<br/>Electoral</span>
          </a>
          <a className="card c-yellow" href="#candidaturas">
            <svg><use href="#i-users"/></svg>
            <span>Candidaturas<br/>y Propuestas</span>
          </a>
          <a className="card c-purple" href="#votacion">
            <svg><use href="#i-vote"/></svg>
            <span>Acceso a la<br/>Votación</span>
          </a>
          <a className="card c-green" href="#comunicados">
            <svg><use href="#i-chat"/></svg>
            <span>Comunicados<br/>y Resultados</span>
          </a>
        </section>

        {/* INFO PANELS */}
        <section className="wrap info">
          <article className="panel p-sobre" id="proceso">
            <h2 className="t t-red">Sobre el proceso electoral</h2>
            <p id="txt-sobre">
              {config.textos?.sobre || "Las Elecciones RELIDD 2026 constituyen un espacio de participación democrática para la elección de la representación nacional y las coordinaciones departamentales de la organización, conforme al Estatuto y al Reglamento Electoral vigente."}
            </p>
            {showMoreAbout && (
              <div id="mas" className="mas">
                <p id="txt-sobremas">
                  {config.textos?.sobreMas || "Se elegirá una plancha nacional (Presidencia, Vicepresidencia, Secretaría General y Tesorería) y las Coordinaciones Departamentales, de forma simultánea y mediante votación electrónica, según la Convocatoria N.º 001/2026."}
                </p>
              </div>
            )}
            <button 
              className="btn btn-red" 
              id="btn-mas" 
              aria-expanded={showMoreAbout} 
              aria-controls="mas"
              onClick={() => setShowMoreAbout(!showMoreAbout)}
            >
              {showMoreAbout ? 'Ver menos ' : 'Conoce más '}
              <svg><use href="#i-arrow"/></svg>
            </button>
          </article>

          <article className="panel p-docs">
            <h2 className="t t-green">Documentos importantes</h2>
            <ul className="mini" id="docs-mini">
              {documents.slice(0, 3).map((d, idx) => (
                <li key={idx}>
                  <a 
                    href={d.archivo || '#documentos'} 
                    target={d.archivo && d.archivo.startsWith('http') ? '_blank' : undefined} 
                    rel="noopener"
                  >
                    <svg><use href="#i-doc"/></svg>
                    <span>{d.t}</span>
                    <svg><use href="#i-dl"/></svg>
                  </a>
                </li>
              ))}
            </ul>
            <a className="btn btn-red" href="#documentos">
              Ver todos los documentos <svg><use href="#i-arrow"/></svg>
            </a>
            <p className="frase" aria-hidden="true">Construyamos juntas y juntos una RELIDD más fuerte</p>
          </article>
        </section>

        {/* CALENDARIO ELECTORAL */}
        <section id="calendario" className="wrap sec">
          <h2 className="st"><i className="bar g"></i>Calendario electoral</h2>
          <p className="lead">
            Fechas previstas según la Convocatoria N.º 001/2026. Cualquier modificación se publicará oficialmente en <a href="#comunicados">Comunicados</a>.
          </p>
          <ol className="timeline" id="timeline">
            {sortedCalendar.map((item, idx) => {
              let est = '';
              let tag = '';
              if (todayStr > item.fin) {
                est = 'past';
                tag = 'Realizado';
              } else if (todayStr >= item.ini) {
                est = 'now';
                tag = 'En curso';
              }

              const isExcepcional = item.t?.toLowerCase().includes('extraordinario') || item.t?.toLowerCase().includes('excepcional');

              return (
                <li key={item.id || idx} className={`ev ${est} ${isExcepcional ? 'border-amber-300 bg-amber-50/30' : ''}`}>
                  <div className="fe">{item.f}</div>
                  <div className="bd">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="m-0">
                        {item.t}
                      </h3>
                      {tag && <em className="tag-est">{tag}</em>}
                      {isExcepcional && (
                        <span className="text-[10px] font-black uppercase tracking-wider bg-amber-100 text-amber-900 px-2 py-0.5 rounded border border-amber-300">
                          Hito Excepcional Realizado
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 mb-0 text-sm text-gray-700 leading-relaxed">{item.d}</p>
                    {isExcepcional && (
                      <div className="mt-3 pt-2.5 border-t border-amber-200/70 flex flex-wrap items-center gap-2.5">
                        <a 
                          href="/docs/resolucion-asamblea-general-004-2026-ampliacion-padron.pdf" 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="btn btn-sm btn-line inline-flex items-center gap-1.5 text-xs font-bold"
                          style={{ borderColor: '#A40029', color: '#A40029' }}
                        >
                          <svg className="w-3.5 h-3.5"><use href="#i-doc"/></svg>
                          <span>Ver Resolución AGO Nº004/2026</span>
                        </a>
                        <a 
                          href="/docs/resolucion-asamblea-general-004-2026-ampliacion-padron.pdf" 
                          download="Resolucion_AGO_004_2026_Ampliacion_Padron.pdf"
                          className="btn btn-sm inline-flex items-center gap-1.5 text-xs font-bold bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
                        >
                          <svg className="w-3.5 h-3.5"><use href="#i-dl"/></svg>
                          <span>Descargar Resolución</span>
                        </a>
                        <a 
                          href="/docs/solicitud-incorporacion-excepcional-padron.pdf" 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="inline-flex items-center gap-1 text-xs font-semibold text-gray-600 hover:text-gray-900 underline ml-1"
                        >
                          <svg className="w-3 h-3"><use href="#i-eye"/></svg>
                          <span>Ver carta de solicitud (Antecedente)</span>
                        </a>
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        {/* DOCUMENTOS */}
        <section id="documentos" className="wrap sec">
          <h2 className="st"><i className="bar r"></i>Documentos</h2>
          <p className="lead">Biblioteca de documentos oficiales del proceso electoral.</p>
          <div className="docs" id="docs">
            {documents.map((docItem, idx) => {
              const isPdf = docItem.archivo && docItem.archivo.includes('.pdf');
              return (
                <article key={docItem.id || idx} className="doc">
                  <svg><use href="#i-doc"/></svg>
                  <div>
                    <h3>
                      {docItem.t}
                      {docItem.estado && <em className="tag ml-2 px-2 py-0.5 rounded text-xs">{docItem.estado}</em>}
                    </h3>
                    <p>{docItem.d}</p>
                    <div className="acts">
                      {!docItem.archivo ? (
                        <span className="pronto">Próximamente</span>
                      ) : isPdf ? (
                        <>
                          <a className="btn btn-sm" href={docItem.archivo} target="_blank" rel="noopener">
                            <svg><use href="#i-eye"/></svg> Ver
                          </a>
                          <a className="btn btn-sm btn-line" href={docItem.archivo} download>
                            <svg><use href="#i-dl"/></svg> Descargar
                          </a>
                        </>
                      ) : (
                        <a className="btn btn-sm" href={docItem.archivo} target={docItem.archivo.startsWith('http') ? '_blank' : undefined} rel="noopener">
                          <svg><use href="#i-eye"/></svg> Ver
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* CANDIDATURAS */}
        <section id="candidaturas" className="wrap sec">
          <h2 className="st"><i className="bar y"></i>Candidaturas y propuestas</h2>
          
          {config.enlaces?.inscripcion && (
            <div className="mb-6 p-5 sm:p-6 bg-[#FFF9E6] border-2 border-yellow-400 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-amber-800 bg-yellow-200 px-2.5 py-0.5 rounded-full inline-block mb-1.5">
                  Convocatoria abierta · 10 al 16 de noviembre
                </span>
                <h3 className="text-lg sm:text-xl font-black text-gray-900 m-0">
                  Inscripción de planchas y candidaturas departamentales
                </h3>
                <p className="text-sm text-gray-700 m-0 mt-1 max-w-2xl">
                  Presenta tu postulación con la documentación exigida por el Comité Electoral mediante el formulario oficial.
                </p>
              </div>
              <a 
                href={config.enlaces.inscripcion} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="btn btn-red whitespace-nowrap self-stretch md:self-auto justify-center"
              >
                Formulario de inscripción <svg><use href="#i-arrow"/></svg>
              </a>
            </div>
          )}

          <div id="cands">
            {candidaturas.length > 0 ? (
              <div className="space-y-12">
                {/* Helper functions and calculations */}
                {(() => {
                  const cargoOrder: Record<string, number> = {
                    'Presidenta': 1,
                    'Presidente': 1,
                    'Vicepresidente': 2,
                    'Vicepresidenta': 2,
                    'Secretaria General': 3,
                    'Secretario General': 3,
                    'Tesorera': 4,
                    'Tesorero': 4
                  };

                  const getCandidatePhoto = (c: { nombre: string; foto?: string }) => {
                    if (c.foto) return c.foto;
                    const n = c.nombre.toLowerCase();
                    if (n.includes('verónica') || n.includes('veronica')) return '/img/candidatos/veronica-peralta.jpeg';
                    if (n.includes('omalley') || n.includes("o'malley")) return '/img/candidatos/omalley-encinas.jpeg';
                    if (n.includes('carla') || n.includes('arancibia')) return '/img/candidatos/maria-arancibia.jpeg';
                    if (n.includes('mihaela') || n.includes('gareca')) return '/img/candidatos/mihaela-gareca.jpeg';
                    if (n.includes('paola') || n.includes('montecinos')) return '/img/candidatos/paola-montecinos.jpg';
                    return '';
                  };

                  const planchasNacionales = candidaturas.filter(c => c.tipo === 'Plancha nacional');
                  const sortedNacionalCands = [...planchasNacionales].sort((a, b) => {
                    const orderA = cargoOrder[a.cargo] || 99;
                    const orderB = cargoOrder[b.cargo] || 99;
                    return orderA - orderB;
                  });

                  const candidaturasDept = candidaturas.filter(c => c.tipo === 'Coordinación Departamental');
                  const candSantaCruz = candidaturasDept.find(c => c.departamento?.toLowerCase().includes('santa cruz')) || candidaturasDept[0];
                  const otrasCandsDept = candidaturasDept.filter(c => c !== candSantaCruz);

                  return (
                    <>
                      {/* ======================================================== */}
                      {/* BLOQUE 1: CANDIDATURA A PLANCHA NACIONAL                 */}
                      {/* ======================================================== */}
                      {sortedNacionalCands.length > 0 && (
                        <div className="space-y-6">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b-2 border-red-200 pb-3">
                            <div className="flex items-center gap-3">
                              <span className="w-3.5 h-8 bg-relidd-red rounded-full inline-block shrink-0"></span>
                              <div>
                                <span className="text-xs font-black uppercase tracking-wider text-relidd-red">
                                  Ámbito Nacional · Elecciones RELIDD 2026
                                </span>
                                <h3 className="text-2xl sm:text-3xl font-black text-gray-900 m-0">
                                  Candidatura a Plancha Nacional
                                </h3>
                              </div>
                            </div>
                            <span className="text-xs font-black bg-red-100 text-relidd-red px-3.5 py-1.5 rounded-full border border-red-200 self-start sm:self-auto">
                              Plancha Oficial: INTEGRA
                            </span>
                          </div>

                          {/* Tarjeta Contenedora Principal de la Plancha */}
                          <div className="bg-white rounded-3xl border-2 border-red-100 shadow-md p-6 sm:p-8 space-y-8">
                            
                            {/* Cabecera de la Plancha: Distintivo Oficial + Documento Descargable */}
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center bg-gradient-to-br from-red-50/80 via-white to-amber-50/40 p-6 sm:p-7 rounded-2xl border-2 border-red-200 shadow-sm">
                              
                              {/* Distintivo Oficial de la Plancha */}
                              <div className="lg:col-span-4 flex flex-col items-center bg-white p-4 rounded-2xl border-2 border-red-200 shadow-md text-center">
                                <span className="text-[11px] font-black uppercase tracking-wider text-relidd-red mb-2 bg-red-50 px-3 py-0.5 rounded-full border border-red-200">
                                  Distintivo Oficial de la Plancha
                                </span>
                                <div className="h-32 w-full flex items-center justify-center p-2 bg-white rounded-xl">
                                  <img 
                                    src="/img/candidatos/distintivo-integra.jpeg" 
                                    alt="Distintivo Oficial Plancha INTEGRA" 
                                    className="max-h-28 max-w-full object-contain"
                                  />
                                </div>
                                <span className="text-lg font-black text-gray-900 mt-1">Plancha «INTEGRA»</span>
                                <span className="text-xs text-gray-500 font-semibold">Directiva Nacional · Gestión 2027</span>
                              </div>

                              {/* Información y Descarga del Plan de Trabajo Institucional */}
                              <div className="lg:col-span-8 space-y-4">
                                <div>
                                  <div className="flex items-center gap-2 mb-1">
                                    <span className="text-xs font-bold uppercase tracking-wider bg-white text-relidd-red px-2.5 py-0.5 rounded-full border border-red-200">
                                      Documento Institucional Oficial
                                    </span>
                                    <span className="text-xs font-bold text-gray-400">·</span>
                                    <span className="text-xs font-semibold text-gray-600">Formato PDF</span>
                                  </div>
                                  <h4 className="text-xl sm:text-2xl font-black text-gray-900 m-0">
                                    Plan de Trabajo · Plancha Nacional INTEGRA
                                  </h4>
                                  <p className="text-sm text-gray-700 m-0 mt-2 leading-relaxed">
                                    Propuesta programática institucional y plan de acción para consolidar la institucionalidad, cohesión y proyección nacional de la RELIDD mediante la implementación efectiva de su nuevo Estatuto Orgánico.
                                  </p>
                                </div>

                                {/* Botones de acción directa con download */}
                                <div className="flex flex-wrap items-center gap-3 pt-2">
                                  <a 
                                    href="/docs/plan-de-trabajo-nacional-integra.pdf" 
                                    download="Plan_de_Trabajo_Plancha_INTEGRA_RELIDD_2026.pdf"
                                    className="btn btn-red shadow-md flex items-center gap-2 text-sm font-bold px-5 py-3 hover:scale-[1.02] transition"
                                  >
                                    <svg className="w-5 h-5"><use href="#i-dl"/></svg>
                                    <span>Descargar Plan de Trabajo (PDF)</span>
                                  </a>
                                  <a 
                                    href="/docs/plan-de-trabajo-nacional-integra.pdf" 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="btn btn-line bg-white flex items-center gap-2 text-sm font-bold px-4 py-3 hover:bg-red-50 transition"
                                  >
                                    <svg className="w-5 h-5"><use href="#i-eye"/></svg>
                                    <span>Ver documento en línea</span>
                                  </a>
                                </div>
                              </div>
                            </div>

                            {/* Sub-bloque: Integrantes de la Plancha */}
                            <div>
                              <div className="flex items-center justify-between mb-4 border-b border-gray-100 pb-2">
                                <div className="flex items-center gap-2">
                                  <svg className="w-5 h-5 text-relidd-red"><use href="#i-users"/></svg>
                                  <h4 className="text-lg sm:text-xl font-black text-gray-900 m-0">
                                    Integrantes de la Plancha INTEGRA
                                  </h4>
                                </div>
                                <span className="text-xs font-bold text-gray-500">4 postulaciones oficiales</span>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                                {sortedNacionalCands.map((cand, idx) => {
                                  const photoSrc = getCandidatePhoto(cand);
                                  return (
                                    <article key={cand.id || idx} className="bg-white rounded-2xl border-2 border-gray-100 shadow-sm overflow-hidden flex flex-col justify-between hover:shadow-md hover:border-red-200 transition">
                                      <div>
                                        <div className="h-64 sm:h-56 w-full overflow-hidden bg-gray-50 relative border-b border-gray-100">
                                          {photoSrc ? (
                                            <img 
                                              src={photoSrc} 
                                              alt={`Foto de ${cand.nombre}`} 
                                              className="w-full h-full object-cover object-top" 
                                              loading="lazy" 
                                            />
                                          ) : (
                                            <div className="w-full h-full flex items-center justify-center text-gray-300">
                                              <svg className="w-12 h-12"><use href="#i-users"/></svg>
                                            </div>
                                          )}
                                        </div>
                                        <div className="p-4 space-y-2">
                                          <div className="flex items-center justify-between gap-1">
                                            <span className="text-[11px] font-black text-relidd-red uppercase tracking-wider bg-red-50 px-2 py-0.5 rounded border border-red-100">
                                              {cand.cargo}
                                            </span>
                                            {cand.ci && (
                                              <span className="text-[10px] font-bold bg-gray-100 text-gray-700 px-2 py-0.5 rounded">
                                                CI: {cand.ci}
                                              </span>
                                            )}
                                          </div>
                                          <h5 className="text-base font-black text-gray-900 m-0 leading-tight">
                                            {cand.nombre}
                                          </h5>
                                          {cand.propuesta && (
                                            <p className="text-xs text-gray-600 line-clamp-3 m-0 leading-relaxed pt-1">
                                              {cand.propuesta}
                                            </p>
                                          )}
                                        </div>
                                      </div>
                                      <div className="p-4 pt-0">
                                        <a 
                                          href="/docs/plan-de-trabajo-nacional-integra.pdf" 
                                          download="Plan_de_Trabajo_Plancha_INTEGRA_RELIDD_2026.pdf" 
                                          className="btn btn-sm btn-line w-full justify-center flex items-center gap-1.5 text-xs font-bold hover:bg-red-50"
                                        >
                                          <svg className="w-3.5 h-3.5"><use href="#i-dl"/></svg>
                                          <span>Descargar Plan (PDF)</span>
                                        </a>
                                      </div>
                                    </article>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* ======================================================== */}
                      {/* BLOQUE 2: CANDIDATURA DEPARTAMENTAL SANTA CRUZ          */}
                      {/* ======================================================== */}
                      {candSantaCruz && (
                        <div className="space-y-6 pt-4">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b-2 border-green-200 pb-3">
                            <div className="flex items-center gap-3">
                              <span className="w-3.5 h-8 bg-relidd-green rounded-full inline-block shrink-0"></span>
                              <div>
                                <span className="text-xs font-black uppercase tracking-wider text-green-800">
                                  Ámbito Departamental · Elecciones RELIDD 2026
                                </span>
                                <h3 className="text-2xl sm:text-3xl font-black text-gray-900 m-0">
                                  Candidatura a la Coordinación Departamental de Santa Cruz
                                </h3>
                              </div>
                            </div>
                            <span className="text-xs font-black bg-green-100 text-green-800 px-3.5 py-1.5 rounded-full border border-green-200 self-start sm:self-auto">
                              Coordinación Santa Cruz
                            </span>
                          </div>

                          <div className="bg-white rounded-3xl border-2 border-green-200 shadow-md p-6 sm:p-8 space-y-6">
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                              
                              {/* Fotografía de la candidata */}
                              <div className="lg:col-span-4 flex flex-col items-center">
                                <div className="w-full max-w-sm rounded-2xl overflow-hidden shadow-md border-2 border-green-100 bg-gray-50">
                                  <img 
                                    src={getCandidatePhoto(candSantaCruz) || "/img/candidatos/paola-montecinos.jpg"} 
                                    alt="Foto de Paola Andrea Montecinos Rodriguez" 
                                    className="w-full h-80 sm:h-96 object-cover object-top" 
                                    loading="lazy"
                                  />
                                </div>
                                <span className="text-xs font-bold text-gray-500 mt-2.5">
                                  Fotografía Oficial · Candidata Santa Cruz
                                </span>
                              </div>

                              {/* Información, distintivo y descarga */}
                              <div className="lg:col-span-8 space-y-5">
                                
                                {/* Cabecera con datos y Distintivo Oficial */}
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gray-50 p-5 rounded-2xl border border-gray-200">
                                  <div className="space-y-1">
                                    <div className="flex items-center gap-2 mb-1">
                                      <span className="text-xs font-black uppercase tracking-wider bg-green-100 text-green-800 px-3 py-0.5 rounded-full border border-green-200">
                                        Santa Cruz
                                      </span>
                                      {candSantaCruz.ci && (
                                        <span className="text-xs font-bold bg-white text-gray-800 px-2.5 py-0.5 rounded-full border border-gray-200">
                                          CI: {candSantaCruz.ci}
                                        </span>
                                      )}
                                    </div>
                                    <h4 className="text-2xl sm:text-3xl font-black text-gray-900 m-0">
                                      {candSantaCruz.nombre}
                                    </h4>
                                    <p className="text-sm font-bold text-relidd-green m-0">
                                      {candSantaCruz.cargo || 'Candidata a Coordinadora Departamental'}
                                    </p>
                                  </div>

                                  {/* Distintivo Oficial Departamental */}
                                  <div className="flex flex-col items-center bg-white p-3 rounded-xl border border-green-200 shadow-sm shrink-0 text-center">
                                    <span className="text-[10px] font-black uppercase tracking-wider text-green-800 mb-1">
                                      Distintivo Oficial
                                    </span>
                                    <img 
                                      src="/img/candidatos/distintivo-santacruz.png" 
                                      alt="Distintivo Oficial RELIDD Santa Cruz" 
                                      className="h-16 w-auto object-contain"
                                    />
                                  </div>
                                </div>

                                {/* Lema */}
                                <div className="p-4 bg-green-50/80 rounded-2xl border border-green-200">
                                  <span className="text-[11px] font-black uppercase tracking-wider text-green-800 block mb-1">
                                    Lema Oficial de Campaña:
                                  </span>
                                  <p className="text-base font-bold italic text-green-950 m-0">
                                    &ldquo;{candSantaCruz.lema || 'Conectar generaciones, formar liderazgos e impulsar la incidencia'}&rdquo;
                                  </p>
                                </div>

                                {/* Propuesta */}
                                <div className="space-y-1.5">
                                  <h5 className="text-xs font-bold uppercase tracking-wider text-gray-500 m-0">
                                    Eje de Propuesta Departamental:
                                  </h5>
                                  <p className="text-sm text-gray-700 leading-relaxed m-0">
                                    {candSantaCruz.propuesta || 'Fortalecer y posicionar a RELIDD Santa Cruz como un espacio departamental de formación, articulación, participación democrática e incidencia ciudadana, promoviendo el liderazgo juvenil, el diálogo plural y la construcción colectiva de propuestas para el desarrollo del departamento.'}
                                  </p>
                                </div>

                                {/* Descarga del Plan de Trabajo Departamental */}
                                <div className="p-5 bg-gradient-to-r from-green-50 via-white to-white rounded-2xl border-2 border-green-200 shadow-sm space-y-3">
                                  <div>
                                    <div className="flex items-center gap-2 mb-1">
                                      <span className="text-xs font-bold uppercase tracking-wider bg-white text-green-800 px-2.5 py-0.5 rounded-full border border-green-200">
                                        Documento Departamental Oficial
                                      </span>
                                      <span className="text-xs font-bold text-gray-400">·</span>
                                      <span className="text-xs font-semibold text-gray-600">Formato PDF · Gestión 2027</span>
                                    </div>
                                    <h5 className="text-base sm:text-lg font-black text-gray-900 m-0 mt-0.5">
                                      Plan de Trabajo Departamental · RELIDD Santa Cruz
                                    </h5>
                                    <p className="text-xs sm:text-sm text-gray-600 m-0 mt-1.5 leading-relaxed">
                                      Incluye fundamentación, objetivos, 5 ejes estratégicos (integración y diálogo democrático, formación de nuevos liderazgos, articulación institucional, incidencia ciudadana y comunicación), cronograma referencial e indicadores de cumplimiento.
                                    </p>
                                  </div>
                                  <div className="flex flex-wrap items-center gap-3">
                                    <a 
                                      href="/docs/plan-de-trabajo-santa-cruz-paola-montecinos.pdf?v=2" 
                                      download="Plan_de_Trabajo_Santa_Cruz_Paola_Montecinos.pdf"
                                      className="btn shadow-md flex items-center gap-2 text-sm font-bold px-5 py-3 hover:scale-[1.02] transition"
                                      style={{ backgroundColor: '#007A3D' }}
                                    >
                                      <svg className="w-5 h-5"><use href="#i-dl"/></svg>
                                      <span>Descargar Plan Departamental (PDF)</span>
                                    </a>
                                    <a 
                                      href="/docs/plan-de-trabajo-santa-cruz-paola-montecinos.pdf?v=2" 
                                      target="_blank" 
                                      rel="noopener noreferrer"
                                      className="btn btn-line bg-white flex items-center gap-2 text-sm font-bold px-4 py-3 hover:bg-green-50 transition"
                                      style={{ color: '#007A3D', borderColor: '#007A3D' }}
                                    >
                                      <svg className="w-5 h-5"><use href="#i-eye"/></svg>
                                      <span>Ver documento en línea</span>
                                    </a>
                                  </div>
                                </div>

                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Otras Coordinaciones Departamentales (si las hubiera) */}
                      {otrasCandsDept.length > 0 && (
                        <div className="space-y-6 pt-6 border-t border-gray-100">
                          <h4 className="text-xl font-black text-gray-900">
                            Otras Coordinaciones Departamentales
                          </h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {otrasCandsDept.map((cand, idx) => (
                              <article key={cand.id || idx} className="bg-white rounded-2xl border border-gray-200 p-5 space-y-3">
                                <h5 className="text-base font-bold text-gray-900">{cand.nombre}</h5>
                                <p className="text-xs text-gray-600">{cand.cargo} · {cand.departamento}</p>
                              </article>
                            ))}
                          </div>
                        </div>
                      )}
                    </>
                  );
                })()}
              </div>
            ) : (
              <div className="vacio">
                <svg><use href="#i-users"/></svg>
                <div>
                  <h3>Aún no hay candidaturas publicadas</h3>
                  <p>La publicación de candidaturas habilitadas e inhabilitadas está prevista para el 20 de noviembre. Aquí se mostrarán fotografías, nombres, cargos y propuestas.</p>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* VOTACIÓN */}
        <section id="votacion" className="wrap sec">
          <h2 className="st"><i className="bar p"></i>Votación</h2>
          <div className="vota">
            <div className="vota-txt">
              <h3>¿Cómo se accede a la votación?</h3>
              <ul className="check">
                <li>La votación es <b>electrónica</b>, personal, secreta e intransferible.</li>
                <li>Pueden votar los miembros que figuren en el <b>Padrón Electoral Definitivo</b>.</li>
                <li>Cada persona habilitada emite un voto para la elección nacional y otro para la de su departamento.</li>
                <li id="txt-vfecha">
                  {config.textos?.votacionFecha || "Fecha y hora previstas: lunes 7 de diciembre de 2026, de 10:00 a 16:00 (hora de Bolivia)."}
                </li>
                <li>El enlace, las credenciales y las instrucciones se comunicarán únicamente por los canales oficiales de RELIDD.</li>
              </ul>
              {config.enlaces?.votacion || config.enlaces?.votacionSantaCruz ? (
                <div className="space-y-3 mt-4">
                  <div className="flex flex-wrap gap-3">
                    {config.enlaces?.votacion && (
                      <a
                        className="btn btn-big btn-red shadow-md flex items-center gap-2"
                        id="btn-voto"
                        href={config.enlaces.votacion}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <svg className="w-5 h-5"><use href="#i-vote"/></svg>
                        <span>Votar · Elecciones Nacionales</span>
                        <svg className="w-4 h-4"><use href="#i-arrow"/></svg>
                      </a>
                    )}
                    {config.enlaces?.votacionSantaCruz && (
                      <a
                        className="btn btn-big shadow-md flex items-center gap-2 text-white"
                        id="btn-voto-scz"
                        href={config.enlaces.votacionSantaCruz}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ backgroundColor: '#007A3D' }}
                      >
                        <svg className="w-5 h-5"><use href="#i-vote"/></svg>
                        <span>Votar · Departamentales Santa Cruz</span>
                        <svg className="w-4 h-4"><use href="#i-arrow"/></svg>
                      </a>
                    )}
                  </div>
                  <div className="pt-1">
                    <a
                      href="/docs/padron-electoral-definitivo.pdf?v=2"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-relidd-red hover:underline"
                    >
                      <svg className="w-4 h-4"><use href="#i-doc"/></svg>
                      <span>Consultar Padrón Electoral Oficial actualizado (PDF)</span>
                    </a>
                  </div>
                </div>
              ) : (
                <a className="btn btn-big" id="btn-voto" href="#votacion" aria-disabled="true">
                  Acceso a votación próximamente
                </a>
              )}
              <p className="nota mt-3 text-sm text-gray-500">
                Este portal no recibe ni almacena votos: la votación se realizará en la plataforma oficial que apruebe el Comité Electoral.
              </p>
            </div>
            <figure className="mascota chica">
              <img 
                src="/img/Tilcayo-celebrando.jpeg" 
                alt="Tilkayo celebrando con un cartel en alto" 
                width="300" 
                height="440" 
                loading="lazy" 
              />
            </figure>
          </div>
        </section>

        {/* COMUNICADOS */}
        <section id="comunicados" className="wrap sec">
          <h2 className="st"><i className="bar g"></i>Comunicados y resultados</h2>
          <div id="coms">
            {comunicados.length > 0 ? (
              <div className="docs">
                {comunicados.map((c, idx) => (
                  <article key={c.id || idx} className="doc">
                    <svg><use href="#i-mega"/></svg>
                    <div>
                      <small className="text-xs text-gray-500">{c.fecha || ""}</small>
                      <h3>{c.titulo}</h3>
                      <p>{c.resumen || ""}</p>
                      {c.archivo && (
                        <div className="acts">
                          <a className="btn btn-sm" target="_blank" rel="noopener" href={c.archivo}>
                            <svg><use href="#i-eye"/></svg> Ver documento
                          </a>
                          {c.archivo.includes('.pdf') && (
                            <a className="btn btn-sm btn-line" href={c.archivo} download>
                              <svg><use href="#i-dl"/></svg> Descargar
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="vacio">
                <svg><use href="#i-chat"/></svg>
                <div>
                  <h3>Sin comunicados por el momento</h3>
                  <p>Aquí se publicarán los comunicados oficiales, resoluciones, actas y resultados del proceso.</p>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* CONTACTO */}
        <section id="contacto" className="wrap sec">
          <h2 className="st"><i className="bar r"></i>Contacto</h2>
          <div className="contact">
            <a className="mailcard" id="mail" href={`mailto:${config.correo || 'elecciones@relidd.org'}`}>
              <svg><use href="#i-mail"/></svg>
              <span>
                <small>Correo institucional</small>
                {config.correo || 'elecciones@relidd.org'}
              </span>
            </a>
            <div>
              <p className="lead">Comité Electoral Nacional – RELIDD 2026. Canal oficial de atención y consultas para todos los miembros y candidaturas del proceso electoral.</p>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="site-footer">
        <div className="stripe" aria-hidden="true"></div>
        <div className="wrap fgrid">
          <div className="fbrand">
            <span className="chip"><img src="/img/logo-elecciones.png" alt="Elecciones RELIDD 2026" style={{ height: '56px', width: 'auto' }} /></span>
          </div>
          <p className="fcom">
            Comité Electoral Nacional – RELIDD 2026<br/>
            <small>Participa. Decide. Construye.</small>
          </p>
          <a className="fmail" href={`mailto:${config.correo || 'elecciones@relidd.org'}`}>
            <svg><use href="#i-mail"/></svg>
            {config.correo || 'elecciones@relidd.org'}
          </a>
          <div className="w-full text-xs text-center border-t border-red-900/40 pt-4 flex justify-between items-center opacity-80">
            <span>© 2026 RELIDD - Todos los derechos reservados.</span>
            <Link href="/acceso/" className="hover:underline flex items-center gap-1 text-yellow-200">
              <svg className="w-3.5 h-3.5"><use href="#i-lock"/></svg> Panel de Control del Comité
            </Link>
          </div>
        </div>
      </footer>
    </>
  );
}
