import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'motion/react';
import {
  ArrowDown, ArrowRight, ArrowUpRight, CalendarDays, Check, ClipboardList,
  Code2, GitBranch, Github, Menu, Play, ShieldCheck,
  Sparkles, Users, X,
} from 'lucide-react';
import CONFIG from './config';
import ScrollStory from './ScrollStory';
import logoLobo from './assets/logo-lobo.svg';
import fotoAngel from './assets/angel-natural.png';
import fotoJorge from './assets/jorge.png';
import fotoGustavo from './assets/gustavo-natural.png';
import videoBeneficiario from './assets/beneficiary-video.mp4';
import srsDocumento from './assets/SRS_ClubsUNID.pdf';
import vistaInicio from './assets/screenshots/inicio.jpg';
import vistaOferta from './assets/screenshots/oferta.jpg';
import vistaCampeche from './assets/screenshots/campus-campeche.jpg';
import vistaPortal from './assets/screenshots/portal-campeche.jpg';

const team = [
  {
    name: 'Ángel Pecero',
    fullName: 'Ángel Antonio Pecero Martínez',
    position: 'Fundador y líder de Clubs UNID',
    roles: ['Project Lead', 'Product Owner', 'Tech Lead', 'Full Stack Developer'],
    summary: 'Define la visión del producto, recoge necesidades, guía la arquitectura y desarrolla funcionalidades clave.',
    detail: 'Comunicación con beneficiarios y la universidad · decisiones técnicas · revisión del desarrollo',
    image: fotoAngel,
    portfolio: 'https://angelpmtz.vercel.app/',
    className: 'angel',
  },
  {
    name: 'Jorge Martínez',
    fullName: 'Jorge Martínez',
    position: 'Coordinación operativa',
    roles: ['Scrum Master', 'Full Stack Developer', 'Coordinador operativo'],
    summary: 'Organiza los sprints, facilita acuerdos, da seguimiento a las tareas y ayuda a resolver impedimentos.',
    detail: 'Documentación del equipo · desarrollo asignado · pruebas y correcciones',
    image: fotoJorge,
    portfolio: 'https://portafolio-jorge-martinez.vercel.app/',
    className: 'jorge',
  },
  {
    name: 'Gustavo Gallegos',
    fullName: 'Gustavo Gallegos',
    position: 'Responsable de calidad',
    roles: ['QA Lead', 'Software Tester', 'Full Stack Developer'],
    summary: 'Diseña y ejecuta pruebas, registra defectos y verifica que las correcciones funcionen.',
    detail: 'Control de calidad · pruebas de regresión · desarrollo asignado',
    image: fotoGustavo,
    portfolio: 'https://portafolio-gg.vercel.app/',
    className: 'gustavo',
  },
];

const steps = [
  { icon: ClipboardList, title: 'Entendemos', text: 'Escuchamos la necesidad, definimos requisitos y priorizamos el trabajo.' },
  { icon: GitBranch, title: 'Organizamos', text: 'Dividimos el trabajo en ciclos cortos con objetivos y responsables claros.' },
  { icon: Code2, title: 'Construimos', text: 'Desarrollamos en equipo y usamos agentes de IA como apoyo en tareas concretas.' },
  { icon: ShieldCheck, title: 'Comprobamos', text: 'Revisamos resultados, probamos los flujos y corregimos antes de entregar.' },
];

function ProgressDots({ total, active, className = '' }) {
  return (
    <span className={'progress-dots ' + className} aria-hidden="true">
      {Array.from({ length: total }, (_, index) => <i className={index <= active ? 'is-on' : ''} key={index} />)}
    </span>
  );
}

function TeamPortrait({ member, index, progress, isDesktop }) {
  const reduceMotion = useReducedMotion();
  const start = .06 + index * (isDesktop ? .16 : .22);
  const end = start + (isDesktop ? .2 : .21);
  const clipPath = useTransform(progress, [start, end], ['inset(0 0 100% 0)', 'inset(0 0 0% 0)']);
  const scale = useTransform(progress, [start, end], [1.13, 1]);
  return (
    <div className="member-avatar" onContextMenu={(event) => event.preventDefault()}>
      <span aria-hidden="true">{member.name[0]}</span>
      <img className="portrait-underlay" src={member.image} alt="" aria-hidden="true" loading="lazy" decoding="async" draggable={false} />
      <motion.img
        className="portrait-reveal"
        src={member.image}
        alt={'Fotografía de ' + member.fullName}
        loading="lazy"
        decoding="async"
        draggable={false}
        onDragStart={(event) => event.preventDefault()}
        style={reduceMotion ? undefined : { clipPath, scale }}
      />
    </div>
  );
}

