import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, useScroll } from 'framer-motion';
import { motion } from './components/ContentMotion';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
import BackgroundParticles from './components/BackgroundParticles';
import PageMetadata from './components/PageMetadata';

// Pages
import Home from './pages/Home';
import About from './pages/About';
import Experience from './pages/Experience';
import Projects from './pages/Projects';
import ProjectDetail from './pages/ProjectDetail';
import Expertise from './pages/Expertise';
import Media from './pages/Media';
import Contact from './pages/Contact';
import NotFound from './pages/NotFound';

const PageTransition = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, y: 15 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -15 }}
    transition={{ duration: 0.4, ease: "easeOut" }}
  >
    {children}
  </motion.div>
);

const AnimatedRoutes = () => {
  const location = useLocation();
  const transitionKey = /^\/(deneyim|medya)(\/|$)/.test(location.pathname) ? location.pathname.split('/')[1] : location.pathname;
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={transitionKey}>
        <Route path="/" element={<PageTransition><Home /></PageTransition>} />
        <Route path="/hakkimda" element={<PageTransition><About /></PageTransition>} />
        <Route path="/deneyim" element={<PageTransition><Experience /></PageTransition>} />
        <Route path="/deneyim/egitim" element={<PageTransition><Experience /></PageTransition>} />
        <Route path="/deneyim/liderlik" element={<PageTransition><Experience /></PageTransition>} />
        <Route path="/projeler" element={<PageTransition><Projects /></PageTransition>} />
        <Route path="/projeler/:id" element={<PageTransition><ProjectDetail /></PageTransition>} />
        <Route path="/uzmanlik" element={<PageTransition><Expertise /></PageTransition>} />
        <Route path="/medya" element={<PageTransition><Media /></PageTransition>} />
        <Route path="/medya/basarilar" element={<PageTransition><Media /></PageTransition>} />
        <Route path="/medya/sertifikalar" element={<PageTransition><Media /></PageTransition>} />
        <Route path="/iletisim" element={<PageTransition><Contact /></PageTransition>} />
        <Route path="*" element={<PageTransition><NotFound /></PageTransition>} />
      </Routes>
    </AnimatePresence>
  );
};

export const AppContent = () => {
  const { scrollYProgress } = useScroll();

  return (
    <>
      <PageMetadata />
      <motion.div className="scroll-progress" style={{ scaleX: scrollYProgress }} />
      <ScrollToTop />
      
      <div className="ambient-bg">
        <BackgroundParticles />
      </div>
      
      <div className="page-container">
        <Navbar />
        <main className="main-content">
          <AnimatedRoutes />
        </main>
        <Footer />
      </div>
    </>
  );
};

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
