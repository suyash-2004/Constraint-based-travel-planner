const COST_ICONS = {
  accommodation: 'hotel', transport: 'flight', activities: 'local_activity',
  food: 'restaurant', misc: 'wallet',
}

const COST_COLORS = {
  accommodation: 'text-secondary', transport: 'text-primary', activities: 'text-tertiary',
  food: 'text-yellow-400', misc: 'text-on-surface-variant',
}

const COST_BG = {
  accommodation: 'bg-secondary/10', transport: 'bg-primary/10', activities: 'bg-tertiary/10',
  food: 'bg-yellow-400/10', misc: 'bg-surface-container-high',
}

export default function CostBreakdownCard({ costBreakdown, totalEstimatedCost, budget, budgetRemaining }) {
  if (!costBreakdown) return null

  const isOverBudget = budgetRemaining < 0
  const usagePercent = Math.min((totalEstimatedCost / budget) * 100, 100)

  return (
    <div className="rounded-xl bg-surface-container p-6 card-hover">
      <div className="flex items-center gap-2 mb-5">
        <span className="material-symbols-outlined text-primary text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>
          payments
        </span>
        <span className="text-xs font-label uppercase tracking-widest text-primary font-semibold">
          Budget Breakdown
        </span>
      </div>

      {/* Budget health bar */}
      <div className="mb-6">
        <div className="flex items-end justify-between mb-2">
          <div>
            <div className="text-xs font-label text-on-surface-variant uppercase tracking-wider mb-1">
              Total Estimated Cost
            </div>
            <div className="font-headline font-bold text-3xl text-on-surface">
              ₹{totalEstimatedCost?.toLocaleString('en-IN')}
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs font-label text-on-surface-variant mb-1">
              {isOverBudget ? 'Over budget' : 'Remaining'}
            </div>
            <div className={`font-headline font-bold text-xl ${isOverBudget ? 'text-error' : 'text-primary'}`}>
              {isOverBudget ? '-' : '+'}₹{Math.abs(budgetRemaining)?.toLocaleString('en-IN')}
            </div>
          </div>
        </div>

        <div className="budget-bar">
          <div
            className="budget-bar-fill"
            style={{
              width: `${usagePercent}%`,
              background: isOverBudget
                ? 'linear-gradient(to right, #ff716c, #d7383b)'
                : 'linear-gradient(to right, #99f7ff, #ac89ff)',
            }}
          />
        </div>
        <div className="flex justify-between mt-1">
          <span className="text-xs font-label text-on-surface-variant">₹0</span>
          <span className="text-xs font-label text-on-surface-variant">
            Budget: ₹{budget?.toLocaleString('en-IN')}
          </span>
        </div>
      </div>

      {/* Cost breakdown list */}
      <div className="space-y-3">
        {Object.entries(costBreakdown).map(([key, item]) => (
          <div key={key} className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-full ${COST_BG[key]} flex items-center justify-center flex-shrink-0`}>
              <span className={`material-symbols-outlined text-base ${COST_COLORS[key]}`} style={{ fontVariationSettings: "'FILL' 1" }}>
                {COST_ICONS[key] || 'attach_money'}
              </span>
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm text-on-surface">{item.label}</span>
                <span className="text-sm font-label font-bold text-on-surface">
                  ₹{item.amount?.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="h-1 bg-surface-container-high rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${COST_COLORS[key].replace('text-', 'bg-')}`}
                  style={{ width: `${item.percentage || 0}%`, opacity: 0.7 }}
                />
              </div>
            </div>

            <span className="text-xs font-label text-on-surface-variant w-8 text-right flex-shrink-0">
              {item.percentage}%
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
