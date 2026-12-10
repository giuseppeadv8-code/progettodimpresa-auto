/** Icona WhatsApp disegnata con lo stesso tratto delle icone lucide (2px, angoli arrotondati). */
export function IconaWhatsapp({ className = "size-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M3.5 20.5 4.8 16.6A8.5 8.5 0 1 1 8 19.6Z" />
      <path d="M9 8.6c0 3.4 2.9 6.4 6.4 6.4l1.1-1.6-1.9-1-1 .9a4.6 4.6 0 0 1-2.9-2.9l.9-1-1-1.9Z" />
    </svg>
  );
}
