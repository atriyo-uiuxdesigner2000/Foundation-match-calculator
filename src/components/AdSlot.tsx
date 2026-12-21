interface AdSlotProps {
  variant: 'leaderboard' | 'in-article';
}

export function AdSlot({ variant }: AdSlotProps) {
  const heightClass =
    variant === 'leaderboard'
      ? 'h-[100px] sm:h-[96px]'
      : 'h-[120px] sm:h-[110px]';

  return (
    <aside
      aria-label="Advertisement"
      className={`my-8 flex w-full flex-col items-center justify-center rounded-xl border border-dashed border-[#DDD7CE] bg-[#F4F2EE]/60 px-4 text-center ${heightClass}`}
    >
      <span className="text-[11px] font-medium tracking-wide text-[#8A837A]">
        Advertisement · AdSense Reserved Slot ({variant === 'leaderboard' ? '728×90 / 320×100' : 'In-Article Responsive'})
      </span>
    </aside>
  );
}
