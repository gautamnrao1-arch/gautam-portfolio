import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Copy, ExternalLink } from 'lucide-react';
import { socialLinks } from '../data/socialLinks';
import '../styles/console.css';

export default function ContactConsole() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedItem, setSelectedItem] = useState(null);
  const [copied, setCopied] = useState(false);
  const [pressedControl, setPressedControl] = useState(null);

  const pressTimeoutRef = useRef(null);
  const copyTimeoutRef = useRef(null);

  const triggerPressFeedback = useCallback((controlName) => {
    setPressedControl(controlName);
    if (pressTimeoutRef.current) {
      clearTimeout(pressTimeoutRef.current);
    }
    pressTimeoutRef.current = setTimeout(() => {
      setPressedControl(null);
    }, 160);
  }, []);

  const handleCopyEmail = useCallback(async (email) => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      if (copyTimeoutRef.current) {
        clearTimeout(copyTimeoutRef.current);
      }
      copyTimeoutRef.current = setTimeout(() => {
        setCopied(false);
      }, 2200);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  }, []);

  const handleUp = useCallback(() => {
    triggerPressFeedback('up');
    if (selectedItem) return;
    setActiveIndex((prev) => (prev - 1 + socialLinks.length) % socialLinks.length);
  }, [selectedItem, triggerPressFeedback]);

  const handleDown = useCallback(() => {
    triggerPressFeedback('down');
    if (selectedItem) return;
    setActiveIndex((prev) => (prev + 1) % socialLinks.length);
  }, [selectedItem, triggerPressFeedback]);

  const handleLeft = useCallback(() => {
    triggerPressFeedback('left');
    if (selectedItem) {
      setSelectedItem(null);
      setCopied(false);
    }
  }, [selectedItem, triggerPressFeedback]);

  const handleRight = useCallback(() => {
    triggerPressFeedback('right');
    if (!selectedItem) {
      setSelectedItem(socialLinks[activeIndex]);
      setCopied(false);
    }
  }, [activeIndex, selectedItem, triggerPressFeedback]);

  const handleSelect = useCallback(() => {
    triggerPressFeedback('a');
    if (!selectedItem) {
      setSelectedItem(socialLinks[activeIndex]);
      setCopied(false);
      return;
    }

    if (selectedItem.type === 'email') {
      handleCopyEmail(selectedItem.handle);
    } else if (selectedItem.url) {
      window.open(selectedItem.url, '_blank', 'noopener,noreferrer');
    }
  }, [activeIndex, handleCopyEmail, selectedItem, triggerPressFeedback]);

  const handleBack = useCallback(() => {
    triggerPressFeedback('b');
    if (selectedItem) {
      setSelectedItem(null);
      setCopied(false);
    }
  }, [selectedItem, triggerPressFeedback]);

  const handleKeyDown = useCallback(
    (event) => {
      if (event.key === 'ArrowUp') {
        event.preventDefault();
        handleUp();
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        handleDown();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        handleLeft();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        handleRight();
      } else if (event.key === 'Enter') {
        const tag = event.target.tagName;
        if (tag === 'A' || tag === 'BUTTON') {
          return;
        }
        event.preventDefault();
        handleSelect();
      } else if (event.key === 'Escape') {
        event.preventDefault();
        handleBack();
      }
    },
    [handleBack, handleDown, handleLeft, handleRight, handleSelect, handleUp]
  );

  useEffect(() => {
    return () => {
      if (pressTimeoutRef.current) clearTimeout(pressTimeoutRef.current);
      if (copyTimeoutRef.current) clearTimeout(copyTimeoutRef.current);
    };
  }, []);

  return (
    <section
      id="contact"
      className="console-section section"
      aria-label="Let's Connect"
    >
      <div className="container">
        <header className="console-header">
          <p className="section-label">05 / LET&apos;S CONNECT</p>
          <h2 className="console-heading">LET&apos;S CONNECT.</h2>
          <p className="console-subtitle">
            Every good collaboration starts with a conversation.
          </p>
        </header>

        <div className="console-stage">
          {/* Prominent 2D Handheld Console */}
          <div
            className="console-device"
            tabIndex={0}
            role="application"
            aria-label="Interactive retro handheld console. Use arrow keys or the D-pad to navigate, Enter or A to select, Escape or B to go back."
            onKeyDown={handleKeyDown}
          >
            <img
              src="/assets/contact-console.png"
              alt="Retro cream handheld gaming console with charcoal D-pad, orange A and B buttons, and green monochrome screen"
              className="console-device__img"
              loading="lazy"
              decoding="async"
            />

            {/* Integrated Retro Green Monochrome LCD Screen */}
            <div className="console-lcd" aria-live="polite">
              <div className="console-lcd__scanlines" aria-hidden="true" />

              <div className="console-lcd__topbar">
                <span>GAUTAM OS</span>
                <span className="console-lcd__battery" aria-hidden="true">
                  [|||]
                </span>
              </div>

              {!selectedItem ? (
                <div className="console-lcd__body console-lcd__body--menu">
                  <ul className="console-lcd__menu" aria-label="Connect options">
                    {socialLinks.map((item, idx) => {
                      const isActive = idx === activeIndex;
                      return (
                        <li
                          key={item.id}
                          className={`console-lcd__option${isActive ? ' is-selected' : ''}`}
                        >
                          <button
                            type="button"
                            className="console-lcd__option-btn"
                            aria-current={isActive ? 'true' : undefined}
                            onClick={() => {
                              setActiveIndex(idx);
                              setSelectedItem(item);
                              setCopied(false);
                              triggerPressFeedback('a');
                            }}
                          >
                            <span className="console-lcd__cursor" aria-hidden="true">
                              {isActive ? '▶' : ' '}
                            </span>
                            <span>
                              {item.code} {item.label}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                  <p className="console-lcd__footer-hint">D-PAD / ARROWS • PRESS A</p>
                </div>
              ) : (
                <div className="console-lcd__body console-lcd__body--detail">
                  <div className="console-lcd__detail-header">
                    <span>
                      {selectedItem.code} // {selectedItem.label}
                    </span>
                  </div>

                  <p className="console-lcd__handle">{selectedItem.handle}</p>
                  <p className="console-lcd__desc">{selectedItem.description}</p>

                  <div className="console-lcd__actions">
                    {selectedItem.type === 'email' ? (
                      <button
                        type="button"
                        className="console-lcd__action-btn"
                        onClick={() => handleCopyEmail(selectedItem.handle)}
                      >
                        {copied ? (
                          <>
                            <Check size={12} aria-hidden="true" />
                            <span>COPIED</span>
                          </>
                        ) : (
                          <>
                            <Copy size={12} aria-hidden="true" />
                            <span>COPY EMAIL</span>
                          </>
                        )}
                      </button>
                    ) : (
                      <a
                        href={selectedItem.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="console-lcd__action-btn"
                      >
                        <span>{selectedItem.actionLabel}</span>
                        <ExternalLink size={12} aria-hidden="true" />
                      </a>
                    )}
                  </div>

                  <p className="console-lcd__footer-hint">A: OPEN • B / ←: BACK</p>
                </div>
              )}
            </div>

            {/* Transparent Hardware Hit Areas Aligned to Illustrated Controls */}
            <button
              type="button"
              className={`console-hotspot console-hotspot--up${
                pressedControl === 'up' ? ' is-pressed' : ''
              }`}
              onClick={handleUp}
              aria-label="D-Pad Up: Previous menu option"
              title="Up"
            />
            <button
              type="button"
              className={`console-hotspot console-hotspot--down${
                pressedControl === 'down' ? ' is-pressed' : ''
              }`}
              onClick={handleDown}
              aria-label="D-Pad Down: Next menu option"
              title="Down"
            />
            <button
              type="button"
              className={`console-hotspot console-hotspot--left${
                pressedControl === 'left' ? ' is-pressed' : ''
              }`}
              onClick={handleLeft}
              aria-label="D-Pad Left: Go back"
              title="Left / Back"
            />
            <button
              type="button"
              className={`console-hotspot console-hotspot--right${
                pressedControl === 'right' ? ' is-pressed' : ''
              }`}
              onClick={handleRight}
              aria-label="D-Pad Right: Select option"
              title="Right / Select"
            />
            <button
              type="button"
              className={`console-hotspot console-hotspot--b${
                pressedControl === 'b' ? ' is-pressed' : ''
              }`}
              onClick={handleBack}
              aria-label="B Button: Go back"
              title="B — Back"
            />
            <button
              type="button"
              className={`console-hotspot console-hotspot--a${
                pressedControl === 'a' ? ' is-pressed' : ''
              }`}
              onClick={handleSelect}
              aria-label="A Button: Select option"
              title="A — Select"
            />
          </div>

          {/* Minimal Editorial Hint Below Console (No External Buttons) */}
          <p className="console-caption">
            TAP OR CLICK THE CONSOLE&apos;S D-PAD &amp; A/B BUTTONS — OR FOCUS &amp; USE ARROW KEYS, ENTER &amp; ESC.
          </p>
        </div>
      </div>
    </section>
  );
}
