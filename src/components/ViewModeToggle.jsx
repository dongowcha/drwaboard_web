import { getText } from '../i18n/translations.js';

export default function ViewModeToggle({ viewMode, onChange, lang, className = '' }) {
  const modes = [
    { id: 'dual', label: getText(lang, 'viewModeDual') },
    { id: 'top', label: getText(lang, 'viewModeTop') },
    { id: 'side', label: getText(lang, 'viewModeSide') },
  ];
  return (
    <div
      className={`items-center rounded-xl bg-white/95 border border-sand p-0.5 shadow-sm ${className}`}
      role="group"
      aria-label="Cake view mode"
    >
      {modes.map((v) => (
        <button
          key={v.id}
          type="button"
          onClick={() => onChange(v.id)}
          className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta ${
            viewMode === v.id
              ? 'bg-espresso text-white shadow-sm'
              : 'text-taupe hover:text-espresso hover:bg-cream'
          }`}
        >
          {v.label}
        </button>
      ))}
    </div>
  );
}