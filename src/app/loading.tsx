export default function Loading() {
  return (
    <div
      className="min-h-screen bg-base text-ink-primary flex flex-col items-center justify-center px-6"
      role="status"
      aria-label="Loading SkillBridge AI"
    >
      <div className="w-full max-w-md space-y-6">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-[10px] border border-hairline bg-surface flex items-center justify-center">
            <div className="h-4 w-4 rounded-sm bg-gradient-to-br from-[#6366F1] to-[#06B6D4] animate-pulse" />
          </div>
          <div className="space-y-1.5">
            <div className="h-3.5 w-32 rounded bg-elevated animate-pulse" />
            <div className="h-2.5 w-48 rounded bg-surface animate-pulse" />
          </div>
        </div>

        <div className="rounded-[16px] border border-hairline bg-surface p-6 space-y-4">
          <div className="h-3 w-24 rounded bg-elevated animate-pulse" />
          <div className="h-7 w-3/4 rounded bg-elevated animate-pulse" />
          <div className="grid grid-cols-3 gap-3 pt-2">
            <div className="h-16 rounded-[10px] bg-elevated animate-pulse" />
            <div className="h-16 rounded-[10px] bg-elevated animate-pulse" />
            <div className="h-16 rounded-[10px] bg-elevated animate-pulse" />
          </div>
        </div>

        <p className="text-center font-mono text-xs text-ink-muted tracking-wide">
          LOADING EVIDENCE ENGINE...
        </p>
      </div>
    </div>
  );
}
