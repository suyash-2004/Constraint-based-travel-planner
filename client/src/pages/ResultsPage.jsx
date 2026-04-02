import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import useTripStore from '../store/useTripStore'
import DayPlanCard from '../components/DayPlanCard'
import StaySuggestionCard from '../components/StaySuggestionCard'
import CostBreakdownCard from '../components/CostBreakdownCard'
import RouteSuggestionCard from '../components/RouteSuggestionCard'
import AISummaryPanel from '../components/AISummaryPanel'
import { saveTrip, isAppwriteConfigured } from '../services/appwrite'

const DEST_EMOJIS = { goa: '🏖️', jaipur: '🏰', manali: '🏔️', kerala: '🌿', mumbai: '🌆' }

export default function ResultsPage() {
  const navigate = useNavigate()
  const { tripResult, tripRequest, resetTrip } = useTripStore()

  const [expandedDays, setExpandedDays] = useState([0]) // expand first day by default
  const [isSaving, setIsSaving] = useState(false)
  const [saveStatus, setSaveStatus] = useState(null) // 'saved' | 'error' | null
  const [activeTab, setActiveTab] = useState('itinerary') // 'itinerary' | 'breakdown' | 'route'

  // If no result, redirect to planner
  useEffect(() => {
    if (!tripResult) navigate('/plan')
  }, [tripResult, navigate])

  if (!tripResult) return null

  const {
    destination, source, duration, travelers, travelStyle,
    days = [], selectedStay, routePlan, transportOption,
    costBreakdown, totalEstimatedCost, budgetRemaining,
    aiSummary, warnings = [], alternativeSuggestions = [],
    generatedAt,
  } = tripResult

  const budget = tripRequest?.budget || totalEstimatedCost + Math.abs(budgetRemaining)
  const budgetPercentUsed = Math.min((totalEstimatedCost / budget) * 100, 100)
  const isOverBudget = budgetRemaining < 0
  const destEmoji = DEST_EMOJIS[destination?.toLowerCase()] || '✈️'

  function toggleDay(idx) {
    setExpandedDays(prev =>
      prev.includes(idx) ? prev.filter(i => i !== idx) : [...prev, idx]
    )
  }

  function expandAllDays() {
    setExpandedDays(days.map((_, i) => i))
  }

  function collapseAllDays() {
    setExpandedDays([])
  }

  async function handleSave() {
    if (!isAppwriteConfigured()) {
      setSaveStatus('not-configured')
      setTimeout(() => setSaveStatus(null), 4000)
      return
    }
    setIsSaving(true)
    const result = await saveTrip({ ...tripResult, budget })
    setIsSaving(false)
    setSaveStatus(result ? 'saved' : 'error')
    setTimeout(() => setSaveStatus(null), 3000)
  }

  function handleNewTrip() {
    resetTrip()
    navigate('/plan')
  }

  const tabs = [
    { id: 'itinerary', label: 'Itinerary', icon: 'calendar_today' },
    { id: 'breakdown', label: 'Budget', icon: 'payments' },
    { id: 'route', label: 'Route', icon: 'route' },
  ]

  return (
    <div className="min-h-screen bg-surface pt-20 pb-16">
      {/* ── Trip Header ─────────────────────────────────── */}
      <div className="relative overflow-hidden bg-surface-container-lowest">
        <div className="absolute inset-0">
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_30%_50%,_rgba(153,247,255,0.07)_0%,_transparent_60%)]" />
          <div className="absolute top-0 right-0 w-full h-full bg-[radial-gradient(circle_at_70%_50%,_rgba(172,137,255,0.07)_0%,_transparent_60%)]" />
        </div>

        <div className="max-w-7xl mx-auto px-6 md:px-8 py-12 relative z-10">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-8">
            {/* Route info */}
            <div className="fade-up">
              <div className="flex items-center gap-3 mb-4">
                <Link to="/plan" className="flex items-center gap-1 text-xs font-label text-on-surface-variant hover:text-on-surface transition-colors">
                  <span className="material-symbols-outlined text-sm">arrow_back</span>
                  New Trip
                </Link>
                <span className="text-on-surface-variant/30">·</span>
                <span className="text-xs font-label text-on-surface-variant">
                  Generated {new Date(generatedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </span>
              </div>

              <div className="flex items-center gap-3 mb-2">
                <span className="text-5xl">{destEmoji}</span>
                <div>
                  <h1 className="font-headline text-4xl md:text-5xl font-bold text-on-surface tracking-tight leading-tight">
                    {destination}
                  </h1>
                  <div className="flex items-center gap-2 text-on-surface-variant text-sm mt-1">
                    <span>from {source}</span>
                    <span className="text-on-surface-variant/40">·</span>
                    <span>{duration} {duration === 1 ? 'day' : 'days'}</span>
                    <span className="text-on-surface-variant/40">·</span>
                    <span>{travelers} {travelers === 1 ? 'traveler' : 'travelers'}</span>
                    <span className="text-on-surface-variant/40">·</span>
                    <span className="capitalize">{travelStyle}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap items-center gap-3 fade-up fade-up-delay-1">
              <button
                onClick={handleSave}
                disabled={isSaving}
                className={`btn-press flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  saveStatus === 'saved'
                    ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                    : saveStatus === 'error' || saveStatus === 'not-configured'
                    ? 'bg-error/10 text-error border border-error/20'
                    : 'bg-surface-container hover:bg-surface-container-high text-on-surface border border-outline-variant/20'
                }`}
              >
                <span className="material-symbols-outlined text-base" style={{ fontVariationSettings: "'FILL' 1" }}>
                  {saveStatus === 'saved' ? 'check_circle' : saveStatus === 'error' ? 'error' : 'bookmark'}
                </span>
                {isSaving ? 'Saving...' : saveStatus === 'saved' ? 'Saved!' : saveStatus === 'not-configured' ? 'Configure Appwrite' : 'Save Trip'}
              </button>
              <button
                onClick={handleNewTrip}
                className="btn-press flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-primary text-on-primary hover:scale-[1.02] transition-all"
              >
                <span className="material-symbols-outlined text-base">add</span>
                New Trip
              </button>
            </div>
          </div>

          {/* Budget health bar */}
          <div className="mt-8 max-w-2xl fade-up fade-up-delay-2">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-label text-on-surface-variant uppercase tracking-wider">Budget Usage</span>
              <span className={`text-sm font-bold font-headline ${isOverBudget ? 'text-error' : 'text-primary'}`}>
                ₹{totalEstimatedCost?.toLocaleString('en-IN')} / ₹{budget?.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="budget-bar">
              <div
                className="budget-bar-fill"
                style={{
                  width: `${budgetPercentUsed}%`,
                  background: isOverBudget
                    ? 'linear-gradient(to right, #ff716c, #d7383b)'
                    : 'linear-gradient(to right, #99f7ff, #ac89ff)',
                }}
              />
            </div>
            {isOverBudget && (
              <p className="text-xs text-error mt-1.5">
                ⚠️ Slightly over budget by ₹{Math.abs(budgetRemaining).toLocaleString('en-IN')}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* ── Warnings ────────────────────────────────────── */}
      {warnings.length > 0 && (
        <div className="max-w-7xl mx-auto px-6 md:px-8 mt-4 space-y-2">
          {warnings.map((w, i) => (
            <div key={i} className="flex items-start gap-3 p-4 rounded-xl bg-surface-container border border-outline-variant/20">
              <span className="material-symbols-outlined text-secondary text-base mt-0.5">info</span>
              <p className="text-sm text-on-surface-variant">{w}</p>
            </div>
          ))}
        </div>
      )}

      {/* ── Main Content ─────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-6 md:px-8 mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left column: Itinerary tabs */}
          <div className="lg:col-span-2 space-y-6">
            {/* AI Summary */}
            <div className="fade-up">
              <AISummaryPanel summary={aiSummary} isLoading={false} />
            </div>

            {/* Tab bar */}
            <div className="flex gap-1 p-1 bg-surface-container rounded-xl fade-up fade-up-delay-1">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                    activeTab === tab.id
                      ? 'bg-surface-container-highest text-on-surface shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  <span className={`material-symbols-outlined text-base ${activeTab === tab.id ? 'text-primary' : ''}`}>
                    {tab.icon}
                  </span>
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Itinerary Tab */}
            {activeTab === 'itinerary' && (
              <div className="fade-up">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-headline text-xl font-bold text-on-surface">
                    {duration}-Day Itinerary
                  </h2>
                  <div className="flex gap-2">
                    <button onClick={expandAllDays} className="text-xs text-on-surface-variant hover:text-on-surface transition-colors px-3 py-1.5 rounded-lg hover:bg-surface-container">
                      Expand All
                    </button>
                    <button onClick={collapseAllDays} className="text-xs text-on-surface-variant hover:text-on-surface transition-colors px-3 py-1.5 rounded-lg hover:bg-surface-container">
                      Collapse All
                    </button>
                  </div>
                </div>
                <div className="space-y-3">
                  {days.map((day, idx) => (
                    <DayPlanCard
                      key={idx}
                      day={day}
                      isExpanded={expandedDays.includes(idx)}
                      onToggle={() => toggleDay(idx)}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Budget Tab */}
            {activeTab === 'breakdown' && (
              <div className="fade-up">
                <CostBreakdownCard
                  costBreakdown={costBreakdown}
                  totalEstimatedCost={totalEstimatedCost}
                  budget={budget}
                  budgetRemaining={budgetRemaining}
                />
              </div>
            )}

            {/* Route Tab */}
            {activeTab === 'route' && (
              <div className="fade-up">
                <RouteSuggestionCard routePlan={routePlan} transportOption={transportOption} />
              </div>
            )}
          </div>

          {/* Right column: Stay + Alt suggestions */}
          <div className="space-y-5">
            {/* Stay card */}
            <div className="fade-up">
              <StaySuggestionCard stay={selectedStay} />
            </div>

            {/* Quick stats */}
            <div className="rounded-xl bg-surface-container p-5 fade-up fade-up-delay-1">
              <h3 className="font-headline font-bold text-on-surface text-base mb-4">Trip Stats</h3>
              <div className="space-y-3">
                {[
                  { icon: 'local_activity', label: 'Total Activities', value: days.reduce((s, d) => s + d.activities.length, 0) },
                  { icon: 'calendar_today', label: 'Days Planned', value: `${duration} days` },
                  { icon: 'group', label: 'Travelers', value: travelers },
                  { icon: 'savings', label: 'Per Person', value: `₹${Math.round(totalEstimatedCost / travelers).toLocaleString('en-IN')}` },
                  {
                    icon: 'hotel',
                    label: 'Accommodation',
                    value: selectedStay?.type ? selectedStay.type.charAt(0).toUpperCase() + selectedStay.type.slice(1) : '—'
                  },
                ].map(stat => (
                  <div key={stat.label} className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-lg bg-surface-container-high flex items-center justify-center">
                      <span className="material-symbols-outlined text-primary text-xs" style={{ fontVariationSettings: "'FILL' 1" }}>{stat.icon}</span>
                    </div>
                    <span className="text-sm text-on-surface-variant flex-1">{stat.label}</span>
                    <span className="text-sm font-bold text-on-surface">{stat.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Alternative suggestions */}
            {alternativeSuggestions.length > 0 && (
              <div className="rounded-xl bg-surface-container p-5 fade-up fade-up-delay-2">
                <div className="flex items-center gap-2 mb-4">
                  <span className="material-symbols-outlined text-secondary text-base" style={{ fontVariationSettings: "'FILL' 1" }}>add_circle</span>
                  <h3 className="font-headline font-bold text-on-surface text-base">Also Worth Visiting</h3>
                </div>
                <div className="space-y-3">
                  {alternativeSuggestions.map((alt, i) => (
                    <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-surface-container-high">
                      <div className="w-7 h-7 rounded-full bg-secondary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="text-xs font-bold text-secondary">{i + 1}</span>
                      </div>
                      <div className="min-w-0">
                        <div className="font-semibold text-sm text-on-surface">{alt.name}</div>
                        <div className="text-xs text-on-surface-variant line-clamp-2 mt-0.5">{alt.description}</div>
                        {alt.rating && (
                          <div className="flex items-center gap-1 mt-1">
                            <span className="material-symbols-outlined text-secondary text-xs" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                            <span className="text-xs text-on-surface-variant">{alt.rating}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Plan another trip */}
            <div className="rounded-xl bg-gradient-to-br from-primary/10 to-secondary/10 border border-primary/15 p-5 text-center fade-up fade-up-delay-3">
              <span className="material-symbols-outlined text-primary text-3xl mb-3 block" style={{ fontVariationSettings: "'FILL' 1" }}>
                travel_explore
              </span>
              <p className="text-sm text-on-surface-variant mb-4">Want to explore a different destination?</p>
              <button
                onClick={handleNewTrip}
                className="btn-press w-full py-3 rounded-xl bg-primary text-on-primary font-headline font-bold text-sm hover:scale-[1.02] transition-all"
              >
                Plan Another Trip
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
