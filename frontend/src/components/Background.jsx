export default function Background() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      <div className="absolute inset-0 bg-soft-gradient" />
      <div className="absolute inset-0 bg-grid opacity-40" />
      <div className="absolute -left-32 -top-32 h-[420px] w-[420px] rounded-full bg-brand-400/30 blur-3xl animate-pulseGlow" />
      <div className="absolute -right-24 top-24 h-[380px] w-[380px] rounded-full bg-sky-300/30 blur-3xl animate-pulseGlow animate-delay-200" />
      <div className="absolute bottom-0 left-1/3 h-[360px] w-[360px] rounded-full bg-fuchsia-300/20 blur-3xl animate-pulseGlow animate-delay-300" />
      <div className="absolute right-1/4 top-1/2 h-24 w-24 rounded-3xl border border-white/60 bg-white/30 backdrop-blur animate-floatSlow" />
      <div className="absolute left-10 top-1/3 h-16 w-16 rotate-12 rounded-2xl border border-brand-200/60 bg-brand-100/40 animate-float" />
      <div className="absolute right-16 bottom-24 h-20 w-20 rounded-full border border-sky-200/60 bg-sky-100/40 animate-floatSlow" />
    </div>
  );
}
