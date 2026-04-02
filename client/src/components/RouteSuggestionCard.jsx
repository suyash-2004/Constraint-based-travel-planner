const MODE_ICONS = { flight: 'flight', train: 'train', bus: 'directions_bus', car: 'directions_car', ferry: 'directions_boat' }
const MODE_COLORS = { flight: 'text-primary', train: 'text-secondary', bus: 'text-tertiary', car: 'text-yellow-400', ferry: 'text-tertiary' }

export default function RouteSuggestionCard({ routePlan, transportOption }) {
  if (!routePlan || !routePlan.length) return null

  return (
    <div className="rounded-xl bg-surface-container p-6 card-hover">
      <div className="flex items-center gap-2 mb-5">
        <span className="material-symbols-outlined text-tertiary text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>
          route
        </span>
        <span className="text-xs font-label uppercase tracking-widest text-tertiary font-semibold">
          Route Plan
        </span>
      </div>

      {/* Transport mode badge */}
      {transportOption && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-surface-container-high mb-5">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
            <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>
              {MODE_ICONS[transportOption.mode] || 'directions_car'}
            </span>
          </div>
          <div>
            <div className="text-xs font-label text-on-surface-variant mb-0.5">Recommended Transport</div>
            <div className="font-headline font-bold text-on-surface capitalize">{transportOption.mode}</div>
          </div>
          <div className="ml-auto text-right">
            <div className="text-xs font-label text-on-surface-variant">Per person</div>
            <div className="font-headline font-bold text-primary">₹{transportOption.cost?.toLocaleString('en-IN')}</div>
          </div>
        </div>
      )}

      {/* Route legs */}
      <div className="space-y-4">
        {routePlan.map((leg, idx) => (
          <div key={idx} className="relative">
            {idx < routePlan.length - 1 && (
              <div className="absolute left-5 top-10 bottom-0 w-0.5 bg-surface-container-high" />
            )}
            <div className="flex items-start gap-4">
              <div className={`w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center flex-shrink-0 relative z-10`}>
                <span className={`material-symbols-outlined text-base ${MODE_COLORS[leg.mode] || 'text-primary'}`} style={{ fontVariationSettings: "'FILL' 1" }}>
                  {MODE_ICONS[leg.mode] || 'directions'}
                </span>
              </div>
              <div className="flex-1 pb-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs font-label text-on-surface-variant uppercase tracking-wider mb-0.5">
                      {leg.duration} · {leg.mode}
                    </div>
                    <div className="font-headline font-bold text-on-surface">
                      {leg.from} → {leg.to}
                    </div>
                    <p className="text-sm text-on-surface-variant mt-1">{leg.description}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="font-label font-bold text-on-surface">₹{leg.cost?.toLocaleString('en-IN')}</div>
                    <div className="text-xs text-on-surface-variant">total</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
