import { Button } from '@/components/ui/button';

interface HeroSectionProps {
  onBeginJourney: () => void;
}

export function HeroSection({ onBeginJourney }: HeroSectionProps) {
  return (
    <section
      id="home"
      className="relative z-10 min-h-screen flex flex-col items-center justify-center text-center px-6 pt-16 sm:pt-20"
    >
      <h1
        className="text-5xl sm:text-7xl md:text-8xl leading-[0.95] tracking-[-2.46px] max-w-7xl font-normal text-white drop-shadow-[0_2px_18px_rgba(0,0,0,0.55)] text-balance animate-fade-rise"
        style={{ fontFamily: "'Instrument Serif', serif" }}
      >
        Where <em className="italic glossy-text">dreams</em> rise{' '}
        <em className="italic glossy-text">through the silence.</em>
      </h1>

      <p className="text-white/90 text-base sm:text-lg max-w-2xl mt-8 leading-relaxed drop-shadow-[0_1px_12px_rgba(0,0,0,0.75)] animate-fade-rise-delay">
        We&apos;re designing tools for deep thinkers, bold creators, and quiet
        rebels. Amid the chaos, we build digital spaces for sharp focus and
        inspired work.
      </p>

      <Button
        type="button"
        variant="ghost"
        onClick={onBeginJourney}
        className="liquid-glass rounded-full h-auto px-14 py-5 text-base font-normal text-foreground mt-12 hover:bg-transparent hover:text-foreground hover:scale-[1.03] active:scale-[0.99] transition-transform duration-200 cursor-pointer whitespace-nowrap animate-fade-rise-delay-2"
      >
        Book Table
      </Button>
    </section>
  );
}
