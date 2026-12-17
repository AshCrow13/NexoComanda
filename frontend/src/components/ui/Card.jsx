export default function Card({ children, className = "" }) {
  return (
    <div
      className={`rounded-xl border border-stone-200/80 bg-white shadow-sm dark:border-stone-800 dark:bg-stone-900 ${className}`}
    >
      {children}
    </div>
  );
}