const productViews = [
  { label: 'Inicio', image: vistaInicio, path: '/', description: 'Inicio real de Clubs UNID' },
  { label: 'Oferta', image: vistaOferta, path: '/oferta', description: 'Oferta universitaria de Clubs UNID' },
  { label: 'Campus', image: vistaCampeche, path: '/campus/campeche', description: 'Página real del Campus Campeche' },
  { label: 'Portal', image: vistaPortal, path: '/campus/campeche/portal', description: 'Portal real del Campus Campeche' },
];

function Header() {
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [overFullScreen, setOverFullScreen] = useState(false);
  const lastScrollY = useRef(0);
  const reduceMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const close = () => setOpen(false);

  useEffect(() => {
    const targets = [...document.querySelectorAll('.scroll-story')];
    if (window.matchMedia('(min-width: 801px)').matches) {
      targets.push(...document.querySelectorAll('.steps-scroll'));
    }
    if (!targets.length) return undefined;
    const active = new Set();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) active.add(entry.target);
        else active.delete(entry.target);
      });
      setOverFullScreen(active.size > 0);
    }, { rootMargin: '0px 0px -85% 0px' });
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, []);

  useMotionValueEvent(scrollY, 'change', (value) => {
    if (value < 60) {
      setHidden(false);
      lastScrollY.current = value;
      return;
    }
    if (Math.abs(value - lastScrollY.current) < 4) return;
    setHidden(value > lastScrollY.current);
    lastScrollY.current = value;
  });

  const isHidden = hidden || overFullScreen;
  return (
    <motion.header
      className="site-header"
      animate={{ y: isHidden ? '-100%' : '0%' }}
      transition={reduceMotion ? { duration: 0 } : { duration: .32, ease: [0.4, 0, 0.2, 1] }}
    >
      <div className="container nav-shell">
        <a className="brand" href="#inicio" onClick={close} aria-label="Clubs UNID, ir al inicio">
          <span className="brand-mark"><img src={logoLobo} alt="" /></span>
          <span>Clubs UNID</span>
        </a>
        <nav className={'nav-links ' + (open ? 'open' : '')} aria-label="Navegación principal">
          <a href="#proyecto" onClick={close}>El proyecto</a>
          <a href="#metodo" onClick={close}>Cómo trabajamos</a>
          <a href="#equipo" onClick={close}>El equipo</a>
          <a href="#recursos" onClick={close}>Recursos</a>
        </nav>
        <button className={'menu-toggle ' + (open ? 'is-open' : '')} type="button" aria-label={open ? 'Cerrar menú' : 'Abrir menú'} aria-expanded={open} onClick={() => setOpen(!open)}>
          <span className="menu-icon menu-icon-closed" aria-hidden="true"><Menu size={23} /></span>
          <span className="menu-icon menu-icon-open" aria-hidden="true"><X size={23} /></span>
        </button>
      </div>
    </motion.header>
  );
}

function HeroPreview() {
  const [activeView, setActiveView] = useState(0);
  const view = productViews[activeView];
  const viewUrl = new URL(view.path, CONFIG.SPA).toString();
  return (
    <div className="hero-visual" role="group" aria-label="Vistas reales de Clubs UNID">
      <div className="visual-orbit orbit-one" /><div className="visual-orbit orbit-two" />
      <div className="preview-window">
        <div className="preview-topbar">
          <span className="preview-dots" aria-hidden="true"><i /><i /><i /></span>
          <span>clubsunid.com.mx</span>
          <span className="preview-topbar-action" aria-hidden="true"><ArrowUpRight size={15} /></span>
        </div>
        <a className="preview-screen-link" href={viewUrl} target="_blank" rel="noopener noreferrer" aria-label={`Abrir ${view.label} en Clubs UNID`}>
          <img src={view.image} alt={view.description} />
        </a>
        <div className="preview-tabs" role="group" aria-label="Elegir pantalla de Clubs UNID">
          {productViews.map((item, index) => (
            <button key={item.label} type="button" className={activeView === index ? 'active' : ''} onClick={() => setActiveView(index)} aria-pressed={activeView === index}>{item.label}</button>
          ))}
        </div>
      </div>
    </div>
  );
}

