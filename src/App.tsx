import { useState } from "react";
import { motion } from "motion/react";
import { ThemeProvider } from "./components/theme-provider";
import { TooltipProvider } from "./components/ui/tooltip";
import { Bento } from "./components/bento";
import { Footer } from "./components/footer";
import { LoadingScreen } from "./components/LoadingScreen";
import { ScrollZoomBackground } from "./components/scroll-zoom-background";
import { BottomScrollBlur } from "./components/bottom-scroll-blur";
import { GrainOverlay } from "./components/grain-overlay";
import "./index.css";

function App() {
  const [revealed, setRevealed] = useState(false);

  return (
    <ThemeProvider defaultTheme="dark">
      <TooltipProvider>
        {/* Persistent background — visible from first paint, continues
            unbroken from the loading intro into the revealed site. */}
        <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
          <ScrollZoomBackground />
        </div>
        <div className="fixed inset-0 -z-10 bg-background/55 pointer-events-none" />
        <GrainOverlay />
        <BottomScrollBlur />

        <LoadingScreen onReveal={() => setRevealed(true)} />

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: revealed ? 1 : 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <main className="w-full pt-4 sm:pt-6">
            <Bento revealed={revealed} />
            <Footer />
          </main>
        </motion.div>
      </TooltipProvider>
    </ThemeProvider>
  );
}

export default App;
