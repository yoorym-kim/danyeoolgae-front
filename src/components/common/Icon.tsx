const paths = {
  home: 'M4 11.5 12 4.5l8 7M6.5 10v8.5a1 1 0 0 0 1 1h9a1 1 0 0 0 1-1V10M10 19.5v-4a2 2 0 0 1 4 0v4',
  record: 'M7 4.5h10a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2ZM9 9h6M9 12.5h6M9 16h3',
  upload: 'M12 16V5.5M7.5 9.5 12 5l4.5 4.5M5 16v1.5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V16',
  trend: 'M5 19.5v-5M12 19.5V9.5M19 19.5v-15',
  more: 'M5.5 12h.01M12 12h.01M18.5 12h.01',
  pet: 'M12 12.5c-2.5 0-5 2.3-5 4.6 0 1.5 1.2 2.4 2.6 2.4 1 0 1.5-.4 2.4-.4s1.4.4 2.4.4c1.4 0 2.6-.9 2.6-2.4 0-2.3-2.5-4.6-5-4.6ZM5 11.2v.01M9.2 7v.01M14.8 7v.01M19 11.2v.01',
  zone: 'M4.5 8V6a1.5 1.5 0 0 1 1.5-1.5h2M16 4.5h2A1.5 1.5 0 0 1 19.5 6v2M19.5 16v2a1.5 1.5 0 0 1-1.5 1.5h-2M8 19.5H6A1.5 1.5 0 0 1 4.5 18v-2M9 9h6v6H9z',
  share: 'M9.5 14.5l5-5M11 7l1.8-1.8a4 4 0 0 1 5.7 5.7L16.7 12.7M13 17l-1.8 1.8a4 4 0 0 1-5.7-5.7L7.3 11.3',
  logout: 'M10 4.5H7a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h3M15 8l4 4-4 4M19 12h-9',
  account: 'M12 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM5 19.5c0-3 3-5 7-5s7 2 7 5',
  bell: 'M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 1H5l1.5-1ZM10.5 20h3',
  camera: 'M4.5 9a1.5 1.5 0 0 1 1.5-1.5h2l1.5-2h5l1.5 2h2A1.5 1.5 0 0 1 19.5 9v8a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 17V9ZM12 15.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
  plus: 'M12 5.5v13M5.5 12h13',
  edit: 'M5 19l.8-3.6L15.5 5.7a1.6 1.6 0 0 1 2.3 0l.5.5a1.6 1.6 0 0 1 0 2.3L8.6 18.2 5 19ZM13.8 7.5l2.7 2.7',
  trash: 'M5 7.5h14M9.5 7V5.5h5V7M7 7.5l.7 11h8.6l.7-11M10.3 11v4.5M13.7 11v4.5',
  play: 'M8.5 6v12l9.5-6-9.5-6Z',
  walk: 'M12 20.5s6-5.4 6-10a6 6 0 1 0-12 0c0 4.6 6 10 6 10ZM12 12.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z',
  check: 'M6 12.5l4 4 8-9',
  next: 'M9.5 6l6 6-6 6',
} as const

export type IconName = keyof typeof paths

/** 글자 옆에 두는 장식용 아이콘. 뜻은 항상 글자로도 적는다. */
export default function Icon({ name, className = 'size-6' }: { name: IconName; className?: string }) {
  const bold = name === 'more' || name === 'pet'
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth={bold ? 2.6 : 2} strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  )
}
