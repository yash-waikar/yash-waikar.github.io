import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { ThemeProvider } from "./components/theme-provider";
import { TooltipProvider } from "./components/ui/tooltip";
import { Navbar } from "./components/navbar";
import { Bento } from "./components/bento";
import { Footer } from "./components/footer";
import { LoadingScreen } from "./components/LoadingScreen";
import { ScrollZoomBackground } from "./components/scroll-zoom-background";
import { BottomScrollBlur } from "./components/bottom-scroll-blur";
import "./index.css";

const SECTIONS = ["home", "about", "projects", "experience"];

function App() {
  const [activeSection, setActiveSection] = useState("home");
  const [revealed, setRevealed] = useState(false);

  // Most tiles share the first screen, so the active link follows whichever
  // section has scrolled past a line near the top, and stays "home" at the top.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      if (window.scrollY < 24) {
        setActiveSection("home");
        return;
      }
      const line = window.innerHeight * 0.3;
      let current = "home";
      for (const id of SECTIONS) {
        const element = document.getElementById(id);
        if (element && element.getBoundingClientRect().top <= line) current = id;
      }
      setActiveSection(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const scrollToSection = (id: string) => {
    if (id === "home") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <ThemeProvider defaultTheme="dark">
      <TooltipProvider>
        {/* Persistent background — visible from first paint, continues
            unbroken from the loading intro into the revealed site. */}
        <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
          <ScrollZoomBackground />
        </div>
        <div className="fixed inset-0 -z-10 bg-background/55 pointer-events-none" />
        <BottomScrollBlur />

        <LoadingScreen onReveal={() => setRevealed(true)} />

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: revealed ? 1 : 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <Navbar activeSection={activeSection} onNavClick={scrollToSection} />

          <main className="w-full pt-24 sm:pt-28">
            <Bento revealed={revealed} />
            <Footer />
          </main>
        </motion.div>
      </TooltipProvider>
    </ThemeProvider>
  );
}

export default App;
