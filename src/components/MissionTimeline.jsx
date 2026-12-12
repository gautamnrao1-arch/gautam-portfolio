import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { milestones } from '../data/milestones';
import '../styles/timeline.css';

gsap.registerPlugin(ScrollTrigger);

const WINDING_PATH_D =
  'M 100 0 C 100 50, 35 50, 35 100 C 35 180, 165 220, 165 300 C 165 380, 35 420, 35 500 C 35 580, 165 620, 165 700 C 165 780, 35 820, 35 900 C 35 950, 100 950, 100 1000';

const MILESTONE_Y_TARGETS = [100, 300, 500, 700, 900];

/**
 * Finds the normalized path-length fractions [0..1] where the SVG path
 * crosses each milestone's vertical coordinate.
 */
function computeStationFractions(pathEl, totalLength) {
  const samples = 240;
  const fractions = [];
  let targetIdx = 0;

  for (let i = 0; i <= samples && targetIdx < MILESTONE_Y_TARGETS.length; i += 1) {
    const frac = i / samples;
    const pt = pathEl.getPointAtLength(frac * totalLength);
    if (pt.y >= MILESTONE_Y_TARGETS[targetIdx]) {
      fractions.push(frac);
      targetIdx += 1;
    }
  }

  return fractions.length === MILESTONE_Y_TARGETS.length
    ? fractions
    : [0.12, 0.31, 0.5, 0.69, 0.88];
}

/**
 * Maps linear scroll progress [0..1] to path progress [0..1] with smooth
 * visual pauses at each milestone station.
 */
function mapScrollToPathProgress(scrollProgress, stationFractions) {
  const p = Math.max(0, Math.min(1, scrollProgress));
  const dwellHalf = 0.032;

  // Build piecewise segments: [scrollStart, scrollEnd, pathStart, pathEnd]
  const segments = [];
  let prevScroll = 0;
  let prevPath = 0;

  stationFractions.forEach((stationPath, idx) => {
    const stationScrollCenter = (idx + 0.5) / stationFractions.length;
    const dwellStart = Math.max(prevScroll + 0.01, stationScrollCenter - dwellHalf);
    const dwellEnd = Math.min(0.98, stationScrollCenter + dwellHalf);

    // Travel segment into the station
    segments.push([prevScroll, dwellStart, prevPath, stationPath]);
    // Pause (dwell) segment at the station
    segments.push([dwellStart, dwellEnd, stationPath, stationPath]);

    prevScroll = dwellEnd;
    prevPath = stationPath;
  });

  // Final travel segment to end of path
  segments.push([prevScroll, 1, prevPath, 1]);

  for (let i = 0; i < segments.length; i += 1) {
    const [s0, s1, p0, p1] = segments[i];
    if (p <= s1 || i === segments.length - 1) {
      if (s1 === s0 || p0 === p1) return p0;
      const t = Math.max(0, Math.min(1, (p - s0) / (s1 - s0)));
      // Smoothstep easing for natural acceleration/deceleration between stations
      const eased = t * t * (3 - 2 * t);
      return p0 + (p1 - p0) * eased;
    }
  }

  return p;
}

