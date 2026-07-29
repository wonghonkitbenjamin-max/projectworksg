/**
 * Decorative flat-style illustration of a marking desk: laptop showing an
 * analysed report, a paper report with an annotation, and a pen. Inline SVG
 * so it ships with the app (no external assets) and can restyle per theme
 * via Tailwind classes.
 */
export function DeskIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 480 340"
      role="img"
      aria-hidden="true"
      className={className}
    >
      {/* soft backdrop blob */}
      <ellipse cx="240" cy="180" rx="220" ry="140" className="fill-indigo-100/70 dark:fill-indigo-500/10" />

      {/* desk */}
      <rect x="20" y="284" width="440" height="10" rx="5" className="fill-slate-300 dark:fill-slate-700" />

      {/* paper report, slightly tilted */}
      <g transform="rotate(-8 120 190)">
        <rect x="52" y="110" width="132" height="168" rx="8" className="fill-white stroke-slate-300 dark:fill-slate-800 dark:stroke-slate-600" strokeWidth="2" />
        <rect x="68" y="128" width="72" height="8" rx="4" className="fill-slate-400 dark:fill-slate-500" />
        <rect x="68" y="146" width="100" height="5" rx="2.5" className="fill-slate-300 dark:fill-slate-600" />
        <rect x="68" y="158" width="100" height="5" rx="2.5" className="fill-slate-300 dark:fill-slate-600" />
        <rect x="68" y="170" width="84" height="5" rx="2.5" className="fill-slate-300 dark:fill-slate-600" />
        {/* highlighted evidence line */}
        <rect x="66" y="182" width="92" height="11" rx="4" className="fill-amber-200/80 dark:fill-amber-400/25" />
        <rect x="68" y="185" width="88" height="5" rx="2.5" className="fill-slate-400 dark:fill-slate-500" />
        <rect x="68" y="200" width="100" height="5" rx="2.5" className="fill-slate-300 dark:fill-slate-600" />
        <rect x="68" y="212" width="64" height="5" rx="2.5" className="fill-slate-300 dark:fill-slate-600" />
        {/* margin annotation */}
        <circle cx="160" cy="238" r="14" className="fill-emerald-100 stroke-emerald-400 dark:fill-emerald-500/15 dark:stroke-emerald-500" strokeWidth="2" />
        <path d="M153 238 l5 5 l9 -10" fill="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="stroke-emerald-500" />
      </g>

      {/* laptop */}
      <g>
        <rect x="212" y="96" width="204" height="140" rx="10" className="fill-slate-700 dark:fill-slate-600" />
        <rect x="222" y="106" width="184" height="120" rx="5" className="fill-white dark:fill-slate-900" />
        {/* screen: mini analysis UI */}
        <rect x="234" y="118" width="80" height="7" rx="3.5" className="fill-slate-700 dark:fill-slate-300" />
        {/* three lens chips */}
        <rect x="234" y="134" width="50" height="12" rx="6" className="fill-indigo-500" />
        <rect x="290" y="134" width="50" height="12" rx="6" className="fill-indigo-200 dark:fill-indigo-500/30" />
        <rect x="346" y="134" width="50" height="12" rx="6" className="fill-indigo-200 dark:fill-indigo-500/30" />
        {/* quote block */}
        <rect x="234" y="156" width="4" height="30" rx="2" className="fill-indigo-400" />
        <rect x="244" y="158" width="118" height="5" rx="2.5" className="fill-slate-300 dark:fill-slate-600" />
        <rect x="244" y="169" width="140" height="5" rx="2.5" className="fill-slate-300 dark:fill-slate-600" />
        <rect x="244" y="180" width="96" height="5" rx="2.5" className="fill-slate-300 dark:fill-slate-600" />
        {/* judgement badges */}
        <rect x="234" y="198" width="58" height="14" rx="7" className="fill-emerald-100 dark:fill-emerald-500/20" />
        <rect x="241" y="203" width="44" height="4" rx="2" className="fill-emerald-600 dark:fill-emerald-400" />
        <rect x="300" y="198" width="58" height="14" rx="7" className="fill-amber-100 dark:fill-amber-500/20" />
        <rect x="307" y="203" width="44" height="4" rx="2" className="fill-amber-600 dark:fill-amber-400" />
        {/* laptop base */}
        <path d="M196 236 h236 l14 40 a8 8 0 0 1 -8 10 h-248 a8 8 0 0 1 -8 -10 z" className="fill-slate-300 dark:fill-slate-700" />
        <rect x="284" y="248" width="60" height="8" rx="4" className="fill-slate-400/70 dark:fill-slate-600" />
      </g>

      {/* pen */}
      <g transform="rotate(14 110 300)">
        <rect x="36" y="296" width="118" height="10" rx="5" className="fill-indigo-500" />
        <path d="M154 296 l20 5 l-20 5 z" className="fill-amber-400" />
        <path d="M172 299.5 l6 1.5 l-6 1.5 z" className="fill-slate-700 dark:fill-slate-300" />
        <rect x="36" y="296" width="24" height="10" rx="5" className="fill-indigo-700" />
      </g>

      {/* floating check chip */}
      <g>
        <rect x="392" y="60" width="64" height="26" rx="13" className="fill-white stroke-slate-200 dark:fill-slate-800 dark:stroke-slate-600" strokeWidth="2" />
        <circle cx="408" cy="73" r="8" className="fill-emerald-500" />
        <path d="M404 73 l3 3 l5 -6" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="stroke-white" />
        <rect x="422" y="70" width="26" height="6" rx="3" className="fill-slate-300 dark:fill-slate-600" />
      </g>
    </svg>
  );
}
