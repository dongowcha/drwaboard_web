export default function MiniColorControl({ swatches, value, onChange }) {
  const normalizedValue = String(value || '').trim().toLowerCase();

  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      {swatches.map((hex) => {
        const active =
          Boolean(normalizedValue) && hex.trim().toLowerCase() === normalizedValue;
        return (
          <button
            key={hex}
            type="button"
            title={hex}
            onClick={() => onChange(hex)}
            className={`w-5 h-5 rounded-full border transition ${
              active
                ? 'ring-2 ring-terracotta ring-offset-1 border-espresso/30 scale-105'
                : 'border-espresso/20 hover:scale-110'
            }`}
            style={{ background: hex }}
          />
        );
      })}
      <input
        type="color"
        value={value || '#5A463F'}
        title="Custom colour"
        onChange={(e) => onChange(e.target.value)}
        className="w-6 h-6 rounded-md border border-sand cursor-pointer p-0 bg-transparent ml-0.5"
      />
    </div>
  );
}
