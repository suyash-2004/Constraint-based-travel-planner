const CATEGORY_ICONS = {
  beach: 'beach_access', nightlife: 'nightlife', heritage: 'account_balance',
  culture: 'museum', nature: 'park', adventure: 'hiking', food: 'restaurant',
  shopping: 'shopping_bag', relaxation: 'spa', trekking: 'terrain',
  water_sports: 'surfing', snow: 'ac_unit', history: 'history_edu',
  art: 'palette', wildlife: 'pets', entertainment: 'celebrations',
}

const CATEGORY_COLORS = {
  beach: 'text-tertiary', nightlife: 'text-secondary', heritage: 'text-primary',
  culture: 'text-secondary', nature: 'text-green-400', adventure: 'text-orange-400',
  food: 'text-yellow-400', shopping: 'text-pink-400', relaxation: 'text-purple-300',
  trekking: 'text-orange-400', water_sports: 'text-tertiary', snow: 'text-primary',
}

function ActivityCard({ activity, index }) {
  const primaryCat = activity.category?.[0] || 'culture'
  const icon = CATEGORY_ICONS[primaryCat] || 'place'
  const color = CATEGORY_COLORS[primaryCat] || 'text-primary'

  return (
    <div className="flex gap-4 fade-up" style={{ animationDelay: `${index * 0.08}s` }}>
      {/* Time + connector */}
      <div className="flex flex-col items-center gap-1 flex-shrink-0">
        <div className={`w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center`}>
          <span className={`material-symbols-outlined text-base ${color}`} style={{ fontVariationSettings: "'FILL' 1" }}>
            {icon}
          </span>
        </div>
        <div className="glow-path flex-1" style={{ minHeight: '24px' }} />
      </div>

      {/* Content */}
      <div className="pb-5 flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2 mb-1">
          <div>
            <div className={`text-xs font-label uppercase tracking-widest ${color} mb-0.5`}>
              {activity.time} · {activity.duration}
            </div>
            <h4 className="font-headline font-bold text-on-surface text-base leading-tight">
              {activity.name}
            </h4>
          </div>
          {activity.estimatedCost > 0 && (
            <div className="text-xs font-label text-on-surface-variant glass px-2 py-1 rounded-md flex-shrink-0">
              ₹{activity.estimatedCost.toLocaleString('en-IN')}
            </div>
          )}
          {activity.estimatedCost === 0 && (
            <div className="text-xs font-label text-green-400 bg-green-400/10 px-2 py-1 rounded-md flex-shrink-0">
              Free
            </div>
          )}
        </div>
        <p className="text-sm text-on-surface-variant leading-relaxed">{activity.description}</p>
        {activity.rating && (
          <div className="flex items-center gap-1 mt-2">
            <span className="material-symbols-outlined text-secondary text-xs" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
            <span className="text-xs font-label text-on-surface-variant">{activity.rating}</span>
            {activity.area && <span className="text-xs text-on-surface-variant ml-1">· {activity.area}</span>}
          </div>
        )}
      </div>
    </div>
  )
}

export default function DayPlanCard({ day, isExpanded, onToggle }) {
  return (
    <div className="rounded-xl bg-surface-container card-hover overflow-hidden">
      {/* Day header */}
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between px-6 py-5 text-left hover:bg-surface-container-high transition-colors"
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20 flex-shrink-0">
            <span className="font-headline font-bold text-primary text-lg">{day.day}</span>
          </div>
          <div>
            <div className="text-xs font-label uppercase tracking-widest text-secondary mb-0.5">
              Day {day.day}
            </div>
            <h3 className="font-headline font-bold text-on-surface text-lg">{day.theme}</h3>
            {day.note && (
              <p className="text-xs text-on-surface-variant mt-0.5">{day.note}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-4 flex-shrink-0">
          <div className="text-right hidden sm:block">
            <div className="text-xs font-label text-on-surface-variant uppercase tracking-wider">Day Cost</div>
            <div className="font-headline font-bold text-on-surface">
              ₹{day.estimatedDayCost?.toLocaleString('en-IN') || '—'}
            </div>
          </div>
          <span className={`material-symbols-outlined text-on-surface-variant transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}>
            expand_more
          </span>
        </div>
      </button>

      {/* Activities */}
      {isExpanded && (
        <div className="px-6 pb-6 border-t border-surface-container-high/50 pt-5">
          <div className="space-y-0">
            {day.activities.map((activity, idx) => (
              <ActivityCard key={activity.id || idx} activity={activity} index={idx} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
