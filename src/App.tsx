import * as React from 'react';
import { ArrowUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Navbar } from '@/src/components/Navbar';
import { HeroSection } from '@/src/components/HeroSection';
import { JourneyDialog } from '@/src/components/JourneyDialog';
import {
  ScrollytellingCanvas,
  smoothScrollTo,
} from '@/src/components/ScrollytellingCanvas';

export default function App() {
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [scrollFraction, setScrollFraction] = React.useState(0);

  const handleProgressChange = React.useCallback((fraction: number) => {
    setScrollFraction((prev) => (Math.abs(prev - fraction) < 0.005 ? prev : fraction));
  }, []);

  const handleSelectMenu = () => {
    const maxScroll = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight,
    );
    smoothScrollTo(maxScroll, 1.5);
  };

  const handleBeginJourney = () => {
    setDialogOpen(true);
  };

  const handleScrollToTop = () => {
    smoothScrollTo(0, 1.5);
  };

  const isMenuActive = scrollFraction >= 0.8;
  const showScrollTop = scrollFraction > 0.12;

  return (
    <div className="relative min-h-[500vh] h-[500vh] w-full bg-black text-foreground overflow-x-clip">
      <ScrollytellingCanvas onProgressChange={handleProgressChange} />

      <Navbar
        isMenuActive={isMenuActive}
        onGoHome={handleScrollToTop}
        onSelectMenu={handleSelectMenu}
      />

      <main className="relative z-10 h-[500vh] flex flex-col justify-between">
        <HeroSection onBeginJourney={handleBeginJourney} />

        <section
          id="studio"
          className="min-h-screen flex flex-col items-center justify-center text-center px-6"
        >
          <span className="text-[11px] uppercase tracking-[0.28em] text-white/80 drop-shadow-[0_1px_8px_rgba(0,0,0,0.75)] mb-4">
            01 / Studio
          </span>
          <h2
            className="text-4xl sm:text-6xl md:text-7xl leading-[0.98] tracking-[-1.8px] max-w-4xl font-normal text-white drop-shadow-[0_2px_18px_rgba(0,0,0,0.55)] text-balance"
            style={{ fontFamily: "'Instrument Serif', serif" }}
          >
            Crafted for <em className="italic glossy-text">quiet intensity.</em>
          </h2>
          <p className="text-white/90 text-base sm:text-lg max-w-xl mt-6 leading-relaxed drop-shadow-[0_1px_12px_rgba(0,0,0,0.75)]">
            Every frame unfolds at the pace of your intent—zero clutter, zero
            visual noise, only pure atmospheric focus.
          </p>
        </section>

        <section
          id="about"
          className="min-h-screen flex flex-col items-center justify-center text-center px-6"
        >
          <span className="text-[11px] uppercase tracking-[0.28em] text-white/80 drop-shadow-[0_1px_8px_rgba(0,0,0,0.75)] mb-4">
            02 / Philosophy
          </span>
          <h2
            className="text-4xl sm:text-6xl md:text-7xl leading-[0.98] tracking-[-1.8px] max-w-4xl font-normal text-white drop-shadow-[0_2px_18px_rgba(0,0,0,0.55)] text-balance"
            style={{ fontFamily: "'Instrument Serif', serif" }}
          >
            Motion driven by <em className="italic glossy-text">presence.</em>
          </h2>
          <p className="text-white/90 text-base sm:text-lg max-w-xl mt-6 leading-relaxed drop-shadow-[0_1px_12px_rgba(0,0,0,0.75)]">
            Precision canvas rendering and subtle spatial parallax turn static
            scroll into a tactile cinematic sequence.
          </p>
        </section>

        <section
          id="arrival"
          className="min-h-screen flex flex-col items-center justify-center text-center px-6"
        >
          <span className="text-[11px] uppercase tracking-[0.28em] text-white/80 drop-shadow-[0_1px_8px_rgba(0,0,0,0.75)] mb-4">
            03 / Arrival
          </span>
          <h2
            className="text-4xl sm:text-6xl md:text-7xl leading-[0.98] tracking-[-1.8px] max-w-4xl font-normal text-white drop-shadow-[0_2px_18px_rgba(0,0,0,0.55)] text-balance"
            style={{ fontFamily: "'Instrument Serif', serif" }}
          >
            Step into <em className="italic glossy-text">your space.</em>
          </h2>
          <p className="text-white/90 text-base sm:text-lg max-w-xl mt-6 leading-relaxed drop-shadow-[0_1px_12px_rgba(0,0,0,0.75)]">
            Request early access to Velorah or return to the opening frame.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Button
              type="button"
              variant="ghost"
              onClick={handleBeginJourney}
              className="liquid-glass rounded-full h-auto px-10 py-4 text-sm font-normal text-foreground hover:bg-transparent hover:text-foreground hover:scale-[1.03] active:scale-[0.99] transition-transform duration-200 cursor-pointer whitespace-nowrap"
            >
              Book Table
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={handleScrollToTop}
              className="rounded-full h-auto px-8 py-4 text-sm font-normal text-muted-foreground border border-white/15 bg-black/50 backdrop-blur-sm hover:bg-white/10 hover:text-foreground transition-colors duration-200 cursor-pointer whitespace-nowrap"
            >
              <ArrowUp className="size-4 mr-1.5" />
              Scroll to Top
            </Button>
          </div>
        </section>
      </main>

      {/* Fixed GSAP ScrollToPlugin back-to-top button */}
      <div className="fixed bottom-6 right-6 z-20">
        <Button
          type="button"
          variant="ghost"
          aria-label="Scroll to Top"
          onClick={handleScrollToTop}
          className={`liquid-glass rounded-full h-10 px-4 text-xs font-normal text-foreground hover:bg-transparent hover:text-foreground hover:scale-[1.03] transition-all duration-300 cursor-pointer ${
            showScrollTop
              ? 'opacity-100 translate-y-0 pointer-events-auto'
              : 'opacity-0 translate-y-3 pointer-events-none'
          }`}
        >
          <ArrowUp className="size-3.5 mr-1.5" />
          Top
        </Button>
      </div>

      <JourneyDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      />
    </div>
  );
}
