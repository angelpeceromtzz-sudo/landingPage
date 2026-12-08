import { useEffect, useRef, useState } from 'react';
import { useMotionValueEvent, useReducedMotion, useScroll, motion } from 'motion/react';
import { ArrowDown } from 'lucide-react';
import logoLobo from './assets/logo-lobo.svg';
import vistaInicio from './assets/screenshots/inicio.jpg';
import vistaCampus from './assets/screenshots/campus-campeche.jpg';
import vistaOferta from './assets/screenshots/oferta.jpg';
import vistaPortal from './assets/screenshots/portal-campeche.jpg';

const images = [vistaInicio, vistaCampus, vistaOferta, vistaPortal];
const mobileAssets = import.meta.glob('./assets/screenshots/mobile/*.{jpg,jpeg,png,webp}', { eager: true, query: '?url', import: 'default' });
const mobileImages = ['inicio', 'campus-campeche', 'oferta', 'portal-campeche'].map((name) =>
  ['jpg', 'jpeg', 'png', 'webp'].map((extension) => mobileAssets[`./assets/screenshots/mobile/${name}.${extension}`]).find(Boolean)
);
const scenes = [
  { eyebrow: 'EL IMPULSO', title: 'Una idea empieza a moverse.', text: 'El lobo marca el inicio de una comunidad que va más allá del aula.' },
  { eyebrow: 'DESCUBRE', title: 'Encuentra tu lugar.', text: 'Explora lo que sucede en el campus y descubre nuevas formas de participar.' },
  { eyebrow: 'CONECTA', title: 'Haz espacio para tus pasiones.', text: 'Clubes, actividades y experiencias reúnen a quienes comparten intereses.' },
  { eyebrow: 'PARTICIPA', title: 'Entra a la comunidad.', text: 'El portal de Campeche lleva las oportunidades a un solo lugar.' },
];

function ProgressDots({ total, active }) {
  return (
    <span className="progress-dots" aria-hidden="true">
      {Array.from({ length: total }, (_, index) => <i className={index <= active ? 'is-on' : ''} key={index} />)}
    </span>
  );
}

const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const smooth = (start, end, value) => {
  const t = clamp((value - start) / (end - start));
  return t * t * (3 - 2 * t);
};

function drawSequence(canvas, loaded, progress) {
  if (!canvas) return;
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (!width || !height) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const pixelWidth = Math.round(width * dpr);
  const pixelHeight = Math.round(height * dpr);
  if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);

  // A fixed number of visual frames keeps every movement tied to scroll position.
  const frame = Math.round(clamp(progress) * 160) / 160;
  ctx.fillStyle = '#0b111e';
  ctx.fillRect(0, 0, width, height);

  const glow = ctx.createRadialGradient(width * .7, height * .44, 0, width * .7, height * .44, Math.max(width, height) * .65);
  glow.addColorStop(0, `rgba(251,191,36,${.11 + frame * .08})`);
  glow.addColorStop(1, 'rgba(251,191,36,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  const isMobile = width < 700;
  const isReadyImage = (image) => Boolean(image && image.naturalWidth > 0 && image.naturalHeight > 0);
  const mobileScreens = loaded.mobileScreens;
  const useMobileScreens = isMobile
    && mobileScreens.length === images.length
    && Object.keys(mobileScreens).length === images.length
    && mobileScreens.every(isReadyImage);
  const sequenceScreens = useMobileScreens ? loaded.mobileScreens : loaded.screens;
  const ringX = isMobile ? width * .5 : width * .68;
  const ringY = isMobile ? height * .42 : height * .5;
  ctx.strokeStyle = 'rgba(251,191,36,.14)';
  ctx.lineWidth = 1;
  for (let index = 0; index < 3; index += 1) {
    ctx.beginPath();
    ctx.arc(ringX, ringY, 160 + index * 100 + frame * 90, 0, Math.PI * 2);
    ctx.stroke();
  }

  const logoOpacity = 1 - smooth(.12, .27, frame);
  if (loaded.logo && logoOpacity > 0) {
    const logoSize = (isMobile ? 105 : 145) * (1 + smooth(0, .2, frame) * .95);
    ctx.save();
    ctx.globalAlpha = logoOpacity;
    ctx.shadowColor = 'rgba(251,191,36,.48)';
    ctx.shadowBlur = 42;
    ctx.drawImage(loaded.logo, ringX - logoSize / 2, ringY - logoSize / 2, logoSize, logoSize);
    ctx.restore();
  }

  const reveal = smooth(.15, .32, frame);
  if (!reveal) return;
  let screenHeight = useMobileScreens ? Math.min(height * .53, 460) : 0;
  const firstMobileScreen = useMobileScreens ? mobileScreens[0] : null;
  const mobileAspect = firstMobileScreen && firstMobileScreen.naturalHeight
    ? firstMobileScreen.naturalWidth / firstMobileScreen.naturalHeight
    : 9 / 16;
  let screenWidth = useMobileScreens ? screenHeight * mobileAspect : Math.min(width * (isMobile ? .89 : .58), 850);
  if (!useMobileScreens) {
    screenHeight = screenWidth * 700 / 1100;
    if (screenHeight > height * (isMobile ? .45 : .72)) {
      screenHeight = height * (isMobile ? .45 : .72);
      screenWidth = screenHeight * 1100 / 700;
    }
  }
  const screenX = isMobile ? (width - screenWidth) / 2 : width - screenWidth - Math.max(44, width * .06);
  const screenY = isMobile ? height * (useMobileScreens ? .07 : .29) : (height - screenHeight) / 2;
  const scale = .84 + reveal * .16;

  ctx.save();
  ctx.globalAlpha = reveal;
  ctx.translate(screenX + screenWidth / 2, screenY + screenHeight / 2 + (1 - reveal) * 42);
  ctx.scale(scale, scale);
  ctx.translate(-screenWidth / 2, -screenHeight / 2);
  ctx.shadowColor = 'rgba(0,0,0,.65)';
  ctx.shadowBlur = 42;
  ctx.shadowOffsetY = 22;
  ctx.fillStyle = '#111f39';
  ctx.beginPath();
  ctx.roundRect(-5, -5, screenWidth + 10, screenHeight + 10, 14);
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.beginPath();
  ctx.roundRect(0, 0, screenWidth, screenHeight, 8);
  ctx.clip();

  const drawScreen = (index) => {
    const image = sequenceScreens[index];
    if (isReadyImage(image)) ctx.drawImage(image, 0, 0, screenWidth, screenHeight);
  };
  const transitions = [[.34, .44], [.55, .65], [.76, .86]];
  const transitionIndex = transitions.findIndex(([start, end]) => frame >= start && frame < end);
  if (transitionIndex >= 0) {
    const [start, end] = transitions[transitionIndex];
    const wipe = smooth(start, end, frame);
    drawScreen(transitionIndex);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, screenWidth * wipe, screenHeight);
    ctx.clip();
    drawScreen(transitionIndex + 1);
    ctx.restore();
    ctx.fillStyle = 'rgba(251,191,36,.65)';
    ctx.fillRect(screenWidth * wipe - 1, 0, 2, screenHeight);
  } else {
    const index = frame < .34 ? 0 : frame < .55 ? 1 : frame < .76 ? 2 : 3;
    drawScreen(index);
  }
  ctx.restore();

  ctx.strokeStyle = 'rgba(251,191,36,.5)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(screenX - 5, screenY - 5, screenWidth + 10, screenHeight + 10, 14);
  ctx.stroke();
}

