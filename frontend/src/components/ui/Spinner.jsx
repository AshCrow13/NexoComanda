export default function Spinner({ label = "Cargando..." }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-10 text-stone-500 dark:text-stone-400">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-200 border-t-brand-600 dark:border-stone-700 dark:border-t-brand-500" />
      <span className="text-sm">{label}</span>
    </div>
  );
}
