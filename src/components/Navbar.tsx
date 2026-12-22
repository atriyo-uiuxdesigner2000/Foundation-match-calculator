import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useMyShade } from '../context/MyShadeContext';

export function Navbar() {
  const { pathname } = useLocation();
  const { myShade } = useMyShade();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isMatcher = pathname === '/' || pathname.startsWith('/match/');
  const isCharts = pathname.startsWith('/compare/');
  const isBrands = pathname === '/brands';
  const isMyShade = pathname === '/my-shade';

  const navLinks = [
    { label: 'Matcher', to: '/', active: isMatcher },
    {
      label: 'Brand Charts',
      to: '/compare/mac-studio-fix-vs-maybelline-fit-me',
      active: isCharts,
    },
    { label: 'All Brands', to: '/brands', active: isBrands },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#E7E3DC] bg-[#FAF9F7]/95 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:h-16 sm:px-6 md:gap-6 lg:gap-8">
        <Link
          to="/"
          onClick={() => setMobileMenuOpen(false)}
          className="group flex min-w-0 flex-col leading-tight"
        >
          <span className="truncate text-[10px] font-medium text-[#6E6861] sm:text-[11px]">
            Foundation Match Calculator
          </span>
        </Link>

        {/* Tablet (md+) & Desktop Single-Row Nav */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center text-sm font-medium text-[#5C5751] md:flex md:gap-5 lg:gap-7"
        >
          {navLinks.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              className={`border-b-2 py-1 whitespace-nowrap shrink-0 transition-colors ${
                link.active
                  ? 'border-[#7C2D3E] text-[#1A1816]'
                  : 'border-transparent hover:border-[#D5CFC6] hover:text-[#1A1816]'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Right Actions: My Shade Pill + Mobile/Small-Tablet Menu Toggle */}
        <div className="flex shrink-0 items-center gap-2">
          <Link
            to="/my-shade"
            onClick={() => setMobileMenuOpen(false)}
            className={`inline-flex min-h-[38px] items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 sm:px-4 sm:text-sm ${
              isMyShade
                ? 'bg-[#7C2D3E] text-white'
                : 'bg-[#1A1816] text-[#FAF9F7] hover:bg-[#332F2B]'
            }`}
          >
            {myShade && (
              <span
                className="h-3 w-3 shrink-0 rounded-full border border-white/50"
                style={{ backgroundColor: myShade.hex }}
                aria-hidden="true"
              />
            )}
            <span>My Shade</span>
          </Link>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-tablet-nav"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E7E3DC] bg-white text-[#1A1816] transition-colors hover:bg-[#F4F2EE] md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile & Small-Tablet Collapsible Navigation Panel */}
      {mobileMenuOpen && (
        <nav
          id="mobile-tablet-nav"
          aria-label="Mobile navigation"
          className="border-t border-[#E7E3DC] bg-[#FAF9F7] px-4 py-2 sm:px-6 md:hidden"
        >
          <div className="flex flex-col divide-y divide-[#EFECE6]">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                to={link.to}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex min-h-[44px] items-center justify-between py-2.5 text-sm font-medium transition-colors ${
                  link.active ? 'text-[#7C2D3E]' : 'text-[#1A1816] hover:text-[#7C2D3E]'
                }`}
              >
                <span>{link.label}</span>
                {link.active && (
                  <span className="text-xs font-semibold text-[#7C2D3E]">Active</span>
                )}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
