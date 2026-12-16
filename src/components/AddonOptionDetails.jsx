import {
  FLOWER_DOUBLE_PRICE,
  FLOWER_SINGLE_PRICE,
  FLOWER_SWATCHES,
  RIBBON_BOW_SWATCHES,
  TEXT_SWATCHES,
} from '../constants/cakeOptions.js';
import { getLocalizedColorName, getText } from '../i18n/translations.js';
import { getColorName } from '../utils/colorAndFormat.js';
import MiniColorControl from './MiniColorControl.jsx';

const colorLabel = (lang, hex) => getLocalizedColorName(lang, hex, getColorName(hex));

// Option controls for one checked add-on (flower, bow, alphabet, caramel, ganache).
export default function AddonOptionDetails({ addonKey, addons = {}, setState, lang = 'en' }) {
  const update = (patch) =>
    setState?.((prev) => ({ ...prev, addons: { ...prev.addons, [addonKey]: true, ...patch } }));
  const modeBtn = (active) =>
    `py-1.5 px-2 rounded-lg text-[10px] font-bold transition ${
      active ? 'bg-espresso text-white' : 'bg-white border border-sand text-espresso hover:border-terracotta/60'
    }`;
  const row = (label, value) => (
    <div className="flex items-center justify-between gap-1">
      <span className="text-[10px] text-taupe font-medium">{label}</span>
      {value && <span className="text-[10px] font-semibold text-espresso">{value}</span>}
    </div>
  );

  if (addonKey === 'flower') {
    const isDouble = addons.flowerColorMode === 'double';
    return (
      <div className="space-y-2">
        <div className="grid grid-cols-2 gap-1.5">
          <button type="button" onClick={() => update({ flowerColorMode: 'single' })} className={modeBtn(!isDouble)}>
            {getText(lang, 'flowerSingleOption', FLOWER_SINGLE_PRICE)}
          </button>
          <button type="button" onClick={() => update({ flowerColorMode: 'double' })} className={modeBtn(isDouble)}>
            {getText(lang, 'flowerDoubleOption', FLOWER_DOUBLE_PRICE)}
          </button>
        </div>
        <div className="space-y-1">
          {row(getText(lang, isDouble ? 'flowerColor1Label' : 'flowerColorSingleLabel'), colorLabel(lang, addons.flowerColor1))}
          <MiniColorControl swatches={FLOWER_SWATCHES} value={addons.flowerColor1} lang={lang} allowCustom={false} onChange={(hex) => update({ flowerColor1: hex })} />
        </div>
        {isDouble && (
          <div className="space-y-1">
            {row(getText(lang, 'flowerColor2Label'), colorLabel(lang, addons.flowerColor2))}
            <MiniColorControl swatches={FLOWER_SWATCHES} value={addons.flowerColor2} lang={lang} allowCustom={false} onChange={(hex) => update({ flowerColor2: hex })} />
          </div>
        )}
      </div>
    );
  }

  if (addonKey === 'bow') {
    return (
      <div className="space-y-1">
        {row(getText(lang, 'ribbonColorLabel'), colorLabel(lang, addons.bowColor))}
        <MiniColorControl swatches={RIBBON_BOW_SWATCHES} value={addons.bowColor} lang={lang} allowCustom={false} onChange={(hex) => update({ bowColor: hex })} />
      </div>
    );
  }

  if (addonKey === 'alphabet') {
    return (
      <div className="space-y-2">
        <input
          type="text"
          maxLength={24}
          value={typeof addons.alphabetText === 'string' ? addons.alphabetText : ''}
          onChange={(e) => update({ alphabetText: e.target.value })}
          placeholder="HAPPY BDAY"
          className="w-full px-2.5 py-1.5 rounded-lg border border-sand bg-white text-xs font-mono uppercase text-espresso focus:outline-none focus:border-terracotta"
        />
        <div className="space-y-1">
          {row(getText(lang, 'letterColorLabel'))}
          <MiniColorControl swatches={TEXT_SWATCHES} value={addons.alphabetColor} lang={lang} onChange={(hex) => update({ alphabetColor: hex })} />
        </div>
      </div>
    );
  }

  const noteKey = addonKey === 'caramel' ? 'caramelIncludedNote' : addonKey === 'ganache' ? 'ganacheIncludedNote' : null;
  if (!noteKey) return null;
  return <p className="text-[10px] text-taupe leading-snug">{getText(lang, noteKey)}</p>;
}