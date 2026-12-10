import { SiteConfig, CalendarItem, DocumentItem, CandidaturaItem, ComunicadoItem } from './types';

export const DEFAULT_CONFIG: SiteConfig = {
  correo: "elecciones@relidd.org",
  enlaces: {
    empadronamiento: "https://forms.gle/Pbz7cqGfAR4AH59g7",
    inscripcion: "https://forms.gle/REhinASGyFHCvdxB8",
    votacion: "https://forms.gle/tMaEvo3sHgYmucqJ8",
    votacionSantaCruz: "https://forms.gle/RqCHJzaxGS4i4NKw5",
    facebook: "",
    instagram: "",
    youtube: ""
  },
  aviso: "Empadronamiento: cierra el viernes 6 de noviembre a las 23:59 (hora de Bolivia).",
  empadronamiento: {
    cierre: "2026-11-06T23:59:00-04:00",
    mensajeCerrado: "El período de empadronamiento ha concluido. Consulta el calendario electoral para conocer las siguientes etapas."
  },
  banner: {
    imagen: "/img/Tilcayo-cartel.jpeg",
    transparente: false
  },
  textos: {
    sobre: "Las Elecciones RELIDD 2026 constituyen un espacio de participación democrática para la elección de la representación nacional y las coordinaciones departamentales de la organización, conforme al Estatuto y al Reglamento Electoral vigente.",
    sobreMas: "Se elegirá una plancha nacional (Presidencia, Vicepresidencia, Secretaría General y Tesorería) y las Coordinaciones Departamentales, de forma simultánea y mediante votación electrónica, según la Convocatoria N.º 001/2026.",
    votacionFecha: "Fecha y hora previstas: lunes 7 de diciembre de 2026, de 10:00 a 16:00 (hora de Bolivia)."
  }
};

export const DEFAULT_CALENDAR: CalendarItem[] = [
  { f: "2 – 6 nov", ini: "2026-11-02", fin: "2026-11-06", t: "Empadronamiento electoral", d: "Registro individual mediante el formulario oficial. Cierre el 6 de noviembre a las 23:59." },
  { f: "7 – 9 nov", ini: "2026-11-07", fin: "2026-11-09", t: "Verificación, observaciones y corrección del padrón", d: "Publicación del padrón preliminar y atención de observaciones." },
  { f: "9 nov", ini: "2026-11-09", fin: "2026-11-09", t: "Publicación del Padrón Electoral Definitivo", d: "Nómina válida para postular y ejercer el voto." },
  { f: "10 – 16 nov", ini: "2026-11-10", fin: "2026-11-16", t: "Inscripción de planchas y candidaturas departamentales", d: "Presentación de postulaciones con la documentación exigida. Plazo de 7 días calendario." },
  { f: "17 – 19 nov", ini: "2026-11-17", fin: "2026-11-19", t: "Revisión y verificación de candidaturas", d: "Subsanación de errores formales hasta 48 horas desde la notificación." },
  { f: "20 nov", ini: "2026-11-20", fin: "2026-11-20", t: "Publicación de candidaturas habilitadas e inhabilitadas", d: "Resoluciones fundamentadas de habilitación e inhabilitación." },
  { f: "21 nov – 5 dic", ini: "2026-11-21", fin: "2026-12-05", t: "Campaña electoral", d: "15 días calendario, con acceso equitativo a los canales oficiales." },
  { f: "24 – 25 nov", ini: "2026-11-24", fin: "2026-11-25", t: "Empadronamiento electoral extraordinario (Apertura excepcional)", d: "Antecedente y medida extraordinaria: Período de 24 horas continuas (24 nov 09:00 a 25 nov 08:59) aprobado mediante Resolución de Asamblea General RELIDD/AGO/Nº004/2026, tras solicitud de nuevos miembros graduados de ESFORDD y membresía habilitada." },
  { f: "24 nov", ini: "2026-11-24", fin: "2026-11-24", t: "Publicación de las reglas del debate nacional", d: "Con anticipación mínima de 5 días." },
  { f: "24 nov – 4 dic", ini: "2026-11-24", fin: "2026-12-04", t: "Acreditación de delegados y observadores", d: "Delegados de candidaturas habilitadas, observadores e Instituciones Moderadoras." },
  { f: "29 nov", ini: "2026-11-29", fin: "2026-11-29", t: "Debate nacional y presentaciones departamentales", d: "Transmisión en vivo, con igualdad de condiciones." },
  { f: "Hasta 3 dic", ini: "2026-11-24", fin: "2026-12-03", t: "Aprobación del Instrumento Oficial de Votación", d: "Mediante resolución expresa del Comité Electoral." },
  { f: "6 dic 10:00 – 7 dic 10:00", ini: "2026-12-06", fin: "2026-12-06", t: "Silencio electoral", d: "24 horas sin campaña ni propaganda." },
  { f: "7 dic · 10:00 – 16:00", ini: "2026-12-07", fin: "2026-12-07", t: "Jornada de votación electrónica", d: "Seis horas continuas, hora de Bolivia." },
  { f: "7 dic", ini: "2026-12-07", fin: "2026-12-07", t: "Escrutinio y publicación del Acta General", d: "Publicación oficial inmediata, con fecha y hora." },
  { f: "7 – 9 dic", ini: "2026-12-07", fin: "2026-12-09", t: "Impugnaciones de resultados", d: "48 horas desde la publicación del Acta." },
  { f: "Hasta 14 dic", ini: "2026-12-09", fin: "2026-12-14", t: "Resolución de impugnaciones", d: "Máximo 5 días calendario por impugnación." },
  { f: "14 dic", ini: "2026-12-14", fin: "2026-12-14", t: "Proclamación oficial de autoridades electas", d: "Condicionada a la conclusión de impugnaciones." }
];

