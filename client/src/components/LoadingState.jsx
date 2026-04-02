const LOADING_STEPS = [
  { icon: 'search', label: 'Scanning attractions & stays...' },
  { icon: 'filter_alt', label: 'Filtering by your preferences...' },
  { icon: 'analytics', label: 'Running optimization engine...' },
  { icon: 'route', label: 'Planning the perfect route...' },
  { icon: 'psychology', label: 'Generating AI summary...' },
]

export default function LoadingState({ step = 0 }) {
  return (
    <div className="min-h-screen bg-surface flex items-center justify-center px-6">
      <div className="max-w-md w-full text-center fade-up">
        {/* Animated orb */}
        <div className="relative mx-auto mb-10 w-32 h-32">
          <div className="absolute inset-0 rounded-full bg-primary/10 animate-ping" style={{ animationDuration: '2s' }} />
          <div className="absolute inset-4 rounded-full bg-secondary/10 animate-ping" style={{ animationDuration: '2.5s', animationDelay: '0.5s' }} />
          <div className="absolute inset-8 rounded-full bg-primary/20 animate-pulse" />
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="material-symbols-outlined text-5xl text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>
              travel_explore
            </span>
          </div>
        </div>

        <h2 className="font-headline text-2xl font-bold text-on-surface mb-2">
          Building Your Journey
        </h2>
        <p className="text-on-surface-variant text-sm mb-8">
          Our AI is crafting a personalized itinerary just for you
        </p>

        {/* Steps */}
        <div className="space-y-3 text-left">
          {LOADING_STEPS.map((s, i) => (
            <div
              key={i}
              className={`flex items-center gap-3 p-3 rounded-xl transition-all duration-500 ${
                i < step
                  ? 'opacity-50'
                  : i === step
                  ? 'bg-surface-container-high'
                  : 'opacity-30'
              }`}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                i < step
                  ? 'bg-primary/20'
                  : i === step
                  ? 'bg-secondary-container'
                  : 'bg-surface-container'
              }`}>
                {i < step ? (
                  <span className="material-symbols-outlined text-sm text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>check</span>
                ) : (
                  <span className={`material-symbols-outlined text-sm ${i === step ? 'text-secondary animate-pulse' : 'text-on-surface-variant'}`}>
                    {s.icon}
                  </span>
                )}
              </div>
              <span className={`text-sm font-label ${i === step ? 'text-on-surface font-medium' : 'text-on-surface-variant'}`}>
                {s.label}
              </span>
              {i === step && (
                <div className="ml-auto">
                  <div className="w-4 h-4 border-2 border-secondary border-t-transparent rounded-full animate-spin" />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Shimmer progress bar */}
        <div className="mt-8 budget-bar">
          <div
            className="budget-bar-fill shimmer"
            style={{ width: `${Math.min(((step + 1) / LOADING_STEPS.length) * 100, 100)}%` }}
          />
        </div>
      </div>
    </div>
  )
}
