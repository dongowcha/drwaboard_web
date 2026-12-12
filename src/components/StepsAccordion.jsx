{isHeart && (
  <div className="space-y-1.5">
    <span className="block text-[10px] font-bold uppercase tracking-wider text-taupe">
      {lang === 'zh-HK' ? '心形配色方案' : 'Heart Color Option'}
    </span>
    <div className="grid grid-cols-2 gap-1.5">
      <button
        type="button"
        onClick={() => onHeartColorOption('single')}
        className={`p-2 rounded-xl text-left transition ${
          isHeartSingle
            ? 'border-2 border-terracotta bg-terracotta-soft/50 shadow-sm'
            : 'border border-sand bg-porcelain hover:border-terracotta/60'
        }`}
      >
        <div className="flex items-center justify-between gap-1">
          <span className="text-[11px] font-bold text-espresso">
            {lang === 'zh-HK' ? '單色' : 'Single Color'}
          </span>
          <span className="font-mono text-[10px] font-bold text-taupe">
            {lang === 'zh-HK' ? '已包' : 'Included'}
          </span>
        </div>
        <p className="text-[9px] text-taupe leading-snug mt-0.5">
          {lang === 'zh-HK'
            ? '頂冠、外邊、底邊同色；蛋糕身自動配淺色，中層白色'
            : 'Crown, rim & bottom match; auto pale body & white middle'}
        </p>
      </button>

      <button
        type="button"
        onClick={() => onHeartColorOption('multi')}
        className={`p-2 rounded-xl text-left transition ${
          isHeartMulti
            ? 'border-2 border-terracotta bg-terracotta-soft/50 shadow-sm'
            : 'border border-sand bg-porcelain hover:border-terracotta/60'
        }`}
      >
        <div className="flex items-center justify-between gap-1">
          <span className="text-[11px] font-bold text-espresso">
            {lang === 'zh-HK' ? '多色' : 'Multi-Color'}
          </span>
          <span className="font-mono text-[10px] font-bold text-terracotta">
            +HK${STYLE_A_EXTRA_COLOR_PRICE}/{lang === 'zh-HK' ? '色' : 'color'}
          </span>
        </div>
        <p className="text-[9px] text-taupe leading-snug mt-0.5">
          {lang === 'zh-HK'
            ? '自由配搭蛋糕身、中層及各邊緣裱花顏色'
            : 'Paint body, middle & each piping border freely'}
        </p>
      </button>
    </div>
  </div>
)}
