import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import useTripStore from '../store/useTripStore'
import { planTrip } from '../services/api'
import LoadingState from '../components/LoadingState'

const DESTINATIONS = [
  { id: 'goa', name: 'Goa', emoji: '🏖️' },
  { id: 'jaipur', name: 'Jaipur', emoji: '🏰' },
  { id: 'manali', name: 'Manali', emoji: '🏔️' },
  { id: 'kerala', name: 'Kerala', emoji: '🌿' },
  { id: 'mumbai', name: 'Mumbai', emoji: '🌆' },
]

const PREFERENCES = [
  { id: 'beaches', label: 'Beaches', emoji: '🏖️' },
  { id: 'adventure', label: 'Adventure', emoji: '🧗' },
  { id: 'food', label: 'Food & Drink', emoji: '🍜' },
  { id: 'culture', label: 'Culture & Art', emoji: '🏛️' },
  { id: 'nature', label: 'Nature', emoji: '🌿' },
  { id: 'shopping', label: 'Shopping', emoji: '🛍️' },
  { id: 'relaxation', label: 'Relaxation', emoji: '🧘' },
  { id: 'nightlife', label: 'Nightlife', emoji: '🌙' },
]

const TRAVEL_STYLES = [
  { id: 'budget', label: 'Budget', icon: 'savings', desc: 'Value for money' },
  { id: 'balanced', label: 'Balanced', icon: 'balance', desc: 'Best of both worlds' },
  { id: 'luxury', label: 'Luxury', icon: 'diamond', desc: 'Premium experience' },
]

const ACCOMMODATION_TYPES = [
  { id: 'hostel', label: 'Hostel', icon: 'bed' },
  { id: 'hotel', label: 'Hotel', icon: 'hotel' },
  { id: 'resort', label: 'Resort', icon: 'villa' },
  { id: 'apartment', label: 'Apartment', icon: 'apartment' },
]

const TRANSPORT_PREFS = [
  { id: 'cheapest', label: 'Cheapest', icon: 'savings' },
  { id: 'balanced', label: 'Balanced', icon: 'balance' },
  { id: 'fastest', label: 'Fastest', icon: 'speed' },
]

const COMMON_SOURCES = ['Bangalore', 'Delhi', 'Mumbai', 'Chennai', 'Hyderabad', 'Kolkata', 'Chandigarh', 'Pune']

const MAX_BUDGET = 200000
const MIN_BUDGET = 1000

