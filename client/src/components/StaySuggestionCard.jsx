const AMENITY_ICONS = {
  wifi: 'wifi', breakfast: 'free_breakfast', pool: 'pool',
  spa: 'spa', beach_access: 'beach_access', kitchen: 'kitchen',
  ac: 'ac_unit', yoga: 'self_improvement', all_meals: 'restaurant_menu',
  bonfire: 'local_fire_department', mountain_views: 'landscape',
}

export default function StaySuggestionCard({ stay }) {
  if (!stay) return null

  const amenities = stay.amenities || []
  const rooms = 1 // simplified

  return (
    <div className="rounded-xl bg-surface-container p-6 card-hover">
      <div className="flex items-center gap-2 mb-4">
        <span className="material-symbols-outlined text-secondary text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>
          hotel
        </span>
        <span className="text-xs font-label uppercase tracking-widest text-secondary font-semibold">
          Recommended Stay
        </span>
      </div>

      {/* Stay header */}
      <div className="flex items-start justify-between gap-4 mb-4">
        <div>
          <h3 className="font-headline font-bold text-on-surface text-xl mb-1">{stay.name}</h3>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm text-on-surface-variant">{stay.area}</span>
            <span className="w-1 h-1 rounded-full bg-on-surface-variant/40" />
            <span className="text-xs font-label uppercase tracking-wider px-2.5 py-1 rounded-full bg-surface-container-high text-on-surface-variant capitalize">
              {stay.type}
            </span>
          </div>
        </div>

        <div className="text-right flex-shrink-0">
          <div className="font-headline font-bold text-2xl text-on-surface">
            ₹{stay.pricePerNight?.toLocaleString('en-IN')}
          </div>
          <div className="text-xs text-on-surface-variant">per night</div>
        </div>
      </div>

      {/* Rating */}
      <div className="flex items-center gap-2 mb-4">
        <div className="flex">
          {[1, 2, 3, 4, 5].map((star) => (
            <span
              key={star}
              className="material-symbols-outlined text-base"
              style={{
                fontVariationSettings: `'FILL' ${star <= Math.round(stay.rating) ? 1 : 0}`,
                color: star <= Math.round(stay.rating) ? '#ac89ff' : '#46484d',
              }}
            >
              star
            </span>
          ))}
        </div>
        <span className="text-sm font-label text-on-surface-variant">{stay.rating} / 5</span>
      </div>

      {/* Amenities */}
      {amenities.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-5">
          {amenities.slice(0, 6).map((amenity) => (
            <div
              key={amenity}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container-high text-on-surface-variant text-xs"
            >
              <span className="material-symbols-outlined text-xs text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>
                {AMENITY_ICONS[amenity] || 'check_circle'}
              </span>
              <span className="capitalize">{amenity.replace(/_/g, ' ')}</span>
            </div>
          ))}
        </div>
      )}

      {/* Description */}
      {stay.description && (
        <p className="text-sm text-on-surface-variant leading-relaxed mb-4">{stay.description}</p>
      )}

      {/* Total cost */}
      {stay.totalCost && (
        <div className="flex items-center justify-between pt-4 border-t border-surface-container-high">
          <span className="text-sm text-on-surface-variant">Total accommodation cost</span>
          <span className="font-headline font-bold text-primary text-lg">
            ₹{stay.totalCost.toLocaleString('en-IN')}
          </span>
        </div>
      )}
    </div>
  )
}
