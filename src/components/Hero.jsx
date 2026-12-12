import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import '../styles/hero.css';

const PERSONAS = [
  {
    id: 'engineer',
    index: '01',
    prefix: "I'm an",
    name: 'ENGINEER',
    role: 'LOGIC / DEVELOPMENT',
    image: '/assets/mascot-engineer.png',
    alt: 'Gautam as an engineer — character illustration with curly dark hair, round glasses, and oversized clothing',
    description:
      'I love solving technical problems, building software and exploring how intelligent systems can make things work better.',
  },
  {
    id: 'designer',
    index: '02',
    prefix: "I'm a",
    name: 'DESIGNER',
    role: 'CREATIVITY / DESIGN',
    image: '/assets/mascot-designer.png',
    alt: 'Gautam as a designer — character illustration with curly dark hair, round glasses, and oversized clothing',
    description:
      'I enjoy creative problem-solving, thoughtful interfaces and turning ideas into clean, meaningful digital experiences.',
  },
  {
    id: 'gautam',
    index: '03',
    prefix: "I'm",
    name: 'GAUTAM',
    role: 'THE PERSON BEHIND THE CODE',
    image: '/assets/mascot-gautam.png',
    alt: 'Gautam — the person behind the code, character illustration with curly dark hair, round glasses, and oversized clothing',
    description:
      "Curious by nature, always experimenting, learning and building. I believe there's always another idea worth exploring.",
  },
];

export default function Hero() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [flipPhase, setFlipPhase] = useState('idle'); // 'idle' | 'out' | 'in'
  const heroRef = useRef(null);
  const flipTimersRef = useRef([]);

  const current = PERSONAS[activeIndex];

  const clearFlipTimers = useCallback(() => {
    flipTimersRef.current.forEach((id) => clearTimeout(id));
    flipTimersRef.current = [];
  }, []);

  const handleCyclePersona = useCallback(() => {
    if (flipPhase !== 'idle') return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setActiveIndex((prev) => (prev + 1) % PERSONAS.length);
      return;
    }

    clearFlipTimers();
    setFlipPhase('out');

    const t1 = setTimeout(() => {
      setActiveIndex((prev) => (prev + 1) % PERSONAS.length);
      setFlipPhase('in');

      const t2 = setTimeout(() => {
        setFlipPhase('idle');
      }, 260);
      flipTimersRef.current.push(t2);
    }, 210);

    flipTimersRef.current.push(t1);
  }, [clearFlipTimers, flipPhase]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !heroRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.hero-backdrop__word', {
        y: 28,
        opacity: 0,
        duration: 0.75,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
      gsap.from('.hero-mascot-wrap', {
        y: 22,
        opacity: 0,
        duration: 0.8,
        delay: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
      gsap.from('.hero-info', {
        y: 16,
        opacity: 0,
        duration: 0.7,
        delay: 0.16,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });
    }, heroRef);

    return () => {
      ctx.revert();
      clearFlipTimers();
    };
  }, [clearFlipTimers]);

  return (
    <section ref={heroRef} id="hero" className="hero-section" aria-label="Meet Gautam">
      <h1 className="sr-only">Gautam — Engineer, Designer, and Developer</h1>

      <div className="hero-inner container">
        <div className="hero-composition">
          {/* Interactive Character Stage (Left / Centre) */}
          <div className="hero-stage-col">
            <button
              type="button"
              className={`hero-stage hero-stage--${current.id}`}
              onClick={handleCyclePersona}
              aria-label={`Currently showing ${current.name} (${current.role}). Click to switch to the next character.`}
            >
              {/* Layered architectural backdrop shapes using only palette tokens */}
              <div className="hero-backdrop" aria-hidden="true">
                <div className="hero-backdrop__shape" />
                <div className="hero-backdrop__ring" />
                <div key={current.id} className="hero-backdrop__type">
                  <span className="hero-backdrop__prefix">{current.prefix}</span>
                  <span className="hero-backdrop__word">{current.name}</span>
                </div>
              </div>

              {/* 3D Flip Character Frame */}
              <div className="hero-mascot-perspective">
                <div className={`hero-mascot-wrap hero-mascot-wrap--${flipPhase}`}>
                  <img
                    src={current.image}
                    alt={current.alt}
                    className="hero-mascot"
                    loading="eager"
                    decoding="async"
                  />
                </div>
              </div>

              {/* Integrated Grounding Baseline & Click Cue */}
              <div className="hero-stage__footer" aria-hidden="true">
                <span className="hero-stage__cue">CLICK CHARACTER TO SWITCH</span>
                <span className="hero-stage__pips">
                  {PERSONAS.map((persona, idx) => (
                    <span
                      key={persona.id}
                      className={`hero-stage__pip${idx === activeIndex ? ' is-active' : ''}`}
                    />
                  ))}
                </span>
              </div>
            </button>
          </div>

          {/* Right Editorial Information Panel */}
          <aside className="hero-info" aria-live="polite">
            <div key={current.id} className="hero-info__content">
              <div className="hero-info__meta">
                <span className="hero-info__index">{current.index} / 03</span>
                <span className="hero-info__role">{current.role}</span>
              </div>

              <h2 className="hero-info__heading">
                <span className="hero-info__prefix">{current.prefix}</span>{' '}
                <span className="hero-info__name">{current.name}.</span>
              </h2>

              <p className="hero-info__copy">{current.description}</p>
               <p className="hero-info__hint">
                Tap or click the character to cycle:{' '}
                <span className="hero-info__sequence">ENGINEER → DESIGNER → GAUTAM</span>
              </p>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