export default function MissionTimeline() {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const svgRef = useRef(null);
  const pathRef = useRef(null);
  const rocketRef = useRef(null);
  const mobileProgressRef = useRef(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      const pathEl = pathRef.current;
      const svgEl = svgRef.current;
      const trackEl = trackRef.current;
      const rocketEl = rocketRef.current;
      const mobileBarEl = mobileProgressRef.current;

      if (pathEl && svgEl && trackEl && rocketEl) {
        const totalLength = pathEl.getTotalLength();
        const stationFractions = computeStationFractions(pathEl, totalLength);

        gsap.set(pathEl, {
          strokeDasharray: totalLength,
          strokeDashoffset: totalLength,
        });

        const updateRocketAndPath = (scrollProgress) => {
          const pathProgress = mapScrollToPathProgress(scrollProgress, stationFractions);
          const isMobile = window.innerWidth <= 768;

          // Keep orange SVG trail synchronized with rocket progress
          pathEl.style.strokeDashoffset = `${totalLength * (1 - pathProgress)}`;

          if (isMobile) {
            const trackHeight = trackEl.offsetHeight;
            const y = pathProgress * trackHeight;
            rocketEl.style.left = '16px';
            rocketEl.style.top = `${y}px`;
            rocketEl.style.transform = 'translate(-50%, -50%) rotate(135deg)';

            if (mobileBarEl) {
              mobileBarEl.style.transform = `scaleY(${pathProgress})`;
            }
            return;
          }

          const dist = pathProgress * totalLength;
          const pt = pathEl.getPointAtLength(dist);
          const ptPrev = pathEl.getPointAtLength(Math.max(0, dist - 3));
          const ptNext = pathEl.getPointAtLength(Math.min(totalLength, dist + 3));

          const svgRect = svgEl.getBoundingClientRect();
          const trackRect = trackEl.getBoundingClientRect();

          // Convert SVG viewBox (200 x 1000) to track-relative pixel coordinates
          const offsetLeft = svgRect.left - trackRect.left;
          const px = offsetLeft + (pt.x / 200) * svgRect.width;
          const py = (pt.y / 1000) * svgRect.height;

          const dx = ((ptNext.x - ptPrev.x) / 200) * svgRect.width;
          const dy = ((ptNext.y - ptPrev.y) / 1000) * svgRect.height;
          // Nose cone in mission-rocket.png points top-right (-45deg), so +45 aligns to tangent
          const angle = Math.atan2(dy, dx) * (180 / Math.PI) + 45;

          rocketEl.style.left = `${px}px`;
          rocketEl.style.top = `${py}px`;
          rocketEl.style.transform = `translate(-50%, -50%) rotate(${angle.toFixed(2)}deg)`;
        };

        // Initial placement at start of timeline
        updateRocketAndPath(0);

        ScrollTrigger.create({
          trigger: trackEl,
          start: 'top 65%',
          end: 'bottom 60%',
          scrub: 0.45,
          onUpdate: (self) => {
            updateRocketAndPath(self.progress);
          },
          onRefresh: (self) => {
            updateRocketAndPath(self.progress);
          },
        });
      }

      const cards = gsap.utils.toArray('.timeline-card');
      cards.forEach((card) => {
        gsap.from(card, {
          y: 24,
          opacity: 0,
          duration: 0.65,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: card,
            start: 'top 86%',
            once: true,
          },
        });

        ScrollTrigger.create({
          trigger: card,
          start: 'top 62%',
          end: 'bottom 38%',
          toggleClass: { targets: card, className: 'is-active' },
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="mission-log"
      className="timeline-section section"
      aria-label="The Journey So Far"
    >
      <div className="container">
        <header className="timeline-header">
          <p className="section-label">02 / MISSION LOG</p>
          <h2 className="timeline-heading">THE JOURNEY SO FAR</h2>
          <p className="timeline-subtitle">Every milestone is another step forward.</p>
        </header>

        <div className="timeline-stage">
          <div ref={trackRef} className="timeline-track">
            {/* Mobile Vertical Progress Rail */}
            <div ref={mobileProgressRef} className="timeline-mobile-progress" aria-hidden="true" />

            {/* Winding Desktop SVG Path */}
            <div className="timeline-svg-wrap" aria-hidden="true">
              <svg
                ref={svgRef}
                className="timeline-svg"
                viewBox="0 0 200 1000"
                preserveAspectRatio="none"
                fill="none"
              >
                <path
                  d={WINDING_PATH_D}
                  className="timeline-svg__base"
                  vectorEffect="non-scaling-stroke"
                />
                <path
                  ref={pathRef}
                  d={WINDING_PATH_D}
                  className="timeline-svg__progress"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            </div>

            {/* Scroll-Driven Rocket Traveling Along the Path */}
            <div ref={rocketRef} className="timeline-rocket-traveler" aria-hidden="true">
              <span className="timeline-rocket-traveler__halo" />
              <img
                src="/assets/mission-rocket.png"
                alt=""
                className="timeline-rocket-traveler__img"
                loading="lazy"
                decoding="async"
              />
            </div>

            <ol className="timeline-list">
              {milestones.map((milestone, idx) => {
                const side = idx % 2 === 0 ? 'left' : 'right';

                return (
                  <li key={milestone.id} className={`timeline-item timeline-item--${side}`}>
                    <article className="timeline-card">
                      <div className="timeline-card__top">
                        <span className="timeline-card__number">{milestone.number}</span>
                        {milestone.tag && (
                          <span className="timeline-card__tag">{milestone.tag}</span>
                        )}
                      </div>

                      <h3 className="timeline-card__title">{milestone.title}</h3>

                      {milestone.date && (
                        <p className="timeline-card__date">{milestone.date}</p>
                      )}

                      <p className="timeline-card__description">{milestone.description}</p>

                      {milestone.highlight && (
                        <p className="timeline-card__highlight">{milestone.highlight}</p>
                      )}
                    </article>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
