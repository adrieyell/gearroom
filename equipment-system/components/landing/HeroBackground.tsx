export function HeroBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div className="absolute top-[28%] -left-40 size-80 rounded-full bg-gradient-to-br from-sky-300/60 via-blue-200/35 to-indigo-300/50 sm:-left-32 sm:size-96" />
      <div className="absolute top-[42%] -right-48 size-96 rounded-full bg-gradient-to-br from-indigo-300/50 via-blue-200/35 to-sky-300/60 sm:-right-40 sm:size-[30rem]" />

      <div className="pattern-dots absolute inset-0" />
    </div>
  )
}
