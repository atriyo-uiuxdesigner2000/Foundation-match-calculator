import { Link, useLocation } from 'react-router-dom';
import { useMyShade } from '../context/MyShadeContext';

export function Navbar() {
  const { pathname } = useLocation();
  const { myShade } = useMyShade();

  const isMatcher = pathname === '/' || pathname.startsWith('/match/');
  const isCharts = pathname.startsWith('/compare/');
  const isBrands = pathname === '/brands';
  const isMyShade = pathname === '/my-shade';

  return (
    <header className="sticky top-0 z-40 border-b border-[#E7E3DC] bg-[#FAF9F7]/95 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:h-16 sm:gap-8 sm:px-6">
        <Link
          to="/"
          className="font-display text-sm font-semibold tracking-tight text-[#1A1816] transition-colors hover:text-[#7C2D3E] whitespace-nowrap shrink-0 truncate max-w-[165px] sm:max-w-none sm:text-xl"
        >
          Foundation Match Calculator
        </Link>

        <nav
          aria-label="Primary navigation"
          className="flex items-center gap-3 overflow-x-auto no-scrollbar text-xs font-medium text-[#5C5751] sm:gap-7 sm:text-sm"
        >
          <Link
            to="/"
            className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 ${
              isMatcher
                ? 'border-[#7C2D3E] text-[#1A1816]'
                : 'border-transparent hover:text-[#1A1816] hover:border-[#D5CFC6]'
            }`}
          >
            Matcher
          </Link>
          <Link
            to="/compare/mac-studio-fix-vs-maybelline-fit-me"
            className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 ${
              isCharts
                ? 'border-[#7C2D3E] text-[#1A1816]'
                : 'border-transparent hover:text-[#1A1816] hover:border-[#D5CFC6]'
            }`}
          >
            Brand Charts
          </Link>
          <Link
            to="/brands"
            className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 ${
              isBrands
                ? 'border-[#7C2D3E] text-[#1A1816]'
                : 'border-transparent hover:text-[#1A1816] hover:border-[#D5CFC6]'
            }`}
          >
            All Brands
          </Link>
        </nav>

        <div className="shrink-0">
          <Link
            to="/my-shade"
            className={`inline-flex min-h-[38px] items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 sm:px-4 sm:text-sm ${
              isMyShade
                ? 'bg-[#7C2D3E] text-white'
                : 'bg-[#1A1816] text-[#FAF9F7] hover:bg-[#332F2B]'
            }`}
          >
            {myShade && (
              <span
                className="h-3 w-3 rounded-full border border-white/50 shrink-0"
                style={{ backgroundColor: myShade.hex }}
                aria-hidden="true"
              />
            )}
            <span>My Shade</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