export default function ScrollStory() {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const loadedRef = useRef({ logo: null, screens: [], mobileScreens: [] });
  const progressRef = useRef(0);
  const lastFrameRef = useRef(-1);
  const [sceneIndex, setSceneIndex] = useState(0);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] });

  useEffect(() => {
    if (reduceMotion) return undefined;
    let cancelled = false;
    const mobileSources = mobileImages.filter(Boolean);
    const sources = [
      { source: logoLobo, type: 'logo' },
      ...images.map((source, imageIndex) => ({ source, type: 'desktop', imageIndex })),
      ...mobileSources.map((source, imageIndex) => ({ source, type: 'mobile', imageIndex })),
    ];
    const loaded = sources.map(({ source, type, imageIndex }) => {
      const image = new Image();
      image.onload = () => {
        if (cancelled) return;
        if (type === 'logo') loadedRef.current.logo = image;
        else if (type === 'desktop') loadedRef.current.screens[imageIndex] = image;
        else loadedRef.current.mobileScreens[imageIndex] = image;
        drawSequence(canvasRef.current, loadedRef.current, progressRef.current);
      };
      image.src = source;
      return image;
    });
    const observer = new ResizeObserver(() => drawSequence(canvasRef.current, loadedRef.current, progressRef.current));
    if (canvasRef.current) observer.observe(canvasRef.current);
    drawSequence(canvasRef.current, loadedRef.current, progressRef.current);
    return () => {
      cancelled = true;
      observer.disconnect();
      loaded.forEach((image) => { image.onload = null; });
    };
  }, [reduceMotion]);

  useMotionValueEvent(scrollYProgress, 'change', (value) => {
    if (reduceMotion || !canvasRef.current) return;
    progressRef.current = value;
    const nextScene = value < .25 ? 0 : value < .5 ? 1 : value < .75 ? 2 : 3;
    setSceneIndex((current) => current === nextScene ? current : nextScene);
    const frame = Math.round(clamp(value) * 160);
    if (frame === lastFrameRef.current) return;
    lastFrameRef.current = frame;
    drawSequence(canvasRef.current, loadedRef.current, value);
  });

  if (reduceMotion) {
    return (
      <section className="scroll-story story-static" aria-label="Recorrido de Clubs UNID">
        <div className="container story-static-layout">
          <div><span className="story-kicker">DEL SPLASH AL PORTAL</span><h2>Una comunidad en movimiento.</h2><p>Descubre el campus, encuentra actividades y participa desde el portal de Clubs UNID.</p></div>
          <picture>
            {mobileImages[3] && <source media="(max-width: 700px)" srcSet={mobileImages[3]} />}
            <img src={vistaPortal} alt="Portal real de Clubs UNID Campus Campeche" />
          </picture>
        </div>
      </section>
    );
  }

  const scene = scenes[sceneIndex];
  return (
    <section className="scroll-story" ref={sectionRef} aria-label="Recorrido visual de Clubs UNID">
      <div className="story-sticky">
        <canvas ref={canvasRef} className="story-canvas" aria-hidden="true" />
        <div className="container story-overlay">
          <div className="story-copy" key={sceneIndex} aria-live="polite">
            <span className="story-kicker">{scene.eyebrow}</span>
            <h2>{scene.title}</h2>
            <p>{scene.text}</p>
          </div>
          <div className="story-bottom"><span>CLUBS UNID / UNA COMUNIDAD EN MOVIMIENTO</span><span><ProgressDots total={4} active={sceneIndex} /><ArrowDown size={15} /></span></div>
        </div>
        <motion.div className="story-progress" style={{ scaleX: scrollYProgress }} />
      </div>
    </section>
  );
}
