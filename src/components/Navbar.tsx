export type NavItem = 'Menu';

interface NavbarProps {
  isMenuActive: boolean;
  onGoHome: () => void;
  onSelectMenu: () => void;
}

export function Navbar({
  isMenuActive,
  onGoHome,
  onSelectMenu,
}: NavbarProps) {
  return (
    <header className="fixed top-0 left-0 right-0 z-30 w-full bg-gradient-to-b from-black/80 via-black/40 to-transparent">
      <nav
        aria-label="Primary"
        className="w-full flex flex-row items-center justify-between gap-8 px-6 sm:px-10 py-6"
      >
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            onGoHome();
          }}
          className="text-3xl sm:text-4xl tracking-tight text-foreground whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 rounded-sm"
          style={{ fontFamily: "'Instrument Serif', serif" }}
        >
          Velorah<sup className="text-sm">®</sup>
        </a>

        <div className="flex items-center">
          <a
            href="#arrival"
            aria-current={isMenuActive ? 'page' : undefined}
            onClick={(e) => {
              e.preventDefault();
              onSelectMenu();
            }}
            className={`text-lg sm:text-xl font-medium tracking-wide transition-all duration-200 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 rounded-sm ${
              isMenuActive
                ? 'text-white drop-shadow-[0_2px_12px_rgba(255,255,255,0.45)]'
                : 'glossy-text hover:brightness-110'
            }`}
          >
            Menu
          </a>
        </div>
      </nav>
    </header>
  );
}
