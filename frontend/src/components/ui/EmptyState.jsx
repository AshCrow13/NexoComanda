export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-stone-300 bg-white/70 px-6 py-12 text-center">
      {Icon && (
        <div className="mb-3 rounded-full bg-brand-50 p-3 text-brand-600">
          <Icon className="h-6 w-6" />
        </div>
      )}
      <h3 className="font-serif text-lg font-semibold text-espresso">{title}</h3>
      {description && <p className="mt-1 max-w-md text-sm text-stone-500">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
