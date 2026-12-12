import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDownRight } from 'lucide-react';
import { services } from '../data/services';
import '../styles/services.css';

gsap.registerPlugin(ScrollTrigger);

export default function Services() {
  const sectionRef = useRef(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.service-item', {
        y: 22,
        opacity: 0,
        duration: 0.65,
        stagger: 0.1,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.services-grid',
          start: 'top 84%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="services"
      className="services-section section"
      aria-label="What I Bring to the Table"
    >
      <div className="container">
        <header className="services-header">
          <p className="section-label">04 / SERVICES</p>
          <h2 className="services-heading">WHAT I BRING TO THE TABLE.</h2>
          <p className="services-subtitle">
            From digital experiences to intelligent applications, I enjoy turning ideas into
            functional solutions.
          </p>
        </header>

        <div className="services-grid">
          {services.map((service) => (
            <article key={service.id} className="service-item">
              <span className="service-item__number" aria-hidden="true">
                {service.number}
              </span>
              <h3 className="service-item__title">{service.title}</h3>
              <p className="service-item__description">{service.description}</p>
            </article>
          ))}
        </div>

        <div className="services-cta">
          <p className="services-cta__eyebrow">HAVE AN IDEA?</p>
          <a href="#contact" className="services-cta__link">
            <span>LET&apos;S MAKE IT WORK.</span>
            <ArrowDownRight size={24} strokeWidth={2} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
