export function FibonacciText({
  text,
  className = '',
}: {
  text: string
  className?: string
}) {
  const parts = text.split(/(\s+)/)

  return (
    <span className={className} aria-label={text}>
      {parts.map((part, index) =>
        /^\s+$/.test(part) ? (
          part
        ) : (
          <span
            className="fib-word"
            aria-hidden="true"
            key={`${part}-${index}`}
          >
            {part}
          </span>
        )
      )}
    </span>
  )
}
