import Hero from './components/Hero';
import MissionTimeline from './components/MissionTimeline';
import Projects from './components/Projects';
import Services from './components/Services';
import ContactConsole from './components/ContactConsole';
import Footer from './components/Footer';

export default function App() {
  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <main id="main-content">
        <Hero />
        <MissionTimeline />
        <Projects />
        <Services />
        <ContactConsole />
      </main>
      <Footer />
    </>
  );
}