export const DEFAULT_DOCUMENTS: DocumentItem[] = [
  { t: "Acta General de Escrutinio · Acta N.º 001/2026", d: "Acta oficial firmada por el Comité Electoral Nacional que aprueba el cómputo de la jornada electoral del 7 de diciembre de 2026 (Plancha INTEGRA: 36 votos / 72,00%; Santa Cruz – Paola Andrea Montecinos Rodríguez: 6 votos / 100,00%).", archivo: "/docs/acta-general-escrutinio-001-2026.pdf", estado: "Acta Oficial" },
  { t: "Informe de la Jornada Electoral RELIDD 2026", d: "Informe oficial de participación, distribución horaria, verificación técnica del escrutinio, resultados y anexos de apertura y cierre de los formularios de votación (7 de diciembre de 2026).", archivo: "/docs/informe-jornada-electoral-2026.pdf", estado: "Informe Oficial" },
  { t: "Padrón Electoral Oficial RELIDD", d: "Padrón Electoral Definitivo actualizado (75 habilitados y 1 inhabilitado). Verifica con tu carnet de identidad.", archivo: "/docs/padron-electoral-definitivo.pdf?v=2", estado: "Oficial" },
  { t: "Resolución de Asamblea General RELIDD/AGO/Nº004/2026", d: "Aprobación de la apertura extraordinaria del Padrón Electoral (24 a 25 de noviembre de 2026) en favor de nuevos graduados ESFORDD y membresía general habilitada.", archivo: "/docs/resolucion-asamblea-general-004-2026-ampliacion-padron.pdf", estado: "Resolución Oficial" },
  { t: "Solicitud de Incorporación Excepcional al Padrón Electoral", d: "Antecedente oficial: Nota formal presentada el 16 de noviembre de 2026 por graduados de ESFORDD solicitando su inclusión excepcional al padrón electoral.", archivo: "/docs/solicitud-incorporacion-excepcional-padron.pdf", estado: "Antecedente" },
  { t: "Plan de Trabajo · Plancha Nacional INTEGRA", d: "Plan Institucional de Trabajo y propuesta programática de la fórmula nacional INTEGRA (Gestión 2027). Presidencia: Verónica Peralta Costas.", archivo: "/docs/plan-de-trabajo-nacional-integra.pdf", estado: "Oficial" },
  { t: "Plan de Trabajo · Coordinación Departamental Santa Cruz", d: "Plan de Trabajo Departamental RELIDD – Santa Cruz (Gestión 2027) presentado por la candidata Paola Andrea Montecinos Rodríguez.", archivo: "/docs/plan-de-trabajo-santa-cruz-paola-montecinos.pdf?v=2", estado: "Oficial" },
  { t: "Convocatoria Electoral 2026", d: "Convocatoria N.º 001/2026 · Gestión 2027", archivo: "/docs/convocatoria-electoral-2026.pdf" },
  { t: "Reglamento Electoral", d: "Texto en revisión (Proyecto)", archivo: "/docs/proyecto-reglamento-electoral.pdf", estado: "Proyecto" },
  { t: "Cronograma Electoral", d: "Disponible en esta página, sección Calendario", archivo: "#calendario" },
  { t: "Estatuto Orgánico de RELIDD", d: "Aprobado por la Asamblea General el 3 de mayo de 2026", archivo: "/docs/estatuto-organico-relidd.pdf" },
  { t: "Resoluciones y actas", d: "Se publicarán aquí", archivo: null }
];