export default function PlannerPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { setTripRequest, setTripResult, setLoading, setError, isLoading, error } = useTripStore()

  const [loadingStep, setLoadingStep] = useState(0)
  const [formErrors, setFormErrors] = useState({})

  const [form, setForm] = useState({
    source: '',
    destination: searchParams.get('destination') || '',
    budget: 25000,
    duration: 4,
    travelers: 2,
    travelStyle: 'balanced',
    preferences: ['beaches', 'food'],
    accommodationType: 'hotel',
    transportPreference: 'balanced',
  })

  const budgetPercent = ((form.budget - MIN_BUDGET) / (MAX_BUDGET - MIN_BUDGET)) * 100

  function updateForm(key, value) {
    setForm(prev => ({ ...prev, [key]: value }))
    if (formErrors[key]) setFormErrors(prev => ({ ...prev, [key]: null }))
  }

  function togglePreference(pref) {
    setForm(prev => ({
      ...prev,
      preferences: prev.preferences.includes(pref)
        ? prev.preferences.filter(p => p !== pref)
        : [...prev.preferences, pref],
    }))
  }

  function validate() {
    const errs = {}
    if (!form.source.trim()) errs.source = 'Please enter your source city'
    if (!form.destination) errs.destination = 'Please select a destination'
    if (form.source.toLowerCase().trim() === form.destination.toLowerCase()) errs.destination = 'Source and destination cannot be the same'
    if (form.budget < MIN_BUDGET) errs.budget = 'Budget must be at least ₹1,000'
    if (form.preferences.length === 0) errs.preferences = 'Select at least one interest'
    return errs
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) {
      setFormErrors(errs)
      return
    }

    setLoading(true)
    setError(null)
    setTripRequest(form)

    // Simulate step-by-step loading feedback
    const steps = [0, 1, 2, 3, 4]
    let stepIdx = 0
    const stepInterval = setInterval(() => {
      stepIdx++
      if (stepIdx < steps.length - 1) setLoadingStep(stepIdx)
      else clearInterval(stepInterval)
    }, 2500)

    try {
      const response = await planTrip(form)
      clearInterval(stepInterval)
      setLoadingStep(4)

      if (response.success) {
        setTripResult(response.data)
        setTimeout(() => {
          setLoading(false)
          navigate('/results')
        }, 500)
      } else {
        throw new Error(response.message || 'Failed to generate trip')
      }
    } catch (err) {
      clearInterval(stepInterval)
      setLoading(false)
      setLoadingStep(0)
      const errMsg = err.errors?.join(', ') || err.message || 'Something went wrong. Please try again.'
      setError(errMsg)
    }
  }

  if (isLoading) return <LoadingState step={loadingStep} />

  return (
    <div className="min-h-screen bg-surface pt-24 pb-16">
      <div className="max-w-4xl mx-auto px-6 md:px-8">
        {/* Page header */}
        <div className="mb-10 fade-up">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface-container-highest/50 border border-outline-variant/20 mb-4">
            <span className="material-symbols-outlined text-primary text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>edit_location_alt</span>
            <span className="text-xs font-label uppercase tracking-widest text-on-surface-variant">Trip Configurator</span>
          </div>
          <h1 className="font-headline text-4xl md:text-5xl font-bold text-on-surface tracking-tight mb-3">
            Configure Your <span className="gradient-text">Perfect Trip</span>
          </h1>
          <p className="text-on-surface-variant text-lg">
            Set your constraints and let our AI build the optimal itinerary for you.
          </p>
        </div>

        {/* Error banner */}
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-error-container/30 border border-error/20 flex items-start gap-3">
            <span className="material-symbols-outlined text-error text-base mt-0.5">error</span>
            <div>
              <p className="text-sm font-semibold text-error mb-0.5">Planning failed</p>
              <p className="text-sm text-on-error-container">{error}</p>
            </div>
            <button onClick={() => setError(null)} className="ml-auto text-on-surface-variant hover:text-on-surface">
              <span className="material-symbols-outlined text-base">close</span>
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6 fade-up fade-up-delay-1">
          {/* ── Section 1: Route ─────────────────────────── */}
          <div className="rounded-xl bg-surface-container p-6 md:p-8">
            <div className="flex items-center gap-2 mb-6">
              <span className="material-symbols-outlined text-primary text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>route</span>
              <h2 className="font-headline text-xl font-bold text-on-surface">Your Route</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Source */}
              <div>
                <label className="block text-sm font-semibold text-on-surface mb-2">
                  From <span className="text-error">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-on-surface-variant text-base">
                    my_location
                  </span>
                  <input
                    type="text"
                    list="source-cities"
                    placeholder="e.g. Bangalore"
                    value={form.source}
                    onChange={(e) => updateForm('source', e.target.value)}
                    className={`w-full pl-10 pr-4 py-3.5 rounded-xl bg-surface-container-high text-on-surface placeholder:text-on-surface-variant/40 outline-none focus:ring-2 focus:ring-primary/40 transition-all text-base ${formErrors.source ? 'ring-2 ring-error/50' : ''}`}
                  />
                  <datalist id="source-cities">
                    {COMMON_SOURCES.map(city => <option key={city} value={city} />)}
                  </datalist>
                </div>
                {formErrors.source && <p className="text-xs text-error mt-1.5">{formErrors.source}</p>}
              </div>

              {/* Destination */}
              <div>
                <label className="block text-sm font-semibold text-on-surface mb-2">
                  To <span className="text-error">*</span>
                </label>
                <div className={`grid grid-cols-5 gap-2 ${formErrors.destination ? 'ring-2 ring-error/50 rounded-xl p-1' : ''}`}>
                  {DESTINATIONS.map(dest => (
                    <button
                      key={dest.id}
                      type="button"
                      onClick={() => updateForm('destination', dest.id)}
                      className={`flex flex-col items-center gap-1 py-2.5 px-1 rounded-xl font-medium transition-all text-xs ${
                        form.destination === dest.id
                          ? 'bg-secondary-container text-on-secondary-container chip-selected-glow'
                          : 'bg-surface-container-high text-on-surface-variant hover:bg-surface-container-highest chip-glow'
                      }`}
                    >
                      <span className="text-lg">{dest.emoji}</span>
                      <span>{dest.name}</span>
                    </button>
                  ))}
                </div>
                {formErrors.destination && <p className="text-xs text-error mt-1.5">{formErrors.destination}</p>}
              </div>
            </div>
          </div>

          {/* ── Section 2: Budget & Duration ─────────────── */}
          <div className="rounded-xl bg-surface-container p-6 md:p-8">
            <div className="flex items-center gap-2 mb-6">
              <span className="material-symbols-outlined text-secondary text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>tune</span>
              <h2 className="font-headline text-xl font-bold text-on-surface">Constraints</h2>
            </div>

            <div className="space-y-8">
              {/* Budget slider */}
              <div>
                <div className="flex justify-between items-end mb-4">
                  <label className="font-semibold text-on-surface">Total Budget</label>
                  <div className="text-right">
                    <span className="font-headline font-bold text-2xl text-primary">
                      ₹{form.budget.toLocaleString('en-IN')}
                    </span>
                    <div className="text-xs text-on-surface-variant">for all travelers</div>
                  </div>
                </div>
                <div className="relative py-3">
                  <div className="custom-slider-track">
                    <div className="custom-slider-fill" style={{ width: `${budgetPercent}%` }} />
                    <div
                      className="absolute top-1/2 -translate-y-1/2 w-6 h-6 bg-primary rounded-full shadow-glow-primary border-4 border-surface cursor-pointer transition-all z-10"
                      style={{ left: `calc(${budgetPercent}% - 12px)` }}
                    />
                  </div>
                  <input
                    type="range"
                    min={MIN_BUDGET}
                    max={MAX_BUDGET}
                    step={500}
                    value={form.budget}
                    onChange={(e) => updateForm('budget', parseInt(e.target.value))}
                    className="absolute inset-0 w-full opacity-0 cursor-pointer"
                    style={{ height: '40px', top: '0' }}
                  />
                </div>
                <div className="flex justify-between text-xs font-label text-on-surface-variant mt-1">
                  <span>₹1,000</span>
                  <span className="text-on-surface-variant/50">Budget per style: Budget ₹5K–15K · Balanced ₹15K–40K · Luxury ₹40K+</span>
                  <span>₹2,00,000</span>
                </div>
                {formErrors.budget && <p className="text-xs text-error mt-1">{formErrors.budget}</p>}
              </div>

              {/* Duration & Travelers */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Duration */}
                <div>
                  <label className="block font-semibold text-on-surface mb-3">Duration (Days)</label>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => updateForm('duration', Math.max(1, form.duration - 1))}
                      className="w-11 h-11 rounded-full bg-surface-container-high hover:bg-surface-container-highest transition-colors flex items-center justify-center text-on-surface"
                    >
                      <span className="material-symbols-outlined">remove</span>
                    </button>
                    <div className="flex-1 text-center">
                      <span className="font-headline font-bold text-3xl text-on-surface">{form.duration}</span>
                      <div className="text-xs text-on-surface-variant mt-0.5">
                        {form.duration === 1 ? 'day' : 'days'}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => updateForm('duration', Math.min(30, form.duration + 1))}
                      className="w-11 h-11 rounded-full bg-surface-container-high hover:bg-surface-container-highest transition-colors flex items-center justify-center text-on-surface"
                    >
                      <span className="material-symbols-outlined">add</span>
                    </button>
                  </div>
                </div>

                {/* Travelers */}
                <div>
                  <label className="block font-semibold text-on-surface mb-3">Travelers</label>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => updateForm('travelers', Math.max(1, form.travelers - 1))}
                      className="w-11 h-11 rounded-full bg-surface-container-high hover:bg-surface-container-highest transition-colors flex items-center justify-center text-on-surface"
                    >
                      <span className="material-symbols-outlined">remove</span>
                    </button>
                    <div className="flex-1 text-center">
                      <span className="font-headline font-bold text-3xl text-on-surface">{form.travelers}</span>
                      <div className="text-xs text-on-surface-variant mt-0.5">
                        {form.travelers === 1 ? 'person' : 'people'}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => updateForm('travelers', Math.min(20, form.travelers + 1))}
                      className="w-11 h-11 rounded-full bg-surface-container-high hover:bg-surface-container-highest transition-colors flex items-center justify-center text-on-surface"
                    >
                      <span className="material-symbols-outlined">add</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ── Section 3: Preferences ────────────────────── */}
          <div className="rounded-xl bg-surface-container p-6 md:p-8">
            <div className="flex items-center gap-2 mb-6">
              <span className="material-symbols-outlined text-tertiary text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>favorite</span>
              <h2 className="font-headline text-xl font-bold text-on-surface">Your Interests</h2>
            </div>

            <div className={`flex flex-wrap gap-2.5 ${formErrors.preferences ? 'ring-2 ring-error/30 rounded-xl p-3' : ''}`}>
              {PREFERENCES.map(pref => {
                const selected = form.preferences.includes(pref.id)
                return (
                  <button
                    key={pref.id}
                    type="button"
                    onClick={() => togglePreference(pref.id)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium transition-all chip-glow ${
                      selected
                        ? 'bg-secondary-container text-on-secondary-container chip-selected-glow font-bold hover:scale-[1.03]'
                        : 'bg-surface-container-low text-on-surface-variant hover:scale-[1.03] hover:bg-surface-container-high'
                    }`}
                  >
                    <span>{pref.emoji}</span>
                    <span>{pref.label}</span>
                    {selected && <span className="material-symbols-outlined text-xs">check</span>}
                  </button>
                )
              })}
            </div>
            {formErrors.preferences && <p className="text-xs text-error mt-2">{formErrors.preferences}</p>}
          </div>

          {/* ── Section 4: Travel Style ───────────────────── */}
          <div className="rounded-xl bg-surface-container p-6 md:p-8">
            <div className="flex items-center gap-2 mb-6">
              <span className="material-symbols-outlined text-primary text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>style</span>
              <h2 className="font-headline text-xl font-bold text-on-surface">Travel Style</h2>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {TRAVEL_STYLES.map(style => (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => updateForm('travelStyle', style.id)}
                  className={`p-4 rounded-xl flex flex-col items-center gap-2 transition-all ${
                    form.travelStyle === style.id
                      ? 'bg-primary/10 border-2 border-primary/50 chip-selected-glow'
                      : 'bg-surface-container-high border-2 border-transparent hover:border-outline-variant/20'
                  }`}
                >
                  <span className={`material-symbols-outlined text-2xl ${form.travelStyle === style.id ? 'text-primary' : 'text-on-surface-variant'}`} style={{ fontVariationSettings: "'FILL' 1" }}>
                    {style.icon}
                  </span>
                  <span className={`font-headline font-bold text-sm ${form.travelStyle === style.id ? 'text-primary' : 'text-on-surface'}`}>
                    {style.label}
                  </span>
                  <span className="text-xs text-on-surface-variant text-center">{style.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* ── Section 5: Accommodation & Transport ─────── */}
          <div className="rounded-xl bg-surface-container p-6 md:p-8">
            <div className="flex items-center gap-2 mb-6">
              <span className="material-symbols-outlined text-secondary text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>hotel</span>
              <h2 className="font-headline text-xl font-bold text-on-surface">Accommodation & Transport</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Accommodation */}
              <div>
                <label className="block text-sm font-semibold text-on-surface mb-3">Stay Type</label>
                <div className="grid grid-cols-2 gap-2.5">
                  {ACCOMMODATION_TYPES.map(type => (
                    <button
                      key={type.id}
                      type="button"
                      onClick={() => updateForm('accommodationType', type.id)}
                      className={`flex items-center gap-2.5 p-3.5 rounded-xl transition-all ${
                        form.accommodationType === type.id
                          ? 'bg-secondary-container text-on-secondary-container chip-selected-glow'
                          : 'bg-surface-container-high text-on-surface-variant hover:bg-surface-container-highest'
                      }`}
                    >
                      <span className={`material-symbols-outlined text-base`} style={{ fontVariationSettings: "'FILL' 1" }}>{type.icon}</span>
                      <span className="text-sm font-medium">{type.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Transport */}
              <div>
                <label className="block text-sm font-semibold text-on-surface mb-3">Transport Priority</label>
                <div className="space-y-2.5">
                  {TRANSPORT_PREFS.map(pref => (
                    <button
                      key={pref.id}
                      type="button"
                      onClick={() => updateForm('transportPreference', pref.id)}
                      className={`w-full flex items-center gap-3 p-3.5 rounded-xl transition-all ${
                        form.transportPreference === pref.id
                          ? 'bg-tertiary/10 border border-tertiary/30 text-tertiary'
                          : 'bg-surface-container-high text-on-surface-variant hover:bg-surface-container-highest border border-transparent'
                      }`}
                    >
                      <span className={`material-symbols-outlined text-base`} style={{ fontVariationSettings: "'FILL' 1" }}>{pref.icon}</span>
                      <span className="text-sm font-medium capitalize">{pref.label}</span>
                      {form.transportPreference === pref.id && (
                        <span className="ml-auto material-symbols-outlined text-sm text-tertiary">check_circle</span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* ── Summary & Submit ──────────────────────────── */}
          <div className="rounded-xl glass border border-primary/15 p-6">
            <div className="flex flex-wrap gap-4 text-sm mb-6">
              {[
                { label: 'Route', value: form.source ? `${form.source} → ${DESTINATIONS.find(d => d.id === form.destination)?.name || '?'}` : '—' },
                { label: 'Budget', value: `₹${form.budget.toLocaleString('en-IN')}` },
                { label: 'Duration', value: `${form.duration} days` },
                { label: 'Travelers', value: form.travelers },
                { label: 'Style', value: form.travelStyle },
              ].map(item => (
                <div key={item.label} className="flex flex-col gap-0.5">
                  <span className="text-xs font-label text-on-surface-variant uppercase tracking-wider">{item.label}</span>
                  <span className="font-semibold text-on-surface capitalize">{item.value}</span>
                </div>
              ))}
            </div>

            <button
              type="submit"
              className="btn-press w-full py-4 rounded-xl bg-primary text-on-primary font-headline font-bold text-lg shadow-glow-cta hover:shadow-[0_20px_60px_rgba(0,170,179,0.5)] hover:scale-[1.01] transition-all flex items-center justify-center gap-3"
            >
              <span className="material-symbols-outlined text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>travel_explore</span>
              Generate My Optimal Itinerary
              <span className="material-symbols-outlined">arrow_forward</span>
            </button>
            <p className="text-xs text-center text-on-surface-variant mt-3">
              AI-powered planning takes 10–30 seconds · Your data stays private
            </p>
          </div>
        </form>
      </div>
    </div>
  )
}