function SectionHeading({ eyebrow, title, text, dark = false }) {
  return (
    <div className={'section-heading ' + (dark ? 'heading-dark' : '')}>
      <span className="eyebrow"><span className="eyebrow-line" />{eyebrow}</span>
      <h2>{title}</h2>
      {text && <p>{text}</p>}
    </div>
  );
}

export default function LandingPage() {
  const [isDesktop, setIsDesktop] = useState(() => typeof window !== 'undefined' && window.matchMedia('(min-width: 801px)').matches);
  const stepsRef = useRef(null);
  const scrumRef = useRef(null);
  const agentsRef = useRef(null);
  const teamRef = useRef(null);
  const [activeStep, setActiveStep] = useState(0);
  const [activeScrum, setActiveScrum] = useState(0);
  const [activeAgent, setActiveAgent] = useState(0);
  const { scrollYProgress: stepsProgress } = useScroll({ target: stepsRef, offset: isDesktop ? ['start start', 'end end'] : ['start 75%', 'end 25%'] });
  const { scrollYProgress: scrumProgress } = useScroll({ target: scrumRef, offset: ['start 75%', 'end 25%'] });
  const { scrollYProgress: agentsProgress } = useScroll({ target: agentsRef, offset: ['start 75%', 'end 25%'] });
  const { scrollYProgress: teamProgress } = useScroll({ target: teamRef, offset: isDesktop ? ['start 90%', 'end 95%'] : ['start 80%', 'end 20%'] });

  useEffect(() => {
    const media = window.matchMedia('(min-width: 801px)');
    const update = () => setIsDesktop(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useMotionValueEvent(stepsProgress, 'change', (value) => {
    const step = Math.min(3, Math.floor(value * 4));
    setActiveStep(step);
    if (isDesktop) setActiveScrum(step);
  });
  useMotionValueEvent(scrumProgress, 'change', (value) => {
    if (!isDesktop) setActiveScrum(Math.min(3, Math.floor(value * 4)));
  });
  useMotionValueEvent(agentsProgress, 'change', (value) => setActiveAgent(Math.min(2, Math.floor(value * 3))));

  useEffect(() => {
    const elements = document.querySelectorAll('[data-scroll-reveal]');
    if (!('IntersectionObserver' in window)) return undefined;
    document.documentElement.classList.add('has-scroll-reveal');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: .12 });
    elements.forEach((element) => observer.observe(element));
    return () => {
      observer.disconnect();
      document.documentElement.classList.remove('has-scroll-reveal');
    };
  }, []);

  return (
    <div className="page-shell" id="inicio">
      <a className="skip-link" href="#contenido">Ir al contenido</a>
      <Header />
      <main id="contenido">
        <section className="hero-section">
          <div className="hero-grid container">
            <div className="hero-copy">
              <span className="hero-kicker">GRUPO ATHLOS · UNID CAMPECHE</span>
              <h1>Los clubes<br />también crean<br /><span>comunidad.</span></h1>
              <p>Clubs UNID conecta a estudiantes con clubes y actividades para descubrir experiencias, participar y hacer comunidad fuera del aula.</p>
              <div className="hero-actions">
                <a className="button button-text" href="#proyecto">Conocer el proyecto <ArrowDown size={17} /></a>
              </div>
              <div className="hero-footnote"><span>Diseñado para estudiantes, líderes de clubes y gestión institucional.</span></div>
            </div>
            <HeroPreview />
          </div>
          <div className="hero-bottom container"><span className="hero-bottom-label"><i className="inline-dot" aria-hidden="true" /> EL PROYECTO</span><span>DESLIZA PARA EXPLORAR <ArrowDown size={15} /></span></div>
        </section>

        <ScrollStory />

        <section className="intro-section" id="proyecto">
          <div className="container intro-layout">
            <div className="intro-left" data-scroll-reveal>
              <SectionHeading eyebrow="UNA PLATAFORMA, MÁS CONEXIONES" title={<>De encontrar un club<br />a formar parte de él.</>} />
              <p className="intro-description">Clubs UNID es una plataforma web para explorar clubes y actividades, recibir postulaciones y acompañar el proceso de selección. También ofrece herramientas para la gestión de clubes y la consulta institucional.</p>
            </div>
            <div className="journey-card" data-scroll-reveal>
              <div className="journey-top"><span>EL RECORRIDO</span><ProgressDots total={4} active={3} /></div>
              <div className="journey-row"><span className="journey-icon"><Users size={21} /></span><div><b>Descubre</b><small>Explora clubes, actividades y horarios.</small></div><span className="journey-check"><Check size={16} /></span></div>
              <div className="journey-row"><span className="journey-icon"><ClipboardList size={21} /></span><div><b>Postúlate</b><small>Envía tu interés desde un solo lugar.</small></div><span className="journey-check"><Check size={16} /></span></div>
              <div className="journey-row"><span className="journey-icon"><CalendarDays size={21} /></span><div><b>Participa</b><small>Sigue convocatorias y oportunidades de ingreso.</small></div><span className="journey-check"><Check size={16} /></span></div>
              <div className="journey-row"><span className="journey-icon"><Sparkles size={21} /></span><div><b>Crece en comunidad</b><small>Conecta con las actividades de tu club.</small></div><span className="journey-check"><Check size={16} /></span></div>
              <div className="journey-end"><span>✳</span><span>Un espacio para llevar la vida de los clubes más lejos.</span></div>
            </div>
          </div>
        </section>

        <section className="method-section" id="metodo">
          <div className="container">
            <div className="method-head" data-scroll-reveal>
              <SectionHeading dark eyebrow="NUESTRA FORMA DE TRABAJAR" title={<>Personas al frente.<br /><span>IA como apoyo.</span></>} text="Combinamos responsabilidades claras, ciclos de trabajo inspirados en Scrum y agentes de IA para convertir necesidades en avances revisables." />
              <div className="method-note"><span><Sparkles size={22} /></span><p>La dirección, las decisiones y la revisión final siempre están en manos del equipo.</p></div>
            </div>
            <div className="steps-scroll" ref={stepsRef}>
              <div className="steps-sticky">
                <div className="steps-stage-label" aria-hidden="true"><span>EL PROCESO</span><ProgressDots total={4} active={activeStep} /></div>
                <div className="steps-grid">
                  {steps.map(({ icon: Icon, title, text }, index) => <article className={'step-card ' + (index === activeStep ? 'is-active' : index < activeStep ? 'is-complete' : '')} key={title}><div className="step-card-top"><span className={'step-dot ' + (index <= activeStep ? 'is-on' : '')} aria-hidden="true" /><Icon size={23} strokeWidth={1.7} /></div><h3>{title}</h3><p>{text}</p></article>)}
                  <motion.div className="steps-progress" style={{ scaleX: stepsProgress }} aria-hidden="true" />
                </div>
                <div className="scrum-band" ref={scrumRef}>
                  <div><span className="scrum-label">SCRUM EN LA PRÁCTICA</span><strong>Avanzar, mostrar, aprender.</strong></div>
                  <p>Priorizamos un backlog, definimos objetivos por sprint y revisamos cada incremento para decidir los siguientes ajustes.</p>
                  <div className="scrum-tags">{['Backlog', 'Sprint', 'Revisión', 'Mejora'].map((tag, index) => <span className={index <= activeScrum ? 'is-active' : ''} key={tag}>{tag}</span>)}</div>
                  <motion.div className="scrum-progress" style={{ scaleX: isDesktop ? stepsProgress : scrumProgress }} aria-hidden="true" />
                </div>
              </div>
            </div>
            <div className="agents-panel" ref={agentsRef} data-scroll-reveal>
              <div className="agents-intro"><span className="eyebrow"><span className="eyebrow-line" />TRABAJO CON AGENTES</span><h3>Así integramos la IA<br />al desarrollo.</h3></div>
              <div className="agents-flow">
                <div className={activeAgent === 0 ? 'is-active' : ''}><span className="flow-number">01</span><strong>El equipo plantea</strong><p>Definimos el problema, los criterios y el resultado esperado.</p></div>
                <span className={'flow-arrow ' + (activeAgent > 0 ? 'is-active' : '')}><ArrowRight size={18} /></span>
                <div className={activeAgent === 1 ? 'is-active' : ''}><span className="flow-number">02</span><strong>Los agentes apoyan</strong><p>Ayudan a investigar, proponer, desarrollar o documentar tareas.</p></div>
                <span className={'flow-arrow ' + (activeAgent > 1 ? 'is-active' : '')}><ArrowRight size={18} /></span>
                <div className={activeAgent === 2 ? 'is-active' : ''}><span className="flow-number">03</span><strong>Las personas verifican</strong><p>Revisamos, probamos y decidimos qué se incorpora.</p></div>
              </div>
              <motion.div className="agents-progress" style={{ scaleX: agentsProgress }} aria-hidden="true" />
            </div>
          </div>
        </section>

        <section className="team-section" id="equipo" ref={teamRef}>
          <div className="container">
            <div className="team-head" data-scroll-reveal><SectionHeading eyebrow="EL EQUIPO DETRÁS DE CLUBS UNID" title={<>Grupo Athlos.<br />Tres personas, una visión.</>} text="Áthlos significa competencia, logro o hazaña deportiva. Ángel, Jorge y Gustavo combinan dirección, desarrollo y calidad para construir Clubs UNID." /><span className="team-count">EL EQUIPO <span className="team-dots" aria-hidden="true"><i /><i /><i /></span></span></div>
            <div className="team-progress-track" aria-hidden="true"><motion.div className="team-progress" style={{ scaleX: teamProgress }} /></div>
            <div className="team-grid">
              {team.map((member, index) => <article className={'team-card ' + member.className} key={member.name}>
                <div className="team-card-top"><span>INTEGRANTE</span><span className="team-card-plus">✳</span></div>
                <TeamPortrait member={member} index={index} progress={teamProgress} isDesktop={isDesktop} />
                <h3>{member.name}</h3><p className="member-position">{member.position}</p><p className="member-summary">{member.summary}</p>
                <div className="role-tags">{member.roles.map((role) => <span key={role}>{role}</span>)}</div>
                <div className="member-detail"><Check size={15} /><span>{member.detail}</span></div>
                <a className="portfolio-link" href={member.portfolio} target="_blank" rel="noopener noreferrer" aria-label={'Ver portafolio de ' + member.name}>Ver portafolio <ArrowUpRight size={16} /></a>
              </article>)}
            </div>
          </div>
        </section>

        <section className="resources-section" id="recursos">
          <div className="container resources-layout">
            <div className="resources-copy" data-scroll-reveal><SectionHeading dark eyebrow="CONOCE MÁS" title={<>El proyecto,<br /><span>de cerca.</span></>} text="Aquí tendrá su lugar el video del beneficiario. También puedes consultar el documento de requisitos y el código del proyecto." /><a className="inline-link light" href={srsDocumento} target="_blank" rel="noopener noreferrer">Consultar el SRS <ArrowUpRight size={17} /></a><a className="inline-link light repo-link" href={CONFIG.REPOSITORIO} target="_blank" rel="noopener noreferrer">Ver repositorio <Github size={17} /></a></div>
            <div className="resources-stack" data-scroll-reveal>
              <div className="video-card">
                <div className="video-heading"><span><span className="small-dot" /> VIDEO DEL BENEFICIARIO</span><span className="video-badge" aria-hidden="true"><Play size={14} /></span></div>
                <div className="video-frame">
                  <video className="beneficiary-video" controls preload="metadata" playsInline aria-label="Video del beneficiario">
                    <source src={videoBeneficiario} type="video/mp4" />
                    Tu navegador no puede reproducir este video.
                  </video>
                </div>
                <div className="video-caption"><span>Video del beneficiario</span></div>
              </div>
            </div>
          </div>
        </section>
        <section className="closing-section"><div className="container closing-inner" data-scroll-reveal><div><span className="eyebrow"><span className="eyebrow-line" />EL SIGUIENTE PASO</span><h2>Descubre lo que<br /><em>podemos construir juntos.</em></h2></div><a className="button button-dark" href={CONFIG.SPA} target="_blank" rel="noopener noreferrer">Ir a Clubs UNID <ArrowUpRight size={18} /></a></div></section>
      </main>
      <footer className="site-footer"><div className="container footer-inner"><a className="brand footer-brand" href="#inicio"><span className="brand-mark"><img src={logoLobo} alt="" /></span><span>Clubs UNID</span></a><p>Un proyecto de Grupo Athlos para UNID Campeche.</p><div className="footer-links"><a href="#equipo">Equipo</a><a href="#recursos">Recursos</a></div><small>© {CONFIG.ANIO} Grupo Athlos</small></div><div className="container footer-note"><small>El nombre "Grupo Athlos" es provisional y se usa únicamente con fines educativos. No guarda relación con ninguna empresa o marca registrada que emplee el mismo nombre.</small></div></footer>
    </div>
  );
}