export const DEFAULT_CANDIDATURAS: CandidaturaItem[] = [
  {
    tipo: 'Plancha nacional',
    plancha: 'INTEGRA',
    nombre: 'Verónica Peralta Costas',
    cargo: 'Presidenta',
    ci: '14313336',
    departamento: 'Nacional',
    foto: '/img/candidatos/veronica-peralta.jpeg',
    distintivo: '/img/candidatos/distintivo-integra.jpeg',
    plan: '/docs/plan-de-trabajo-nacional-integra.pdf',
    propuesta: 'Consolidar la institucionalidad, cohesión y proyección nacional de la RELIDD mediante la implementación efectiva de su nuevo Estatuto Orgánico, articulando acciones estratégicas de incidencia pública, investigación, formación continua y alianzas sostenibles.'
  },
  {
    tipo: 'Plancha nacional',
    plancha: 'INTEGRA',
    nombre: "O'malley Aaron Encinas Gomez",
    cargo: 'Vicepresidente',
    ci: '13165133',
    departamento: 'Nacional',
    foto: '/img/candidatos/omalley-encinas.jpeg',
    distintivo: '/img/candidatos/distintivo-integra.jpeg',
    plan: '/docs/plan-de-trabajo-nacional-integra.pdf',
    propuesta: 'Coordinación ejecutiva y fortalecimiento de liderazgos democráticos en las coordinaciones departamentales.'
  },
  {
    tipo: 'Plancha nacional',
    plancha: 'INTEGRA',
    nombre: 'Maria Carla Arancibia Quispe',
    cargo: 'Secretaria General',
    ci: '7538288',
    departamento: 'Nacional',
    foto: '/img/candidatos/maria-arancibia.jpeg',
    distintivo: '/img/candidatos/distintivo-integra.jpeg',
    plan: '/docs/plan-de-trabajo-nacional-integra.pdf',
    propuesta: 'Censo Nacional de Membresía, actualización del RIDAM y gestión documental transparente.'
  },
  {
    tipo: 'Plancha nacional',
    plancha: 'INTEGRA',
    nombre: 'Mihaela Victoria Gareca Fernández',
    cargo: 'Tesorera',
    ci: '4074239',
    departamento: 'Nacional',
    foto: '/img/candidatos/mihaela-gareca.jpeg',
    distintivo: '/img/candidatos/distintivo-integra.jpeg',
    plan: '/docs/plan-de-trabajo-nacional-integra.pdf',
    propuesta: 'Planificación presupuestaria anual, rendición de cuentas y gestión de fondos para proyectos de incidencia.'
  },
  {
    tipo: 'Coordinación Departamental',
    nombre: 'Paola Andrea Montecinos Rodríguez',
    cargo: 'Coordinadora Departamental de Santa Cruz',
    ci: '12661336',
    departamento: 'Santa Cruz',
    foto: '/img/candidatos/paola-montecinos.jpg',
    distintivo: '/img/candidatos/distintivo-santacruz.png',
    plan: '/docs/plan-de-trabajo-santa-cruz-paola-montecinos.pdf?v=2',
    lema: 'Conectar generaciones, formar liderazgos e impulsar la incidencia',
    propuesta: 'Fortalecer y posicionar a RELIDD Santa Cruz como un espacio departamental de formación, articulación, participación democrática e incidencia ciudadana, promoviendo el liderazgo juvenil, el diálogo plural y la construcción colectiva de propuestas para el desarrollo del departamento.'
  }
];
export const DEFAULT_COMUNICADOS: ComunicadoItem[] = [
  {
    fecha: "7 de diciembre de 2026",
    titulo: "Acta General de Escrutinio (Acta N.º 001/2026) · Resultados Oficiales",
    resumen: "El Comité Electoral Nacional aprueba por unanimidad el cómputo oficial de la jornada del 7 de diciembre de 2026: en la elección nacional (participación 66,67%, 50 de 75), la Plancha «INTEGRA» obtuvo 36 votos (72,00%) y voto blanco 14 (28,00%); en Santa Cruz (participación 46,15%, 6 de 13), Paola Andrea Montecinos Rodríguez obtuvo 6 votos (100,00%).",
    archivo: "/docs/acta-general-escrutinio-001-2026.pdf"
  },
  {
    fecha: "7 de diciembre de 2026",
    titulo: "Informe de la Jornada Electoral RELIDD 2026",
    resumen: "Informe técnico y estadístico de la jornada de votación electrónica del 7 de diciembre de 2026: datos de participación y absentismo, distribución por franjas horarias, verificación de confidencialidad del sufragio y capturas de respaldo de apertura y cierre de los instrumentos oficiales.",
    archivo: "/docs/informe-jornada-electoral-2026.pdf"
  },
  {
    fecha: "22 de noviembre de 2026",
    titulo: "Resolución RELIDD/AGO/Nº004/2026: Conclusión del Empadronamiento Extraordinario",
    resumen: "La Asamblea General de la RELIDD formalizó la apertura extraordinaria del Padrón Electoral durante 24 horas (24 al 25 de noviembre de 2026) en cumplimiento de los principios de participación democrática y debido proceso, incorporando a los nuevos graduados de ESFORDD y miembros habilitados.",
    archivo: "/docs/resolucion-asamblea-general-004-2026-ampliacion-padron.pdf"
  }
];
