/** 창가에서 기다리는 강아지. 장식용 그림이라 화면 낭독기에는 읽히지 않는다. */
export default function WaitingDog({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 320 200" className={className}>
      {/* 창문 */}
      <rect x="28" y="20" width="124" height="112" rx="26" className="fill-cream" />
      <rect x="38" y="30" width="104" height="92" rx="18" className="fill-mint" />
      <circle cx="112" cy="62" r="15" className="fill-coral" />
      <path d="M38 104c18-16 36-14 52-4s34 8 52-6v10a18 18 0 0 1-18 18H56a18 18 0 0 1-18-18Z" className="fill-[#6d435a]/50" />
      <path d="M90 30v92" className="stroke-cream" strokeWidth="8" />
      <rect x="20" y="128" width="140" height="12" rx="6" className="fill-cream" />
      {/* 러그 */}
      <ellipse cx="218" cy="182" rx="92" ry="13" className="fill-coral" />
      <ellipse cx="218" cy="180" rx="72" ry="8" className="fill-coral-soft" />
      {/* 강아지: 꼬리, 몸, 앞발, 머리 */}
      <path d="M254 164c22 2 30-14 24-28" className="stroke-[#8f6079]" fill="none" strokeWidth="13" strokeLinecap="round" />
      <path d="M184 178c-6-40 6-72 34-72s50 30 44 72Z" className="fill-cream" />
      <path d="M238 128c14 8 24 28 24 50h-26c-8-18-8-36 2-50Z" className="fill-[#6d435a]/25" />
      <path d="M198 148v26M220 148v26" className="stroke-plum/15" strokeWidth="3" strokeLinecap="round" />
      <rect x="184" y="168" width="28" height="14" rx="7" className="fill-cream" />
      <rect x="212" y="168" width="28" height="14" rx="7" className="fill-cream" />
      <path d="M186 114c18 12 42 12 58 0l2 9c-18 13-44 13-62 0Z" className="fill-coral" />
      <circle cx="214" cy="130" r="6" className="fill-plum" />
      <path d="M212 40c28 0 44 18 44 41s-18 38-44 38-42-15-42-38 14-41 42-41Z" className="fill-cream" />
      <path d="M188 44c-16-8-32 4-34 24-2 17 2 32 11 32s12-14 15-27c2-11 4-21 8-29Z" className="fill-[#8f6079]" />
      <path d="M238 44c16-8 32 4 34 24 2 17-2 32-11 32s-12-14-15-27c-2-11-4-21-8-29Z" className="fill-[#8f6079]" />
      <circle cx="194" cy="78" r="5.5" className="fill-plum" />
      <circle cx="226" cy="78" r="5.5" className="fill-plum" />
      <circle cx="196" cy="76" r="1.8" className="fill-white" />
      <circle cx="228" cy="76" r="1.8" className="fill-white" />
      <ellipse cx="184" cy="91" rx="7" ry="4.5" className="fill-coral/50" />
      <ellipse cx="237" cy="91" rx="7" ry="4.5" className="fill-coral/50" />
      <path d="M203 88c0-3 3-4 7-4s7 1 7 4-4 7-7 7-7-4-7-7Z" className="fill-plum" />
      <path d="M210 95v4m0 0c-3 5-8 5-11 1m11-1c3 5 8 5 11 1" className="stroke-plum" fill="none" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  )
}
