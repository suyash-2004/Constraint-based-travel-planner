/**
 * AISummaryPanel — renders the structured JSON response from the LLM
 * Supports both the JSON object format (from LLM) and plain string (legacy fallback)
 */
export default function AISummaryPanel({ summary, isLoading }) {
  // ── Loading shimmer ──────────────────────────────────────
  if (isLoading) {
    return (
      <div className="rounded-xl glass border border-primary/10 p-6">
        <div className="flex items-center gap-2 mb-5">
          <div className="w-8 h-8 rounded-full bg-secondary-container flex items-center justify-center animate-pulse">
            <span className="material-symbols-outlined text-sm text-on-secondary-container" style={{ fontVariationSettings: "'FILL' 1" }}>
              psychology
            </span>
          </div>
          <span className="text-sm font-label text-secondary font-semibold uppercase tracking-widest">
            AI Generating Summary...
          </span>
        </div>
        <div className="space-y-2.5">
          {[100, 90, 85, 70, 60].map((w, i) => (
            <div
              key={i}
              className="h-3 rounded-full shimmer"
              style={{ width: `${w}%`, backgroundColor: '#171a1f', animationDelay: `${i * 0.15}s` }}
            />
          ))}
        </div>
      </div>
    )
  }

  if (!summary) return null

  // ── If summary is a plain string (old format) — render as prose ──
  if (typeof summary === 'string') {
    return (
      <div className="rounded-xl glass border border-primary/10 p-6">
        <AIHeader />
        <div className="space-y-4 mt-4">
          {summary.split('\n\n').filter(p => p.trim()).map((para, i) => (
            <p key={i} className="text-on-surface-variant leading-relaxed text-sm">{para}</p>
          ))}
        </div>
        <AIFooter />
      </div>
    )
  }

  // ── JSON format from LLM ─────────────────────────────────
  const {
    tripTitle,
    tagline,
    openingSummary,
    dayHighlights,
    tipsAndClosing,
    highlights = [],
    bestFor,
    topTip,
    budgetVerdict,
  } = summary

  return (
    <div className="rounded-xl overflow-hidden border border-primary/10 shadow-ambient">
      {/* Header band */}
      <div className="glass px-6 pt-6 pb-4 border-b border-surface-container-high/60">
        <div className="flex items-start justify-between gap-4 mb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-secondary-container flex items-center justify-center flex-shrink-0">
              <span className="material-symbols-outlined text-sm text-on-secondary-container" style={{ fontVariationSettings: "'FILL' 1" }}>
                psychology
              </span>
            </div>
            <div>
              <span className="text-xs font-label text-secondary font-semibold uppercase tracking-widest block">
                AI Travel Summary
              </span>
              <span className="text-xs text-on-surface-variant">
                {process.env.NODE_ENV === 'development'
                  ? 'Mistral-7B via HuggingFace'
                  : 'Powered by Mistral-7B'}
              </span>
            </div>
          </div>
          {/* AI badge */}
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary/10 flex-shrink-0">
            <div className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse" />
            <span className="text-xs font-label text-secondary">AI</span>
          </div>
        </div>

        {/* Trip title + tagline */}
        {tripTitle && (
          <div>
            <h3 className="font-headline font-bold text-on-surface text-xl mb-1">{tripTitle}</h3>
            {tagline && (
              <p className="text-sm text-secondary italic">{tagline}</p>
            )}
          </div>
        )}
      </div>

      {/* Highlights row */}
      {highlights && highlights.length > 0 && (
        <div className="bg-surface-container px-6 py-4 border-b border-surface-container-high/40">
          <div className="text-xs font-label text-on-surface-variant uppercase tracking-wider mb-3">
            Trip Highlights
          </div>
          <div className="flex flex-wrap gap-2">
            {highlights.slice(0, 4).map((h, i) => (
              <div
                key={i}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-xs font-medium text-primary"
              >
                <span className="material-symbols-outlined text-xs" style={{ fontVariationSettings: "'FILL' 1" }}>
                  star
                </span>
                {h}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main summary prose */}
      <div className="glass px-6 py-5 space-y-4">
        {openingSummary && (
          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <span className="material-symbols-outlined text-sm text-primary">travel_explore</span>
              <span className="text-xs font-label text-primary uppercase tracking-wider font-semibold">Overview</span>
            </div>
            <p className="text-on-surface-variant leading-relaxed text-sm">{openingSummary}</p>
          </div>
        )}

        {dayHighlights && (
          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <span className="material-symbols-outlined text-sm text-secondary">calendar_today</span>
              <span className="text-xs font-label text-secondary uppercase tracking-wider font-semibold">Day-by-Day</span>
            </div>
            <p className="text-on-surface-variant leading-relaxed text-sm">{dayHighlights}</p>
          </div>
        )}

        {tipsAndClosing && (
          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <span className="material-symbols-outlined text-sm text-tertiary">tips_and_updates</span>
              <span className="text-xs font-label text-tertiary uppercase tracking-wider font-semibold">Tips & Closing</span>
            </div>
            <p className="text-on-surface-variant leading-relaxed text-sm">{tipsAndClosing}</p>
          </div>
        )}
      </div>

      {/* Info cards row */}
      {(bestFor || topTip || budgetVerdict) && (
        <div className="bg-surface-container px-6 py-4 grid grid-cols-1 sm:grid-cols-3 gap-3 border-t border-surface-container-high/40">
          {bestFor && (
            <InfoCard
              icon="group"
              iconColor="text-secondary"
              label="Best For"
              value={bestFor}
            />
          )}
          {topTip && (
            <InfoCard
              icon="lightbulb"
              iconColor="text-yellow-400"
              label="Top Tip"
              value={topTip}
            />
          )}
          {budgetVerdict && (
            <InfoCard
              icon="savings"
              iconColor="text-primary"
              label="Budget Verdict"
              value={budgetVerdict}
            />
          )}
        </div>
      )}

      {/* Footer disclaimer */}
      <div className="glass px-6 py-3 border-t border-surface-container-high/40 flex items-start gap-2">
        <span className="material-symbols-outlined text-xs text-on-surface-variant/50 mt-0.5">info</span>
        <p className="text-xs text-on-surface-variant/50 leading-relaxed">
          AI-generated summary is for inspiration. Always verify costs and availability before booking.
        </p>
      </div>
    </div>
  )
}

function AIHeader() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="w-8 h-8 rounded-full bg-secondary-container flex items-center justify-center">
        <span className="material-symbols-outlined text-sm text-on-secondary-container" style={{ fontVariationSettings: "'FILL' 1" }}>
          psychology
        </span>
      </div>
      <div>
        <span className="text-xs font-label text-secondary font-semibold uppercase tracking-widest block">
          AI Travel Summary
        </span>
        <span className="text-xs text-on-surface-variant">Powered by Mistral-7B</span>
      </div>
      <div className="ml-auto flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary/10">
        <div className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse" />
        <span className="text-xs font-label text-secondary">AI</span>
      </div>
    </div>
  )
}

function AIFooter() {
  return (
    <div className="mt-4 pt-4 border-t border-surface-container-high flex items-start gap-2">
      <span className="material-symbols-outlined text-xs text-on-surface-variant mt-0.5">info</span>
      <p className="text-xs text-on-surface-variant/60 leading-relaxed">
        AI-generated summary. Always verify costs and availability before booking.
      </p>
    </div>
  )
}

function InfoCard({ icon, iconColor, label, value }) {
  return (
    <div className="bg-surface-container-high rounded-xl p-3.5">
      <div className="flex items-center gap-1.5 mb-1.5">
        <span className={`material-symbols-outlined text-sm ${iconColor}`} style={{ fontVariationSettings: "'FILL' 1" }}>
          {icon}
        </span>
        <span className={`text-xs font-label uppercase tracking-wider font-semibold ${iconColor}`}>
          {label}
        </span>
      </div>
      <p className="text-xs text-on-surface-variant leading-relaxed">{value}</p>
    </div>
  )
}
