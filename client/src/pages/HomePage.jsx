import { Link } from 'react-router-dom'
import { useEffect, useRef } from 'react'

const FEATURES = [
  {
    icon: 'landscape',
    title: 'Optimized Itineraries',
    description: 'Our AI considers travel times, opening hours, and real-world clustering to weave a seamless narrative through your destination.',
    size: 'large',
    color: 'text-primary',
  },
  {
    icon: 'payments',
    title: 'Budget Control',
    description: 'Dynamic cost estimation that adapts to your spending style — budget, balanced, or luxury.',
    size: 'small',
    color: 'text-secondary',
  },
  {
    icon: 'schedule',
    title: 'Time Management',
    description: 'Grouping nearby attractions and suggesting optimal visit times to maximize every hour.',
    size: 'small',
    color: 'text-tertiary',
  },
]

const DESTINATIONS = [
  { name: 'Goa', emoji: '🏖️', vibe: 'Beaches & Nightlife' },
  { name: 'Jaipur', emoji: '🏰', vibe: 'Heritage & Culture' },
  { name: 'Manali', emoji: '🏔️', vibe: 'Adventure & Snow' },
  { name: 'Kerala', emoji: '🌿', vibe: 'Nature & Wellness' },
  { name: 'Mumbai', emoji: '🌆', vibe: 'Urban & Diverse' },
]

