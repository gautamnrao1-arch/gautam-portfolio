import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Image as ImageIcon } from 'lucide-react';
import { projects } from '../data/projects';
import '../styles/projects.css';

gsap.registerPlugin(ScrollTrigger);

export default function Projects() {
  const sectionRef = useRef(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray('.project-spread');
      items.forEach((item) => {
        gsap.from(item, {
          y: 28,
          opacity: 0,
          duration: 0.7,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: item,
            start: 'top 86%',
            once: true,
          },
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="projects-section section"
      aria-label="Selected Work"
    >
      <div className="container">
        <header className="projects-header">
          <p className="section-label">03 / SELECTED WORK</p>
          <h2 className="projects-heading">THINGS I&apos;VE BROUGHT TO LIFE.</h2>
          <p className="projects-subtitle">
            A collection of experiments, engineering challenges and ideas turned into working
            projects.
          </p>
        </header>

        <div className="projects-list">
          {projects.map((project, index) => {
            const isReversed = index % 2 === 1;
            const hasLinks = Boolean(project.githubUrl || project.liveUrl);

            return (
              <article
                key={project.id}
                className={`project-spread${isReversed ? ' project-spread--reversed' : ''}`}
              >
                <div className="project-spread__info">
                  <div className="project-spread__meta">
                    <span className="project-spread__number">{project.number}</span>
                    <span className="project-spread__category">{project.category}</span>
                  </div>

                  <h3 className="project-spread__title">{project.title}</h3>

                  <p className="project-spread__description">{project.description}</p>

                  {project.contribution && (
                    <div className="project-spread__contribution">
                      <span className="project-spread__sublabel">CONTRIBUTION</span>
                      <p>{project.contribution}</p>
                    </div>
                  )}

                  <ul className="project-spread__tech" aria-label="Technologies used">
                    {project.technologies.map((tech) => (
                      <li key={tech} className="project-spread__tech-tag">
                        {tech}
                      </li>
                    ))}
                  </ul>

                  {hasLinks && (
                    <div className="project-spread__links">
                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="project-spread__link"
                        >
                          <span>GITHUB</span>
                          <ArrowUpRight size={15} aria-hidden="true" />
                        </a>
                      )}
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="project-spread__link"
                        >
                          <span>LIVE DEMO</span>
                          <ArrowUpRight size={15} aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  )}
                </div>

                <div className="project-spread__media">
                  <div
                    className="project-spread__frame"
                    style={{ aspectRatio: project.aspect || '16 / 10' }}
                  >
                    {project.screenshot ? (
                      <img
                        src={project.screenshot}
                        alt={project.screenshotAlt || `${project.title} screenshot`}
                        className="project-spread__img"
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (
                      <div className="project-spread__placeholder">
                        <div className="project-spread__placeholder-top">
                          <span>FRAME {project.number}</span>
                          <span>{project.category}</span>
                        </div>
                        <div className="project-spread__placeholder-center">
                          <ImageIcon size={20} strokeWidth={1.5} aria-hidden="true" />
                          <span>SCREENSHOT TO BE ADDED</span>
                          <span className="project-spread__placeholder-hint">
                            src/data/projects.js → screenshot
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
