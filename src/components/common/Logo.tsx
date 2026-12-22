export default function Logo({ className = 'text-2xl' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 font-display ${className}`}>
      <img src="/favicon.svg" alt="" className="size-[1.6em]" />
      다녀올개!
    </span>
  )
}