export default function HomePage() {
  const heroRef = useRef(null)

  // Subtle parallax on scroll
  useEffect(() => {
    const handleScroll = () => {
      if (heroRef.current) {
        heroRef.current.style.transform = `translateY(${window.scrollY * 0.3}px)`
      }
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <div className="min-h-screen bg-surface">
      {/* ── Hero Section ─────────────────────────────────── */}
      <section className="relative min-h-screen flex items-center justify-center pt-20 overflow-hidden hero-gradient">
        {/* Decorative blobs */}
        <div className="absolute top-1/4 -left-20 w-96 h-96 bg-primary/8 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-secondary/8 blur-[120px] rounded-full pointer-events-none" />
        <div ref={heroRef} className="absolute inset-0 pointer-events-none">
          <div className="absolute top-20 left-1/4 w-2 h-2 rounded-full bg-primary/40 animate-pulse" style={{ animationDelay: '0s' }} />
          <div className="absolute top-40 right-1/3 w-1.5 h-1.5 rounded-full bg-secondary/40 animate-pulse" style={{ animationDelay: '1s' }} />
          <div className="absolute bottom-40 left-1/3 w-1 h-1 rounded-full bg-tertiary/40 animate-pulse" style={{ animationDelay: '2s' }} />
        </div>

        <div className="max-w-7xl mx-auto px-6 md:px-8 w-full relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left — Copy */}
          <div className="flex flex-col items-start gap-7">
            {/* Badge */}
            <div className="fade-up inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-surface-container-highest/50 border border-outline-variant/20 backdrop-blur-md">
              <span className="material-symbols-outlined text-primary text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>
                auto_awesome
              </span>
              <span className="text-xs font-label uppercase tracking-widest text-on-surface-variant font-semibold">
                AI-Powered Travel Optimization
              </span>
            </div>

            {/* Headline */}
            <h1 className="fade-up fade-up-delay-1 font-headline text-5xl md:text-7xl font-bold tracking-tighter leading-[0.92] text-on-surface">
              Plan Your Perfect{' '}
              <span className="gradient-text">Trip with AI</span>
            </h1>

            {/* Subtitle */}
            <p className="fade-up fade-up-delay-2 text-lg md:text-xl text-on-surface-variant max-w-lg leading-relaxed">
              Optimize travel based on budget, time, and preferences with the world's most advanced constraint-based travel navigator.
            </p>

            {/* CTAs */}
            <div className="fade-up fade-up-delay-3 flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
              <Link
                to="/plan"
                className="btn-press group relative px-8 py-4 rounded-xl font-headline font-bold text-base bg-surface-variant/60 backdrop-blur-2xl overflow-hidden hover:scale-[1.02] active:scale-95 transition-all"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-primary to-primary-container opacity-20 group-hover:opacity-40 transition-opacity" />
                <div className="relative flex items-center justify-center gap-2 text-primary">
                  Start Planning
                  <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform">arrow_forward</span>
                </div>
              </Link>
              <a
                href="#destinations"
                className="px-8 py-4 rounded-xl font-headline font-bold text-base text-on-surface hover:bg-surface-container-high transition-colors text-center"
              >
                Explore Destinations
              </a>
            </div>

            {/* Social proof */}
            <div className="fade-up fade-up-delay-4 flex items-center gap-4">
              <div className="flex -space-x-2">
                {['🧳', '✈️', '🗺️'].map((emoji, i) => (
                  <div key={i} className="w-8 h-8 rounded-full bg-surface-container-high border-2 border-surface flex items-center justify-center text-sm">
                    {emoji}
                  </div>
                ))}
              </div>
              <p className="text-sm text-on-surface-variant">
                <span className="text-on-surface font-semibold">20,000+</span> trips planned this month
              </p>
            </div>
          </div>

          {/* Right — Hero card */}
          <div className="relative hidden lg:block fade-up fade-up-delay-2">
            <div className="relative z-20 w-full rounded-xl overflow-hidden bg-surface-container-low shadow-ambient">
              {/* Destination image placeholder */}
              <div className="w-full aspect-square bg-gradient-to-br from-surface-container via-surface-container-high to-surface-container-highest flex items-center justify-center">
                <div className="text-center">
                  <div className="text-8xl mb-4">🏖️</div>
                  <div className="font-headline font-bold text-2xl text-on-surface">Aura Peninsula</div>
                  <div className="text-on-surface-variant text-sm mt-1">Your next destination awaits</div>
                </div>
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest via-transparent to-transparent" />

              {/* Floating Glass UI */}
              <div className="absolute bottom-6 left-6 right-6 p-5 rounded-xl glass shadow-ambient">
                <div className="flex justify-between items-center mb-4">
                  <div className="font-headline font-bold text-xl text-primary">Aura Peninsula</div>
                  <div className="flex items-center gap-1">
                    <span className="material-symbols-outlined text-secondary text-base" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                    <span className="font-label font-bold text-on-surface text-sm">4.9</span>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: 'Duration', value: '5 Days' },
                    { label: 'Budget', value: '₹24,000' },
                    { label: 'Vibe', value: 'Serene' },
                  ].map(({ label, value }) => (
                    <div key={label} className="bg-surface-container-high/40 p-2.5 rounded-lg">
                      <div className="text-[10px] font-label uppercase text-on-surface-variant mb-0.5">{label}</div>
                      <div className="text-sm font-bold text-on-surface">{value}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Floating AI card */}
            <div className="floating absolute -top-10 -right-8 z-30 p-5 rounded-xl bg-surface-container-high/80 backdrop-blur-xl shadow-xl border border-outline-variant/10 max-w-[210px]">
              <div className="flex items-center gap-2.5 mb-2.5">
                <div className="w-7 h-7 rounded-full bg-secondary-container flex items-center justify-center">
                  <span className="material-symbols-outlined text-xs text-on-secondary-container" style={{ fontVariationSettings: "'FILL' 1" }}>psychology</span>
                </div>
                <span className="text-xs font-label font-bold text-secondary">AI Prediction</span>
              </div>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                Highly compatible with your preference for coastal views and cultural experiences.
              </p>
              <div className="mt-2 h-1 bg-surface-container-highest rounded-full">
                <div className="h-full w-[92%] bg-gradient-to-r from-secondary to-primary rounded-full" />
              </div>
              <div className="text-xs font-label text-secondary mt-1">92% match</div>
            </div>

            {/* Glow backdrop */}
            <div className="absolute -inset-10 bg-primary/4 blur-[100px] -z-10" />
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-50">
          <span className="text-xs font-label text-on-surface-variant uppercase tracking-widest">Scroll</span>
          <div className="w-px h-10 bg-gradient-to-b from-on-surface-variant to-transparent" />
        </div>
      </section>

      {/* ── Features Bento Grid ───────────────────────────── */}
      <section className="py-24 bg-surface-container-lowest">
        <div className="max-w-7xl mx-auto px-6 md:px-8">
          <div className="mb-14">
            <h2 className="font-headline text-4xl md:text-5xl font-bold text-on-surface mb-4 tracking-tight">
              Precision Planning
            </h2>
            <p className="text-on-surface-variant text-lg max-w-2xl leading-relaxed">
              Celestial Voyager leverages deep constraint-solving to deliver itineraries that don't just work — they inspire.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 auto-rows-[260px]">
            {/* Large feature card */}
            <div className="md:col-span-2 md:row-span-2 rounded-xl bg-surface-container p-8 md:p-10 flex flex-col justify-between overflow-hidden relative group card-hover">
              <div className="relative z-10 max-w-md">
                <span className="material-symbols-outlined text-4xl text-primary mb-5 block" style={{ fontVariationSettings: "'FILL' 1" }}>
                  landscape
                </span>
                <h3 className="font-headline text-3xl font-bold text-on-surface mb-3">Optimized Itineraries</h3>
                <p className="text-on-surface-variant text-base leading-relaxed">
                  Our AI considers travel times, opening hours, area clustering, and your personal constraints to weave a seamless narrative through your destination — day by day.
                </p>
              </div>
              {/* Decorative SVG path */}
              <div className="absolute inset-0 opacity-10 pointer-events-none">
                <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">
                  <path d="M20,10 Q60,30 80,50 Q100,70 60,90" fill="none" stroke="#99f7ff" strokeWidth="0.5" strokeDasharray="2,2" />
                  <circle cx="20" cy="10" r="1.5" fill="#99f7ff" />
                  <circle cx="80" cy="50" r="1.5" fill="#ac89ff" />
                  <circle cx="60" cy="90" r="1.5" fill="#69daff" />
                </svg>
              </div>
              {/* Bottom stats */}
              <div className="grid grid-cols-3 gap-3">
                {[
                  { value: '5', label: 'Destinations' },
                  { value: '40+', label: 'Attractions' },
                  { value: '100%', label: 'Optimized' },
                ].map(stat => (
                  <div key={stat.label} className="bg-surface-container-high/60 rounded-lg p-3">
                    <div className="font-headline font-bold text-2xl text-primary">{stat.value}</div>
                    <div className="text-xs font-label text-on-surface-variant">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Small cards */}
            <div className="rounded-xl bg-surface-container-high p-7 flex flex-col justify-end group hover:bg-surface-variant transition-colors card-hover">
              <span className="material-symbols-outlined text-secondary text-3xl mb-auto" style={{ fontVariationSettings: "'FILL' 0" }}>
                payments
              </span>
              <h4 className="font-headline text-xl font-bold text-on-surface">Budget Control</h4>
              <p className="text-on-surface-variant text-sm mt-2">Dynamic cost estimation that adapts as you tweak preferences in real-time.</p>
            </div>
            <div className="rounded-xl bg-surface-container-high p-7 flex flex-col justify-end group hover:bg-surface-variant transition-colors card-hover">
              <span className="material-symbols-outlined text-tertiary text-3xl mb-auto" style={{ fontVariationSettings: "'FILL' 0" }}>
                schedule
              </span>
              <h4 className="font-headline text-xl font-bold text-on-surface">Time Management</h4>
              <p className="text-on-surface-variant text-sm mt-2">Grouping nearby attractions and suggesting the best times to visit.</p>
            </div>

            {/* Full-width CTA bar */}
            <div className="md:col-span-3 rounded-xl bg-gradient-to-r from-surface-container to-surface-container-high p-7 flex flex-col md:flex-row items-center justify-between gap-6 border-l-4 border-primary">
              <div className="max-w-lg">
                <h4 className="font-headline text-2xl font-bold text-on-surface mb-1.5">Ready to discover your next chapter?</h4>
                <p className="text-on-surface-variant text-sm">The AI is ready to analyze your constraints. Your perfect trip is just a click away.</p>
              </div>
              <Link
                to="/plan"
                className="btn-press whitespace-nowrap px-7 py-3.5 rounded-xl bg-primary text-on-primary font-headline font-bold text-base shadow-glow-cta hover:scale-105 transition-transform flex-shrink-0"
              >
                Generate My Plan
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Destinations ─────────────────────────────────── */}
      <section id="destinations" className="py-24 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 md:px-8">
          <h2 className="font-headline text-4xl font-bold text-on-surface mb-3 tracking-tight">
            Supported Destinations
          </h2>
          <p className="text-on-surface-variant mb-12 text-lg">
            Expertly curated data for India's most beloved destinations.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {DESTINATIONS.map((dest) => (
              <Link
                key={dest.name}
                to={`/plan?destination=${dest.name.toLowerCase()}`}
                className="group p-5 rounded-xl bg-surface-container hover:bg-surface-container-high transition-all card-hover text-center"
              >
                <div className="text-4xl mb-3">{dest.emoji}</div>
                <div className="font-headline font-bold text-on-surface text-base mb-1">{dest.name}</div>
                <div className="text-xs text-on-surface-variant">{dest.vibe}</div>
                <div className="mt-3 flex items-center justify-center gap-1 text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="text-xs font-label">Plan this trip</span>
                  <span className="material-symbols-outlined text-xs">arrow_forward</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Constraints Preview ───────────────────────────── */}
      <section className="py-24 bg-surface-container-lowest relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 md:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="font-headline text-4xl md:text-5xl font-bold text-on-surface mb-5 tracking-tight">
                Master the Constraints
              </h2>
              <p className="text-on-surface-variant text-lg mb-10 leading-relaxed">
                Fine-tune every aspect of your journey with surgical precision. Our fluid interface lets you dial in your budget, pace, and interests effortlessly.
              </p>
              <div className="space-y-10">
                {/* Slider demo */}
                <div>
                  <div className="flex justify-between items-end mb-3">
                    <label className="font-headline font-bold text-on-surface">Budget Range</label>
                    <span className="font-label text-primary font-bold">₹25,000</span>
                  </div>
                  <div className="custom-slider-track">
                    <div className="custom-slider-fill" style={{ width: '65%' }} />
                    <div className="absolute top-1/2 left-[65%] -translate-y-1/2 -translate-x-1/2 w-6 h-6 bg-primary rounded-full shadow-glow-primary border-4 border-white/20" />
                  </div>
                </div>

                {/* Chip demo */}
                <div>
                  <label className="font-headline font-bold text-on-surface mb-3 block">Your Interests</label>
                  <div className="flex flex-wrap gap-2.5">
                    {['🏖️ Beaches', '🍜 Food', '🌙 Nightlife', '🏛️ Culture', '🏔️ Adventure', '🌿 Nature'].map((chip, i) => (
                      <div
                        key={chip}
                        className={`px-4 py-2 rounded-full text-sm font-medium cursor-pointer transition-all chip-glow ${
                          i < 2
                            ? 'bg-secondary-container text-on-secondary-container chip-selected-glow font-bold'
                            : 'bg-surface-container-low text-on-surface-variant hover:scale-105'
                        }`}
                      >
                        {chip}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Timeline preview cards */}
            <div className="relative">
              <div className="space-y-4">
                {[
                  { day: 'DAY 01 · 09:00 AM', name: 'Arrive & Explore Baga Beach', icon: 'beach_access', color: 'text-primary', bg: 'bg-primary/10', rotate: '-rotate-1' },
                  { day: 'DAY 02 · 10:00 AM', name: 'Amber Fort Heritage Tour', icon: 'account_balance', color: 'text-secondary', bg: 'bg-secondary/10', rotate: 'rotate-1' },
                  { day: 'DAY 03 · 07:00 AM', name: 'Rohtang Pass Snow Adventure', icon: 'ac_unit', color: 'text-tertiary', bg: 'bg-tertiary/10', rotate: '-rotate-0.5' },
                ].map((item) => (
                  <div key={item.day} className={`p-5 rounded-xl glass border border-outline-variant/10 ${item.rotate} card-hover`}>
                    <div className="flex items-center gap-4">
                      <div className={`w-11 h-11 rounded-full ${item.bg} flex items-center justify-center`}>
                        <span className={`material-symbols-outlined ${item.color}`} style={{ fontVariationSettings: "'FILL' 1" }}>{item.icon}</span>
                      </div>
                      <div>
                        <div className={`text-xs font-label ${item.color} font-bold mb-0.5`}>{item.day}</div>
                        <div className="font-headline font-bold text-on-surface">{item.name}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="absolute -inset-10 bg-secondary/4 blur-[100px] -z-10" />
            </div>
          </div>
        </div>
      </section>

      {/* ── Final CTA ─────────────────────────────────────── */}
      <section className="py-32 text-center relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full -z-10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(153,247,255,0.08)_0%,_transparent_70%)]" />
        </div>
        <div className="max-w-4xl mx-auto px-6 md:px-8 relative z-10">
          <h2 className="font-headline text-5xl md:text-7xl font-bold text-on-surface mb-6 tracking-tighter">
            Your Odyssey Awaits.
          </h2>
          <p className="text-xl text-on-surface-variant mb-10 leading-relaxed">
            Join thousands of travellers planning smarter trips with the power of AI-driven constraint optimization.
          </p>
          <Link
            to="/plan"
            className="btn-press inline-flex items-center gap-3 bg-primary text-on-primary font-headline font-bold px-12 py-5 rounded-xl text-xl shadow-glow-cta hover:shadow-[0_20px_60px_rgba(0,170,179,0.5)] transition-all hover:-translate-y-1 hover:scale-105"
          >
            <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>flight_takeoff</span>
            Start Planning Your Trip
          </Link>
        </div>
      </section>

      {/* ── Footer ───────────────────────────────────────── */}
      <footer className="bg-surface-container-lowest py-10 border-t border-outline-variant/10">
        <div className="flex flex-col md:flex-row justify-between items-center px-6 md:px-8 max-w-7xl mx-auto gap-6">
          <div className="flex items-center gap-2">
            <span className="font-headline font-bold text-primary text-lg">Celestial Voyager</span>
            <span className="text-on-surface-variant/40">·</span>
            <p className="text-sm text-on-surface-variant">© 2025 AI-Driven Exploration</p>
          </div>
          <div className="flex items-center gap-8">
            {['Privacy Policy', 'Terms', 'Support'].map(link => (
              <a key={link} href="#" className="text-sm text-on-surface-variant hover:text-on-surface transition-colors">{link}</a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  )
}
