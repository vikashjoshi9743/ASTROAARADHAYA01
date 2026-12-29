/**
 * Delicate golden-floral editorial divider for ASTRO AARADHYA's women-only sanctuary.
 */
export function FloralDivider({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center gap-3 py-4 sm:py-5 select-none ${className}`}
    >
      <span className="h-px w-16 sm:w-28 bg-gradient-to-r from-transparent to-[#C89535]/60" />
      <svg
        viewBox="0 0 36 24"
        fill="none"
        className="w-8 h-5 text-[#C89535] shrink-0"
      >
        <path
          d="M18 3C16.2 7.2 14 10.5 14 14.5C14 17.5 15.8 19.5 18 19.5C20.2 19.5 22 17.5 22 14.5C22 10.5 19.8 7.2 18 3Z"
          stroke="currentColor"
          strokeWidth="1.3"
          fill="#F5E6C4"
        />
        <path
          d="M14 14.5C10.5 14 7.5 11.8 6 8.5C9.8 9 12.6 10.8 14 14.5Z"
          stroke="currentColor"
          strokeWidth="1.2"
          fill="#FCF7ED"
        />
        <path
          d="M22 14.5C25.5 14 28.5 11.8 30 8.5C26.2 9 23.4 10.8 22 14.5Z"
          stroke="currentColor"
          strokeWidth="1.2"
          fill="#FCF7ED"
        />
        <circle cx="18" cy="21.5" r="1.2" fill="currentColor" />
      </svg>
      <span className="h-px w-16 sm:w-28 bg-gradient-to-l from-transparent to-[#C89535]/60" />
    </div>
  );
}

