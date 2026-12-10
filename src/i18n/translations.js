export const TRANSLATIONS = {
  en: {
    langToggleLabel: '繁體中文',
    langToggleTitle: 'Switch language to Traditional Chinese',
    studioTitle: 'Twenty Nine Cake Studio',
    studioSubtitle: 'Burn Away Cake Draw Board & Customizer',
    totalLabel: 'Total',
    resetBtn: 'Reset',
    itemizedEstimate: 'Itemized Estimate',
    estimatedTotal: 'Estimated Total',
    matchesNote: '🔥 Burn away cake comes with a complimentary box of matches.',
    baseCakeItem: ({ shapeTitle, sizeLabel, serves }) => `${shapeTitle} ${sizeLabel} Burn Away Cake (${serves})`,
    extraColorItem: ({ count, price }) => `Style A Multi-Color (${count} extra colour${count === 1 ? '' : 's'} × HK$${price})`,
    extraColorAddonLabel: ({ totalColors, count, price, cost }) =>
      `Style A Multi-Color: ${totalColors} colours (${count} extra × HK$${price} = +HK$${cost})`,
    flowerAddon: 'Flower decoration',
    flowerAddonWithPrice: 'Flower decoration (+HK$60)',
    bowAddon: ({ colorLabel }) => `Bow / Ribbon (${colorLabel})`,
    bowAddonWithPrice: ({ colorLabel }) => `Bow / Ribbon — ${colorLabel} (+HK$40)`,
    plaqueAddon: ({ text }) => `Fondant plaque ("${text || 'Plaque'}")`,
    plaqueAddonWithPrice: ({ text, font, colorLabel }) =>
      `Fondant plaque: "${text}" (${font}, ${colorLabel}) (+HK$50)`,
    alphabetAddon: ({ count, cost }) => `Fondant alphabet (${count} × $12)`,
    alphabetAddonWithPrice: ({ text, count, colorLabel, cost }) =>
      `Fondant alphabet: "${text.toUpperCase()}" (${count} letters, Fredoka, ${colorLabel}) (+HK$${cost})`,
    caramelAddon: 'Salty Caramel Sauce',
    caramelAddonWithPrice: 'Salty Caramel Sauce (+HK$20)',
    ganacheAddon: 'Chocolate Ganache',
    ganacheAddonWithPrice: 'Chocolate Ganache (+HK$20)',

    shapeRoundTitle: 'Round',
    shapeHeartTitle: 'Heart',
    styleFixedHeart: 'Fixed Heart Piping',
    styleASingle: 'Style A (Single Color & Fixed Shell Nozzle)',
    styleAMulti: 'Style A (Multi-Color & Fixed Shell Nozzle)',
    styleBRound: 'Style B (Tall Lambeth)',

    badgeStyleASingle: 'Single Color • Fixed Shell',
    badgeStyleAMultiWithCost: (cost) => `Multi-Color (+HK$${cost}) • Fixed Shell`,
    badgeStyleAMultiBase: (price) => `Multi-Color (+$${price}/extra) • Fixed Shell`,
    badgeMultiColorInquire: 'Multi-Color (Inquire)',
    badgeOneColorStandard: '1-Color Standard',

    topSummaryCalendar: ({ monthName, year, font, heartEnabled, dayOrdinal }) =>
      `${monthName} ${year} Calendar (${font}${heartEnabled ? `, Heart on ${dayOrdinal}` : ''})`,
    topSummaryMessage: ({ text, font, size }) => `Message: "${text.replace(/\n/g, ' / ')}" (${font}, ${size}px)`,
    topSummaryPhoto: ({ fileName }) => `Uploaded Top Photo${fileName ? ` (${fileName})` : ''}`,

    toastWaferLoaded: 'Top wafer photo loaded',
    toastRevealLoaded: 'Hidden reveal photo loaded',
    toastReset: 'Design reset to defaults',
    toastAppliedGrouped: (colorName) =>
      `Applied ${colorName} to Crown, Rim & Bottom (Pale base auto-matched; Middle & Swags white)`,
    toastAppliedAll: (colorName) => `Applied ${colorName} to all piping`,
    toastWixFallback: 'Open this Draw Board on your Wix site to add directly to cart.',
    toastWixSending: 'Sending custom cake to your Wix Cart…',

    wixShapeSize: 'Shape & Size',
    wixFlavour: 'Flavour',
    wixPipingStyle: 'Piping Style',
    wixTopDesign: 'Top Design',
    wixColours: 'Colours',
    wixAddons: 'Add-Ons',
    wixNone: 'None',

    step1Title: 'Step 1. Shape & Size',
    roundShapeBtn: 'Round Shape',
    heartShapeBtn: 'Heart Shape',
    servesLabel: (serves) => serves,

    step2Title: 'Step 2. Cake Flavour',

    step3Title: 'Step 3. Piping Layers & Colours',
    step3BadgeHeart: 'Heart Piping',
    step3BadgeStyleASingle: 'Style A • Single',
    step3BadgeStyleAMulti: 'Style A • Multi',
    step3BadgeStyleB: 'Style B • Lambeth',
    heartSwagsNoticeTitle: 'Heart Side Swags: Fixed Double-Tier #32',
    heartSwagsNoticeDesc: 'Customize Crown, Middle, Rim, and Bottom Border nozzles below.',
    roundStyleATitle: 'Round Style A',
    roundStyleADesc: 'Fixed Shell (#21) borders + fluted swags.',
    roundStyleBTitle: 'Round Style B',
    roundStyleBDesc: 'Tall Lambeth: #28 / E08 borders & #3 stringwork.',
    styleAOptionLabel: 'Style A Option',
    styleAMultiCountCost: (totalColors, cost) =>
      totalColors > 1 ? `${totalColors} colours (+HK$${cost})` : `${totalColors || 1} colour (+HK$0)`,
    styleASingleBtn: 'Single Color',
    includedTag: 'Incl.',
    styleASingleDesc: 'Shell fixed. Base auto pale; Middle & Swags white.',
    styleAMultiBtn: 'Multi-Color',
    perExtraColorTag: (price) => `+$${price}/clr`,
    styleAMultiDesc: 'Shell fixed. Unlock all zones (+$20 per extra colour).',
    whiteOnlyTag: (price) => `White only (+HK$0 • +$${price}/extra)`,
    firstColorInclTag: '1st incl.',
    nozzleStyleLabel: 'Nozzle Style',
    shellFixedBadge: 'Shell #21',
    layerCrownLabel: 'Crown Piping',
    layerCrownSub: 'Top layer',
    layerMiddleLabel: 'Middle Piping',
    layerMiddleSub: 'Mid stack',
    layerRimLabel: 'Rim Piping',
    layerRimSub: 'Lower stack',
    layerBottomLabel: 'Bottom Border',
    layerBottomSub: 'Cake base',
    zoneColoursLabel: 'Zone Colours',
    paintGroupedBtn: (colorName) => `Paint Grouped (${colorName})`,
    paintAllBtn: (colorName) => `Paint All (${colorName})`,
    groupedZonesTitle: 'Crown + Rim + Bottom',
    groupedZonesDesc: 'Grouped & auto-tints Cake Base',
    autoPaleLabel: 'Auto Pale',
    midAndSwagsLabel: 'Mid & Swags',
    zoneBase: 'Cake Base',
    zoneCrown: 'Crown Piping',
    zoneMiddle: 'Middle Piping',
    zoneRim: 'Rim Piping',
    zoneBottom: 'Bottom Border',
    zoneSwags: 'Side Swags',
    paintZoneTitle: (zoneLabel, colorName) => `Click to paint ${zoneLabel} with ${colorName}`,
    styleAMultiPricingNote: ({ price, cost }) =>
      `1st colour included; each extra colour adds +HK$${price} (now +HK$${cost}).`,
    multiColorInquireNote:
      'Multi-color custom design — inquire Twenty Nine Cake Studio for a quote.',

    step4Title: 'Step 4. Burn Away Top & Reveal',
    topWaferLayerLabel: 'Top Wafer Paper Layer',
    tabCalendar: 'Calendar',
    tabMessage: 'Message',
    tabPhoto: 'Photo',
    quickDatePicker: 'Quick Date Picker',
    monthLabel: 'Month',
    yearLabel: 'Year',
    dayLabel: 'Day',
    heartOnDateLabel: 'Heart on special date',
    heartColorLabel: 'Heart Colour',
    calendarFontLabel: 'Calendar Heading Font',
    calendarTextColorLabel: 'Calendar Text Colour',
    topMessageLabel: 'Top Wafer Message (Multi-line)',
    topMessagePlaceholder: 'Make a Wish!',
    messageFontLabel: 'Message Font',
    sizeLabel: 'Size',
    textColorLabel: 'Text Colour',
    topPhotoHint:
      'Upload a custom photo for the top burn-away wafer paper (clipped inside the piping border).',
    chooseTopPhotoBtn: 'Choose Top Photo…',
    removeBtn: 'Remove',
    revealLayerLabel: 'Hidden Reveal Layer',
    revealShownBadge: 'Shown when burned 🔥',
    tabRevealMessage: 'Reveal Message',
    tabRevealPhoto: 'Reveal Photo',
    revealMessageLabel: 'Hidden Reveal Message',
    revealMessagePlaceholder: 'Happy Birthday!',
    revealFontLabel: 'Reveal Font',
    revealTextColorLabel: 'Reveal Text Colour',
    revealPhotoHint:
      'Upload the hidden surprise photo revealed after the top paper burns away.',
    chooseRevealPhotoBtn: 'Choose Reveal Photo…',

    viewerPaintLabel: 'Paint:',
    viewModeDual: 'Dual',
    viewModeTop: 'Top',
    viewModeSide: 'Side',
    toggleZoomAria: 'Toggle zoom buttons',
    toggleZoomTitle: 'Zoom cake preview',
    zoomOutAria: 'Zoom out',
    zoomInAria: 'Zoom in',
    panAria: 'Pan-only mode (lock zone painting while moving)',
    panTitleZoomedOn: 'Pan-only ON (click to allow zone painting too)',
    panTitleZoomedOff: 'Lock painting while dragging (dragging already moves zoomed view)',
    panTitleDefault: 'Zoom in and pan cake',
    hoverGroupedLabel: 'Crown + Rim + Bottom (+ Auto Pale Base)',
    hoverPaintPrompt: ({ zoneLabel, colorName }) => `Click to paint ${zoneLabel || 'Cake Base'} → ${colorName}`,
    topViewHeading: 'Top View',
    sideViewHeading: 'Side Elevation',
    burnLabel: 'Burn',
    burnAria: 'Burn away progress',
    burnPause: 'Pause',
    burnReset: 'Reset',
    burnPlay: 'Burn',
    tapZoneToPaint: 'Tap zone to paint:',
    tapGroupedBtn: 'Crown + Rim + Bottom',
    tapGroupedTitle: ({ activeColorName }) =>
      `Paint Crown, Rim & Bottom together with ${activeColorName} (auto-updates pale Cake Base)`,
    lockedBaseTitle: 'Fixed to a pale tint of the chosen piping colour in Style A Single Color',
    lockedBaseText: 'Base: Auto Pale',
    lockedWhiteTitle: 'Fixed white in Style A Single Color',
    lockedWhiteText: 'Middle & Swags: White',
    tapZoneBtnTitle: ({ zoneLabel, activeColorName }) => `Paint ${zoneLabel} with ${activeColorName}`,

    swatchesTitle: 'Swatches',
    customColorTitle: 'Pick custom colour',
    swatchBtnTitle: ({ name, hex }) => `Select ${name} (${hex}), then click a cake zone to paint`,

    step5Title: 'Step 5. Add-Ons',
    optionalUpgrades: 'Optional upgrades',
    addonFlowerLabel: 'Flower decoration',
    addonBowLabel: 'Bow / Ribbon decoration',
    ribbonColorLabel: 'Ribbon Colour',
    addonPlaqueLabel: 'Fondant plaque',
    plaquePlaceholder: 'Plaque wording…',
    addonAlphabetLabel: 'Fondant alphabet on cake board',
    perLetterTag: '$12/letter',
    alphabetPlaceholder: 'Letters on front board…',
    alphabetFormula: ({ count, cost }) => `${count} letters × HK$12 = HK$${cost}`,
    addonCaramelLabel: 'Salty Caramel Sauce',
    addonGanacheLabel: 'Chocolate Ganache',
    addonNotePrefix: 'Note:',
    addonNoteBody: 'Burn away cake comes with a box of matches.',
    estimatedTotalFooter: 'Estimated Total',
    footerSummaryLine: ({ shapeTitle, size, serves, flavourName, styleLabel }) =>
      `${shapeTitle} ${size} (${serves}) • ${flavourName} • ${styleLabel}`,
    footerTopLine: ({ topLayerSummary }) => `Top: ${topLayerSummary} • Includes box of matches`,
    addToCartBtn: 'Add to Cart',

    flavourNames: {
      'earl-grey': 'Earl Grey',
      'truffle-raspberry': 'Truffle Raspberry',
      'cookie-cream': 'Cookie and cream',
    },
    flavourDescs: {
      'earl-grey': 'Earl Grey Chiffon Cake with Earl Grey Buttercream',
      'truffle-raspberry': 'Chocolate Chiffon Cake with Raspberry Buttercream',
      'cookie-cream': 'Vanilla Chiffon Cake with Vanilla Oreo Crumbs Buttercream',
    },
    months: [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December',
    ],
  },

  'zh-HK': {
    langToggleLabel: 'English',
    langToggleTitle: '切換至英文介面',
    studioTitle: 'Twenty Nine Cake Studio',
    studioSubtitle: '燃燒蛋糕（Burn Away Cake）繪圖板與客製化設計',
    totalLabel: '總計',
    resetBtn: '重設',
    itemizedEstimate: '價格明細估算',
    estimatedTotal: '預計總金額',
    matchesNote: '🔥 燃燒蛋糕均附送火柴一盒。',
    baseCakeItem: ({ shapeTitle, sizeLabel, serves }) => `${shapeTitle} ${sizeLabel} 燃燒蛋糕（${serves}）`,
    extraColorItem: ({ count, price }) => `A 款多色（額外 ${count} 種顏色 × HK$${price}）`,
    extraColorAddonLabel: ({ totalColors, count, price, cost }) =>
      `A 款多色：共 ${totalColors} 種顏色（額外 ${count} 種 × HK$${price} = +HK$${cost}）`,
    flowerAddon: '鮮花／造型花飾',
    flowerAddonWithPrice: '鮮花／造型花飾（+HK$60）',
    bowAddon: ({ colorLabel }) => `蝴蝶結／絲帶裝飾（${colorLabel}）`,
    bowAddonWithPrice: ({ colorLabel }) => `蝴蝶結／絲帶裝飾 — ${colorLabel}（+HK$40）`,
    plaqueAddon: ({ text }) => `翻糖牌（「${text || '牌匾'}」）`,
    plaqueAddonWithPrice: ({ text, font, colorLabel }) =>
      `翻糖牌：「${text}」（${font}，${colorLabel}）（+HK$50）`,
    alphabetAddon: ({ count, cost }) => `蛋糕板翻糖字母（${count} 字 × $12）`,
    alphabetAddonWithPrice: ({ text, count, colorLabel, cost }) =>
      `蛋糕板翻糖字母：「${text.toUpperCase()}」（${count} 個字母，Fredoka，${colorLabel}）（+HK$${cost}）`,
    caramelAddon: '海鹽焦糖醬',
    caramelAddonWithPrice: '海鹽焦糖醬（+HK$20）',
    ganacheAddon: '朱古力甘納許',
    ganacheAddonWithPrice: '朱古力甘納許（+HK$20）',

    shapeRoundTitle: '圓形',
    shapeHeartTitle: '心形',
    styleFixedHeart: '固定心形唧花',
    styleASingle: 'A 款（單色及固定貝殼花嘴）',
    styleAMulti: 'A 款（多色及固定貝殼花嘴）',
    styleBRound: 'B 款（高身古典藍貝斯 Lambeth）',

    badgeStyleASingle: '單色 • 固定貝殼嘴',
    badgeStyleAMultiWithCost: (cost) => `多色（+HK$${cost}）• 固定貝殼嘴`,
    badgeStyleAMultiBase: (price) => `多色（額外色 +$${price}）• 固定貝殼嘴`,
    badgeMultiColorInquire: '多色客製（歡迎查詢報價）',
    badgeOneColorStandard: '標準單色',

    topSummaryCalendar: ({ monthName, year, font, heartEnabled, dayOrdinal }) =>
      `${year}年${monthName}月曆（${font}${heartEnabled ? `，${dayOrdinal}加心形標記` : ''}）`,
    topSummaryMessage: ({ text, font, size }) => `訊息：「${text.replace(/\n/g, ' / ')}」（${font}，${size}px）`,
    topSummaryPhoto: ({ fileName }) => `已上傳頂部照片${fileName ? `（${fileName}）` : ''}`,

    toastWaferLoaded: '已載入頂部威化紙照片',
    toastRevealLoaded: '已載入隱藏驚喜照片',
    toastReset: '已重設為預設設計',
    toastAppliedGrouped: (colorName) =>
      `已將「${colorName}」套用於頂冠、下緣及底邊（蛋糕底色自動配淺色，中層與垂花維持白色）`,
    toastAppliedAll: (colorName) => `已將「${colorName}」套用於所有唧花`,
    toastWixFallback: '請於 Wix 網站開啟此繪圖板以直接加入購物車。',
    toastWixSending: '正在將客製蛋糕傳送至 Wix 購物車…',

    wixShapeSize: '形狀與尺寸',
    wixFlavour: '口味',
    wixPipingStyle: '唧花款式',
    wixTopDesign: '頂層設計',
    wixColours: '顏色配置',
    wixAddons: '附加配飾',
    wixNone: '無',

    step1Title: '步驟 1. 形狀與尺寸',
    roundShapeBtn: '圓形蛋糕',
    heartShapeBtn: '心形蛋糕',
    servesLabel: (serves) => `${serves.replace('serves', '約供')} 人享用`,

    step2Title: '步驟 2. 蛋糕口味',

    step3Title: '步驟 3. 唧花層次與顏色',
    step3BadgeHeart: '心形唧花',
    step3BadgeStyleASingle: 'A 款 • 單色',
    step3BadgeStyleAMulti: 'A 款 • 多色',
    step3BadgeStyleB: 'B 款 • 古典唧花',
    heartSwagsNoticeTitle: '心形側邊垂花：固定雙層 #32 花嘴',
    heartSwagsNoticeDesc: '你仍可在下方自訂頂冠、中層、下緣及底邊的花嘴款式。',
    roundStyleATitle: '圓形 A 款',
    roundStyleADesc: '固定貝殼（#21）邊框配凹槽垂花。',
    roundStyleBTitle: '圓形 B 款',
    roundStyleBDesc: '高身古典唧花：#28 / E08 邊框配 #3 拉線。',
    styleAOptionLabel: 'A 款顏色選項',
    styleAMultiCountCost: (totalColors, cost) =>
      totalColors > 1 ? `${totalColors} 種顏色（+HK$${cost}）` : `${totalColors || 1} 種顏色（+HK$0）`,
    styleASingleBtn: '單色款',
    includedTag: '已包',
    styleASingleDesc: '固定花嘴。底色自動配淺色；中層與垂花為白色。',
    styleAMultiBtn: '多色款',
    perExtraColorTag: (price) => `+$${price}/色`,
    styleAMultiDesc: '固定花嘴。解鎖所有區域（每多一種顏色 +$20）。',
    whiteOnlyTag: (price) => `僅白色（+HK$0 • 額外色 +$${price}）`,
    firstColorInclTag: '首色已包',
    nozzleStyleLabel: '花嘴款式',
    shellFixedBadge: '固定貝殼 #21',
    layerCrownLabel: '頂冠唧花',
    layerCrownSub: '最上層',
    layerMiddleLabel: '中層唧花',
    layerMiddleSub: '中段層疊',
    layerRimLabel: '下緣唧花',
    layerRimSub: '下段層疊',
    layerBottomLabel: '底部邊框',
    layerBottomSub: '蛋糕底座',
    zoneColoursLabel: '各區顏色',
    paintGroupedBtn: (colorName) => `套用群組色（${colorName}）`,
    paintAllBtn: (colorName) => `全部套用（${colorName}）`,
    groupedZonesTitle: '頂冠 + 下緣 + 底邊',
    groupedZonesDesc: '連動上色並自動為蛋糕底色配淺色',
    autoPaleLabel: '自動淺色',
    midAndSwagsLabel: '中層與垂花',
    zoneBase: '蛋糕底色',
    zoneCrown: '頂冠唧花',
    zoneMiddle: '中層唧花',
    zoneRim: '下緣唧花',
    zoneBottom: '底部邊框',
    zoneSwags: '側邊垂花',
    paintZoneTitle: (zoneLabel, colorName) => `點擊以「${colorName}」為「${zoneLabel}」上色`,
    styleAMultiPricingNote: ({ price, cost }) =>
      `已包含第 1 種顏色；每增加一種額外顏色加收 +HK$${price}（目前為 +HK$${cost}）。`,
    multiColorInquireNote:
      '多色客製設計——歡迎向 Twenty Nine Cake Studio 查詢詳細報價。',

    step4Title: '步驟 4. 燃燒頂層與隱藏驚喜',
    topWaferLayerLabel: '頂部威化紙層（燃燒層）',
    tabCalendar: '月曆',
    tabMessage: '文字訊息',
    tabPhoto: '照片',
    quickDatePicker: '快速選擇日期',
    monthLabel: '月份',
    yearLabel: '年份',
    dayLabel: '日期',
    heartOnDateLabel: '於指定日期加上心形標記',
    heartColorLabel: '心形顏色',
    calendarFontLabel: '月曆標題字體',
    calendarTextColorLabel: '月曆文字顏色',
    topMessageLabel: '頂部威化紙文字（可多行）',
    topMessagePlaceholder: '許個願吧！',
    messageFontLabel: '訊息字體',
    sizeLabel: '字級',
    textColorLabel: '文字顏色',
    topPhotoHint:
      '上傳自訂照片作為頂部可燃威化紙圖案（將裁切於唧花邊框內）。',
    chooseTopPhotoBtn: '選擇頂部照片…',
    removeBtn: '移除',
    revealLayerLabel: '隱藏驚喜層',
    revealShownBadge: '點燃後顯現 🔥',
    tabRevealMessage: '驚喜文字',
    tabRevealPhoto: '驚喜照片',
    revealMessageLabel: '隱藏驚喜訊息',
    revealMessagePlaceholder: '生日快樂！',
    revealFontLabel: '驚喜字體',
    revealTextColorLabel: '驚喜文字顏色',
    revealPhotoHint:
      '上傳頂層威化紙燃燒後才會顯現的隱藏驚喜照片。',
    chooseRevealPhotoBtn: '選擇驚喜照片…',

    viewerPaintLabel: '目前畫筆：',
    viewModeDual: '雙視圖',
    viewModeTop: '頂視圖',
    viewModeSide: '側視圖',
    toggleZoomAria: '切換縮放控制列',
    toggleZoomTitle: '縮放蛋糕預覽',
    zoomOutAria: '縮小',
    zoomInAria: '放大',
    panAria: '純拖曳模式（移動畫面時鎖定區域上色）',
    panTitleZoomedOn: '純拖曳模式已開啟（點擊可同時允許區域上色）',
    panTitleZoomedOff: '拖曳時鎖定上色（放大後可直接拖曳移動畫面）',
    panTitleDefault: '放大並拖曳蛋糕畫面',
    hoverGroupedLabel: '頂冠 + 下緣 + 底邊（自動配淺色底色）',
    hoverPaintPrompt: ({ zoneLabel, colorName }) => `點擊為「${zoneLabel || '蛋糕底色'}」上色 → ${colorName}`,
    topViewHeading: '頂視圖',
    sideViewHeading: '側視立面圖',
    burnLabel: '燃燒',
    burnAria: '燃燒進度',
    burnPause: '暫停',
    burnReset: '重設',
    burnPlay: '燃燒',
    tapZoneToPaint: '點選區域上色：',
    tapGroupedBtn: '頂冠 + 下緣 + 底邊',
    tapGroupedTitle: ({ activeColorName }) =>
      `同時以「${activeColorName}」為頂冠、下緣及底邊上色（自動更新淺色蛋糕底色）`,
    lockedBaseTitle: 'A 款單色模式下固定為所選唧花顏色的淺色調',
    lockedBaseText: '底色：自動淺色',
    lockedWhiteTitle: 'A 款單色模式下固定為白色',
    lockedWhiteText: '中層與垂花：白色',
    tapZoneBtnTitle: ({ zoneLabel, activeColorName }) => `以「${activeColorName}」為「${zoneLabel}」上色`,

    swatchesTitle: '色票',
    customColorTitle: '自訂顏色',
    swatchBtnTitle: ({ name, hex }) => `選擇「${name}」（${hex}），再點擊蛋糕區域上色`,

    step5Title: '步驟 5. 附加配飾',
    optionalUpgrades: '可選升級項目',
    addonFlowerLabel: '鮮花／造型花飾',
    addonBowLabel: '蝴蝶結／絲帶裝飾',
    ribbonColorLabel: '絲帶顏色',
    addonPlaqueLabel: '翻糖牌',
    plaquePlaceholder: '輸入牌匾文字…',
    addonAlphabetLabel: '蛋糕板翻糖字母',
    perLetterTag: '$12／字',
    alphabetPlaceholder: '輸入前方蛋糕板字母…',
    alphabetFormula: ({ count, cost }) => `${count} 個字母 × HK$12 = HK$${cost}`,
    addonCaramelLabel: '海鹽焦糖醬',
    addonGanacheLabel: '朱古力甘納許',
    addonNotePrefix: '備註：',
    addonNoteBody: '燃燒蛋糕均附送火柴一盒。',
    estimatedTotalFooter: '預計總金額',
    footerSummaryLine: ({ shapeTitle, size, serves, flavourName, styleLabel }) =>
      `${shapeTitle} ${size}（${serves}）• ${flavourName} • ${styleLabel}`,
    footerTopLine: ({ topLayerSummary }) => `頂層：${topLayerSummary} • 附送火柴一盒`,
    addToCartBtn: '加入購物車',

    flavourNames: {
      'earl-grey': '伯爵茶',
      'truffle-raspberry': '松露覆盆子',
      'cookie-cream': '曲奇忌廉',
    },
    flavourDescs: {
      'earl-grey': '伯爵茶戚風蛋糕配伯爵茶牛油忌廉',
      'truffle-raspberry': '朱古力戚風蛋糕配覆盆子牛油忌廉',
      'cookie-cream': '雲呢拿戚風蛋糕配雲呢拿奧利奧碎牛油忌廉',
    },
    months: [
      '1月', '2月', '3月', '4月', '5月', '6月',
      '7月', '8月', '9月', '10月', '11月', '12月',
    ],
  },
};

export function getText(lang, key, ...args) {
  const dict = TRANSLATIONS[lang] || TRANSLATIONS.en;
  const fallback = TRANSLATIONS.en;
  const val = key.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), dict);
  const resolved =
    val !== undefined
      ? val
      : key.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), fallback);

  if (typeof resolved === 'function') {
    return resolved(...args);
  }
  return resolved ?? '';
}
```[cite: 18]

### 2. `src/BurnAwayBoard.jsx`
```jsx
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ALLOWED_ZONE_IDS,
  FONT_LINK_HREF,
  FLAVOURS,
  SIZES,
  STYLE_A_EXTRA_COLOR_PRICE,
  STYLE_A_FIXED_NOZZLES,
  STYLE_A_SINGLE_GROUPED_IDS,
  STYLE_A_SINGLE_LOCKED_WHITE_IDS,
  STYLE_B_DEFAULT_NOZZLES,
  WHITE_HEX,
} from './constants/cakeOptions.js';
import { getText, TRANSLATIONS } from './i18n/translations.js';
import {
  calculateCakePricing,
  createDefaultState,
  getBorderMeta,
  getColorName,
  getDaysInMonth,
  getDistinctTintedColors,
  getPaleBaseColor,
  isMultiColorZones,
  ordinalSuffix,
} from './utils/colorAndFormat.js';
import { buildWhatsAppSummary, exportPngSpec } from './utils/exportHelpers.js';
import { buildSideViewInnerSvg, buildTopViewInnerSvg } from './utils/svgPiping.jsx';
import AddonsSection from './components/AddonsSection.jsx';
import CakeViewer from './components/CakeViewer.jsx';
import StepsAccordion from './components/StepsAccordion.jsx';
import StudioHeader from './components/StudioHeader.jsx';
import SwatchSidebar from './components/SwatchSidebar.jsx';

export default function BurnAwayBoard() {
  const [state, setState] = useState(createDefaultState);
  const [lang, setLang] = useState('en');
  const [toasts, setToasts] = useState([]);
  const [resetSignal, setResetSignal] = useState(0);

  const canvasRef = useRef(null);
  const strokesRef = useRef([]);

  const isRoundA = state.shape === 'round' && state.pipingStyle === 'A';
  const isStyleASingle = isRoundA && state.styleAColorOption === 'single';
  const isStyleAMulti = isRoundA && state.styleAColorOption === 'multi';
  const isNozzleLocked = isRoundA;

  const effectiveBaseColor = isStyleASingle ? getPaleBaseColor(state.zones.crown) : state.zones.base;
  const effectiveMiddleColor = isStyleASingle ? WHITE_HEX : state.zones.middle;
  const effectiveSwagColor = isStyleASingle ? WHITE_HEX : state.zones.swags;

  const tintedColors = useMemo(() => getDistinctTintedColors(state.zones), [state.zones]);
  const extraColorCount = isStyleAMulti ? Math.max(0, tintedColors.length - 1) : 0;
  const extraColorCost = extraColorCount * STYLE_A_EXTRA_COLOR_PRICE;
  const isMultiColor = useMemo(() => {
    if (isStyleASingle) return false;
    if (isStyleAMulti) return true;
    return isMultiColorZones(state.zones);
  }, [isStyleASingle, isStyleAMulti, state.zones]);

  const pushToast = useCallback((text) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2600);
  }, []);

  useEffect(() => {
    const linkId = 'burnaway-google-fonts';
    if (!document.getElementById(linkId)) {
      const link = document.createElement('link');
      link.id = linkId;
      link.rel = 'stylesheet';
      link.href = FONT_LINK_HREF;
      document.head.appendChild(link);
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang === 'zh-HK' ? 'zh-Hant-HK' : 'en';
  }, [lang]);

  const pricing = useMemo(
    () => calculateCakePricing(state, extraColorCount, extraColorCost, tintedColors, lang),
    [state, extraColorCount, extraColorCost, tintedColors, lang]
  );

  const shapeTitle =
    state.shape === 'heart' ? getText(lang, 'shapeHeartTitle') : getText(lang, 'shapeRoundTitle');
  const styleLabel =
    state.shape === 'heart'
      ? getText(lang, 'styleFixedHeart')
      : isStyleASingle
        ? getText(lang, 'styleASingle')
        : isStyleAMulti
          ? getText(lang, 'styleAMulti')
          : getText(lang, 'styleBRound');
  const activeFlavour = FLAVOURS.find((f) => f.id === state.flavour) || FLAVOURS[0];
  const crownMeta = getBorderMeta(isRoundA ? 'shell' : state.crownStyle);
  const middleMeta = getBorderMeta(isRoundA ? 'shell' : state.middleStyle);
  const rimMeta = getBorderMeta(isRoundA ? 'shell' : state.rimStyle);
  const bottomBorderMeta = getBorderMeta(isRoundA ? 'shell' : state.bottomBorderStyle);

  const colorModeBadgeText = isStyleASingle
    ? getText(lang, 'badgeStyleASingle')
    : isStyleAMulti
      ? extraColorCost > 0
        ? getText(lang, 'badgeStyleAMultiWithCost', extraColorCost)
        : getText(lang, 'badgeStyleAMultiBase', STYLE_A_EXTRA_COLOR_PRICE)
      : isMultiColor
        ? getText(lang, 'badgeMultiColorInquire')
        : getText(lang, 'badgeOneColorStandard');

  const topLayerSummary = useMemo(() => {
    if (state.topMode === 'calendar') {
      const monthNames = (TRANSLATIONS[lang] || TRANSLATIONS.en).months;
      const monthName = monthNames[state.calendar.month];
      const dayOrdinal =
        lang === 'zh-HK' ? `${state.calendar.day}日` : ordinalSuffix(state.calendar.day);
      return getText(lang, 'topSummaryCalendar', {
        monthName,
        year: state.calendar.year,
        font: state.calendar.font,
        heartEnabled: state.calendar.heartEnabled,
        dayOrdinal,
      });
    }
    if (state.topMode === 'message') {
      return getText(lang, 'topSummaryMessage', {
        text: state.topMsg.text,
        font: state.topMsg.font,
        size: state.topMsg.size,
      });
    }
    return getText(lang, 'topSummaryPhoto', { fileName: state.topImageName });
  }, [state.topMode, state.calendar, state.topMsg, state.topImageName, lang]);

  const paintZone = useCallback((zoneId) => {
    if (!ALLOWED_ZONE_IDS.has(zoneId)) return;
    setState((prev) => {
      const singleA = prev.shape === 'round' && prev.pipingStyle === 'A' && prev.styleAColorOption === 'single';

      if (singleA) {
        if (zoneId === 'base' || STYLE_A_SINGLE_LOCKED_WHITE_IDS.has(zoneId)) {
          return prev;
        }
        if (STYLE_A_SINGLE_GROUPED_IDS.has(zoneId)) {
          return {
            ...prev,
            zones: {
              ...prev.zones,
              base: getPaleBaseColor(prev.activeColor),
              crown: prev.activeColor,
              rim: prev.activeColor,
              bottom: prev.activeColor,
              middle: WHITE_HEX,
              swags: WHITE_HEX,
            },
          };
        }
      }

      return {
        ...prev,
        zones: {
          ...prev.zones,
          [zoneId]: prev.activeColor,
        },
      };
    });
  }, []);

  const selectSwatch = (hex, name) => {
    setState((prev) => ({
      ...prev,
      tool: 'fill',
      activeColor: hex,
      activeColorName: name || getColorName(hex),
    }));
  };

  const applySingleColorPreset = () => {
    setState((prev) => {
      const singleA = prev.shape === 'round' && prev.pipingStyle === 'A' && prev.styleAColorOption === 'single';
      return {
        ...prev,
        zones: singleA
          ? {
              base: getPaleBaseColor(prev.activeColor),
              crown: prev.activeColor,
              middle: WHITE_HEX,
              rim: prev.activeColor,
              bottom: prev.activeColor,
              swags: WHITE_HEX,
            }
          : {
              base: WHITE_HEX,
              crown: prev.activeColor,
              middle: prev.activeColor,
              rim: prev.activeColor,
              bottom: prev.activeColor,
              swags: prev.activeColor,
            },
      };
    });
    pushToast(
      isStyleASingle
        ? getText(lang, 'toastAppliedGrouped', state.activeColorName)
        : getText(lang, 'toastAppliedAll', state.activeColorName)
    );
  };

  const handleStyleAColorOption = (option) => {
    setState((prev) => {
      if (option === 'single') {
        const groupedColor =
          prev.zones.crown && prev.zones.crown.toLowerCase() !== WHITE_HEX.toLowerCase()
            ? prev.zones.crown
            : prev.activeColor;
        return {
          ...prev,
          styleAColorOption: 'single',
          ...STYLE_A_FIXED_NOZZLES,
          zones: {
            ...prev.zones,
            base: getPaleBaseColor(groupedColor),
            crown: groupedColor,
            rim: groupedColor,
            bottom: groupedColor,
            middle: WHITE_HEX,
            swags: WHITE_HEX,
          },
        };
      }

      const autoPale = getPaleBaseColor(prev.zones.crown).toLowerCase();
      const baseWasAutoPale = String(prev.zones.base || '').toLowerCase() === autoPale;
      return {
        ...prev,
        styleAColorOption: 'multi',
        ...STYLE_A_FIXED_NOZZLES,
        zones: baseWasAutoPale ? { ...prev.zones, base: WHITE_HEX } : prev.zones,
      };
    });
  };

  const handleShapeChange = (nextShape) => {
    setState((prev) => {
      const validSizes = SIZES[nextShape];
      const sizeStillValid = validSizes.some((s) => s.id === prev.size);
      const next = {
        ...prev,
        shape: nextShape,
        size: sizeStillValid ? prev.size : validSizes[0].id,
      };
      if (nextShape === 'round' && prev.pipingStyle === 'A') {
        if (prev.styleAColorOption === 'single') {
          const groupedColor = prev.zones.crown || prev.activeColor;
          return {
            ...next,
            ...STYLE_A_FIXED_NOZZLES,
            zones: {
              ...prev.zones,
              base: getPaleBaseColor(groupedColor),
              crown: groupedColor,
              rim: groupedColor,
              bottom: groupedColor,
              middle: WHITE_HEX,
              swags: WHITE_HEX,
            },
          };
        }
        return {
          ...next,
          ...STYLE_A_FIXED_NOZZLES,
        };
      }
      return next;
    });
  };

  const handlePipingPreset = (preset) => {
    setState((prev) => {
      if (preset === 'A') {
        if (prev.styleAColorOption === 'single') {
          const groupedColor = prev.zones.crown || prev.activeColor;
          return {
            ...prev,
            pipingStyle: 'A',
            ...STYLE_A_FIXED_NOZZLES,
            zones: {
              ...prev.zones,
              base: getPaleBaseColor(groupedColor),
              crown: groupedColor,
              rim: groupedColor,
              bottom: groupedColor,
              middle: WHITE_HEX,
              swags: WHITE_HEX,
            },
          };
        }
        return {
          ...prev,
          pipingStyle: 'A',
          ...STYLE_A_FIXED_NOZZLES,
        };
      }

      return {
        ...prev,
        pipingStyle: 'B',
        ...STYLE_B_DEFAULT_NOZZLES,
      };
    });
  };

  const updateCalendar = (patch) => {
    setState((prev) => {
      const next = { ...prev.calendar, ...patch };
      const maxDay = getDaysInMonth(next.year, next.month);
      if (next.day > maxDay) next.day = maxDay;
      return { ...prev, calendar: next };
    });
  };

  const handleQuickDateChange = (iso) => {
    const match = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) return;
    const year = Math.min(2030, Math.max(2024, Number(match[1])));
    const month = Number(match[2]) - 1;
    const day = Number(match[3]);
    updateCalendar({ year, month, day });
  };

  const handlePhotoUpload = (target, file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      if (target === 'top') {
        setState((prev) => ({ ...prev, topImage: dataUrl, topImageName: file.name }));
        pushToast(getText(lang, 'toastWaferLoaded'));
      } else {
        setState((prev) => ({ ...prev, revealImage: dataUrl, revealImageName: file.name }));
        pushToast(getText(lang, 'toastRevealLoaded'));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleResetDesign = () => {
    setState(createDefaultState());
    setResetSignal((n) => n + 1);
    pushToast(getText(lang, 'toastReset'));
  };

  const handleToggleLang = () => {
    setLang((prev) => (prev === 'en' ? 'zh-HK' : 'en'));
  };

  const topSvgInner = useMemo(() => buildTopViewInnerSvg(state), [state]);
  const sideSvgInner = useMemo(() => buildSideViewInnerSvg(state), [state]);

  const handleCopySpec = async () => {
    const summary = buildWhatsAppSummary({
      state,
      pricing,
      shapeTitle,
      styleLabel,
      activeFlavour,
      isStyleASingle,
      isStyleAMulti,
      isMultiColor,
      tintedColors,
      extraColorCount,
      extraColorCost,
      effectiveBaseColor,
      effectiveMiddleColor,
      effectiveSwagColor,
      crownMeta,
      middleMeta,
      rimMeta,
      bottomBorderMeta,
      strokes: strokesRef.current,
    });
    try {
      await navigator.clipboard.writeText(summary);
      pushToast('Full WhatsApp summary copied to clipboard!');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = summary;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      pushToast('Full WhatsApp summary copied!');
    }
  };

  const handleDownloadPng = async () => {
    try {
      await exportPngSpec({
        state,
        pricing,
        shapeTitle,
        styleLabel,
        activeFlavour,
        colorModeBadgeText,
        isStyleASingle,
        effectiveBaseColor,
        effectiveMiddleColor,
        effectiveSwagColor,
        crownMeta,
        middleMeta,
        rimMeta,
        bottomBorderMeta,
        tintedColors,
        extraColorCount,
        extraColorCost,
        topSvgInner,
        sideSvgInner,
        sketchCanvas: canvasRef.current,
        strokes: strokesRef.current,
      });
      pushToast('Full PNG Spec downloaded with exact fonts & colours!');
    } catch {
      pushToast('Could not export PNG — please try again');
    }
  };

  void handleCopySpec;
  void handleDownloadPng;

  const handleAddToWixCart = () => {
    if (window.parent === window) {
      pushToast(getText(lang, 'toastWixFallback'));
      return;
    }

    const flavourDisplayName = getText(lang, `flavourNames.${activeFlavour.id}`) || activeFlavour.name;

    const payload = {
      type: 'TWENTYNINE_ADD_CUSTOM_CAKE',
      spec: {
        shape: state.shape,
        size: state.size,
        flavour: flavourDisplayName,
        pipingStyle: styleLabel,
        extraColorCount,
        addons: {
          flower: state.addons.flower,
          bow: state.addons.bow,
          plaque: state.addons.plaque,
          alphabetLetters: state.addons.alphabet ? pricing.letterCount : 0,
          caramel: state.addons.caramel,
          ganache: state.addons.ganache,
        },
        summaryLines: [
          { label: getText(lang, 'wixShapeSize'), value: `${shapeTitle} ${state.size}` },
          { label: getText(lang, 'wixFlavour'), value: flavourDisplayName },
          { label: getText(lang, 'wixPipingStyle'), value: styleLabel },
          { label: getText(lang, 'wixTopDesign'), value: topLayerSummary },
          {
            label: getText(lang, 'wixColours'),
            value: `Base ${getColorName(effectiveBaseColor)} / Crown ${getColorName(state.zones.crown)} / Middle ${getColorName(effectiveMiddleColor)} / Rim ${getColorName(state.zones.rim)} / Bottom ${getColorName(state.zones.bottom)} / Swags ${getColorName(effectiveSwagColor)}`,
          },
          {
            label: getText(lang, 'wixAddons'),
            value: pricing.addonLabels.join('; ') || getText(lang, 'wixNone'),
          },
        ],
      },
    };

    window.parent.postMessage(payload, '*');
    pushToast(getText(lang, 'toastWixSending'));
  };

  return (
    <div className="min-h-screen flex flex-col bg-porcelain text-espresso antialiased">
      <style>{`
        .paint-zone { cursor: pointer; transition: filter 0.14s ease, opacity 0.14s ease; }
        .mode-fill .paint-zone:hover { filter: drop-shadow(0 0 3.5px rgba(200, 109, 81, 0.92)) brightness(1.03); }
        .board-grid {
          background-color: #FCF9F5;
          background-image: radial-gradient(#E2D7C8 1px, transparent 1px);
          background-size: 18px 18px;
        }
      `}</style>

      <div className="relative z-30 bg-porcelain border-b border-sand shadow-editorial">
        <StudioHeader
          pricing={pricing}
          onReset={handleResetDesign}
          lang={lang}
          onToggleLang={handleToggleLang}
        />

        <section className="relative z-20 max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 py-3 space-y-2.5">
          <div className="grid grid-cols-1 xl:grid-cols-[minmax(320px,4.3fr)_minmax(0,6.2fr)_minmax(120px,1.5fr)] gap-3 items-stretch">
            <StepsAccordion
              state={state}
              setState={setState}
              pricing={pricing}
              activeFlavour={activeFlavour}
              isRoundA={isRoundA}
              isStyleASingle={isStyleASingle}
              isStyleAMulti={isStyleAMulti}
              isNozzleLocked={isNozzleLocked}
              isMultiColor={isMultiColor}
              tintedColors={tintedColors}
              extraColorCount={extraColorCount}
              extraColorCost={extraColorCost}
              effectiveBaseColor={effectiveBaseColor}
              effectiveMiddleColor={effectiveMiddleColor}
              onShapeChange={handleShapeChange}
              onPipingPreset={handlePipingPreset}
              onStyleAColorOption={handleStyleAColorOption}
              onPaintZone={paintZone}
              onApplySingleColorPreset={applySingleColorPreset}
              onUpdateCalendar={updateCalendar}
              onQuickDateChange={handleQuickDateChange}
              onPhotoUpload={handlePhotoUpload}
              lang={lang}
            />

            <CakeViewer
              state={state}
              setState={setState}
              shapeTitle={shapeTitle}
              styleLabel={styleLabel}
              colorModeBadgeText={colorModeBadgeText}
              isMultiColor={isMultiColor}
              isStyleASingle={isStyleASingle}
              effectiveBaseColor={effectiveBaseColor}
              topSvgInner={topSvgInner}
              sideSvgInner={sideSvgInner}
              onPaintZone={paintZone}
              canvasRef={canvasRef}
              strokesRef={strokesRef}
              resetSignal={resetSignal}
              lang={lang}
            />

            <SwatchSidebar
              activeColor={state.activeColor}
              onSelectSwatch={selectSwatch}
              lang={lang}
            />
          </div>
        </section>
      </div>

      <AddonsSection
        state={state}
        setState={setState}
        pricing={pricing}
        shapeTitle={shapeTitle}
        activeFlavour={activeFlavour}
        styleLabel={styleLabel}
        topLayerSummary={topLayerSummary}
        onAddToCart={handleAddToWixCart}
        lang={lang}
      />

      <div className="fixed bottom-20 right-4 z-50 flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto px-4 py-2.5 rounded-xl bg-espresso text-porcelain text-xs font-semibold shadow-card border border-sand/20"
          >
            {t.text}
          </div>
        ))}
      </div>
    </div>
  );
}
```[cite: 11]

### 3. `src/components/StudioHeader.jsx`
```jsx
import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Languages, RotateCcw } from 'lucide-react';
import { getText } from '../i18n/translations.js';

export default function StudioHeader({ pricing, onReset, lang, onToggleLang }) {
  const [priceOpen, setPriceOpen] = useState(false);
  const priceWrapRef = useRef(null);

  useEffect(() => {
    if (!priceOpen) return undefined;
    const onOutside = (e) => {
      if (priceWrapRef.current && !priceWrapRef.current.contains(e.target)) {
        setPriceOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setPriceOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('touchstart', onOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('touchstart', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, [priceOpen]);

  return (
    <header className="relative z-40 border-b border-sand/70">
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 py-2 sm:py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0 flex-1">
          <h1 className="font-serif text-sm sm:text-xl font-bold tracking-tight text-espresso leading-tight truncate">
            {getText(lang, 'studioTitle')}
          </h1>
          <p className="text-[10px] sm:text-xs text-taupe font-medium tracking-wide truncate">
            {getText(lang, 'studioSubtitle')}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 ml-auto">
          <div className="relative" ref={priceWrapRef}>
            <button
              type="button"
              aria-expanded={priceOpen}
              onClick={() => setPriceOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-white border border-sand hover:border-terracotta shadow-sm transition"
            >
              <span className="text-[10px] font-bold uppercase tracking-wider text-taupe hidden sm:inline">
                {getText(lang, 'totalLabel')}
              </span>
              <span className="font-mono text-xs sm:text-sm font-bold text-espresso">
                HK${pricing.total.toLocaleString()}
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-taupe transition-transform duration-200 ${
                  priceOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {priceOpen && (
              <div className="absolute right-0 top-full mt-2 w-72 sm:w-80 rounded-2xl bg-white border border-sand shadow-card p-4 z-50 space-y-3">
                <div className="flex items-center justify-between border-b border-sand pb-2">
                  <span className="font-serif text-sm font-bold text-espresso">
                    {getText(lang, 'itemizedEstimate')}
                  </span>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-taupe">HKD</span>
                </div>
                <div className="space-y-1.5 text-xs text-espresso">
                  {pricing.items.map((item, idx) => (
                    <div key={idx} className="flex items-start justify-between gap-2">
                      <span className="text-taupe">{item.label}</span>
                      <span className="font-mono font-semibold text-espresso shrink-0">
                        HK${item.amount.toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="pt-2 border-t border-sand flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-taupe">
                    {getText(lang, 'estimatedTotal')}
                  </span>
                  <span className="font-mono text-base font-bold text-terracotta">
                    HK${pricing.total.toLocaleString()}
                  </span>
                </div>
                <p className="text-[11px] text-taupe bg-cream/70 rounded-lg px-2.5 py-1.5 border border-sand/60">
                  {getText(lang, 'matchesNote')}
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onToggleLang}
            title={getText(lang, 'langToggleTitle')}
            aria-label={getText(lang, 'langToggleTitle')}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-sand bg-white hover:border-terracotta hover:bg-terracotta-soft/40 text-xs font-semibold text-espresso transition"
          >
            <Languages className="w-3.5 h-3.5 text-terracotta shrink-0" />
            <span>{getText(lang, 'langToggleLabel')}</span>
          </button>

          <button
            type="button"
            onClick={onReset}
            title={getText(lang, 'resetBtn')}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-sand bg-white hover:border-terracotta hover:bg-terracotta-soft/40 text-xs font-semibold text-espresso transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{getText(lang, 'resetBtn')}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
```[cite: 17]

### 4. `src/components/StepsAccordion.jsx`
```jsx
import { useState } from 'react';
import { ChevronDown, Lock } from 'lucide-react';
import {
  BORDER_LAYER_TABS,
  BORDER_STYLES,
  CURATED_FONTS,
  FLAVOURS,
  HEART_SWATCHES,
  SIZES,
  STYLE_A_EXTRA_COLOR_PRICE,
  TEXT_SWATCHES,
  WHITE_HEX,
  ZONES,
} from '../constants/cakeOptions.js';
import { getText, TRANSLATIONS } from '../i18n/translations.js';
import {
  getBorderMeta,
  getColorName,
  getDaysInMonth,
  toIsoDate,
} from '../utils/colorAndFormat.js';
import { BorderStyleThumbnail } from '../utils/svgPiping.jsx';
import MiniColorControl from './MiniColorControl.jsx';

export default function StepsAccordion({
  state,
  setState,
  pricing,
  activeFlavour,
  isRoundA,
  isStyleASingle,
  isStyleAMulti,
  isNozzleLocked,
  isMultiColor,
  tintedColors,
  extraColorCount,
  extraColorCost,
  effectiveBaseColor,
  effectiveMiddleColor,
  onShapeChange,
  onPipingPreset,
  onStyleAColorOption,
  onPaintZone,
  onApplySingleColorPreset,
  onUpdateCalendar,
  onQuickDateChange,
  onPhotoUpload,
  lang = 'en',
}) {
  const [activeStep, setActiveStep] = useState(3);
  const [activeBorderTab, setActiveBorderTab] = useState('crownStyle');

  const toggleStep = (stepNum) => setActiveStep((prev) => (prev === stepNum ? null : stepNum));
  const shapeTitle =
    state.shape === 'heart' ? getText(lang, 'shapeHeartTitle') : getText(lang, 'shapeRoundTitle');
  const daysInSelectedMonth = getDaysInMonth(state.calendar.year, state.calendar.month);
  const monthNames = (TRANSLATIONS[lang] || TRANSLATIONS.en).months;

  const activeLayerMeta =
    BORDER_LAYER_TABS.find((t) => t.key === activeBorderTab) || BORDER_LAYER_TABS[0];

  const getLayerLabel = (zoneId, fallback) => {
    const map = {
      crown: getText(lang, 'layerCrownLabel'),
      middle: getText(lang, 'layerMiddleLabel'),
      rim: getText(lang, 'layerRimLabel'),
      bottom: getText(lang, 'layerBottomLabel'),
      base: getText(lang, 'zoneBase'),
      swags: getText(lang, 'zoneSwags'),
    };
    return map[zoneId] || fallback;
  };

  const getLayerSub = (key, fallback) => {
    const map = {
      crownStyle: getText(lang, 'layerCrownSub'),
      middleStyle: getText(lang, 'layerMiddleSub'),
      rimStyle: getText(lang, 'layerRimSub'),
      bottomBorderStyle: getText(lang, 'layerBottomSub'),
    };
    return map[key] || fallback;
  };

  const flavourDisplayName = getText(lang, `flavourNames.${activeFlavour.id}`) || activeFlavour.name;

  const step1SummaryBadge = `${shapeTitle} ${state.size} • HK$${pricing.basePrice.toLocaleString()}`;
  const step2SummaryBadge = flavourDisplayName;
  const step3SummaryBadge =
    state.shape === 'heart'
      ? getText(lang, 'step3BadgeHeart')
      : isStyleASingle
        ? getText(lang, 'step3BadgeStyleASingle')
        : isStyleAMulti
          ? getText(lang, 'step3BadgeStyleAMulti')
          : getText(lang, 'step3BadgeStyleB');
  const step4SummaryBadge =
    state.topMode === 'calendar'
      ? `${monthNames[state.calendar.month]} ${state.calendar.day}`
      : state.topMode === 'message'
        ? getText(lang, 'tabMessage')
        : getText(lang, 'tabPhoto');

  return (
    <aside className="order-2 xl:order-1 flex flex-col gap-2 xl:max-h-[580px] xl:overflow-y-auto xl:pr-0.5">
      {/* STEP 1 */}
      <div className="bg-white rounded-2xl border border-sand shadow-sm overflow-hidden shrink-0">
        <button
          type="button"
          aria-expanded={activeStep === 1}
          onClick={() => toggleStep(1)}
          className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left transition ${
            activeStep === 1 ? 'bg-cream/65 border-b border-sand' : 'hover:bg-cream/40'
          }`}
        >
          <div className="min-w-0">
            <h2 className="font-serif text-sm sm:text-base font-bold text-espresso truncate">
              {getText(lang, 'step1Title')}
            </h2>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="font-mono text-[11px] font-semibold text-terracotta">
              {step1SummaryBadge}
            </span>
            <ChevronDown
              className={`w-4 h-4 text-taupe transition-transform duration-200 ${
                activeStep === 1 ? 'rotate-180' : ''
              }`}
            />
          </div>
        </button>

        {activeStep === 1 && (
          <div className="p-3.5 space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onShapeChange('round')}
                className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl font-semibold text-xs transition ${
                  state.shape === 'round'
                    ? 'border-2 border-terracotta bg-terracotta-soft/60 text-espresso'
                    : 'border border-sand bg-porcelain hover:border-terracotta/60 text-espresso'
                }`}
              >
                <span className="w-3.5 h-3.5 rounded-full bg-amber-400 border border-amber-500/40 inline-block" />
                <span>{getText(lang, 'roundShapeBtn')}</span>
              </button>
              <button
                type="button"
                onClick={() => onShapeChange('heart')}
                className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl font-semibold text-xs transition ${
                  state.shape === 'heart'
                    ? 'border-2 border-terracotta bg-terracotta-soft/60 text-espresso'
                    : 'border border-sand bg-porcelain hover:border-terracotta/60 text-espresso'
                }`}
              >
                <span className="text-rose-400 text-sm leading-none">♥</span>
                <span>{getText(lang, 'heartShapeBtn')}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {SIZES[state.shape].map((s) => {
                const active = s.id === state.size;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setState((prev) => ({ ...prev, size: s.id }))}
                    className={`text-left p-2 rounded-xl transition ${
                      active
                        ? 'border-2 border-terracotta bg-terracotta-soft/55'
                        : 'border border-sand bg-porcelain hover:border-terracotta/50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-serif text-sm font-bold text-espresso">{s.label}</span>
                      <span className="font-mono text-[11px] font-bold text-terracotta">
                        HK${s.price.toLocaleString()}
                      </span>
                    </div>
                    <p className="text-[10px] text-taupe mt-0.5 capitalize">
                      {getText(lang, 'servesLabel', s.serves)}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* STEP 2 */}
      <div className="bg-white rounded-2xl border border-sand shadow-sm overflow-hidden shrink-0">
        <button
          type="button"
          aria-expanded={activeStep === 2}
          onClick={() => toggleStep(2)}
          className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left transition ${
            activeStep === 2 ? 'bg-cream/65 border-b border-sand' : 'hover:bg-cream/40'
          }`}
        >
          <div className="min-w-0">
            <h2 className="font-serif text-sm sm:text-base font-bold text-espresso truncate">
              {getText(lang, 'step2Title')}
            </h2>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-[11px] font-semibold text-taupe truncate max-w-[120px]">
              {step2SummaryBadge}
            </span>
            <ChevronDown
              className={`w-4 h-4 text-taupe transition-transform duration-200 ${
                activeStep === 2 ? 'rotate-180' : ''
              }`}
            />
          </div>
        </button>

        {activeStep === 2 && (
          <div className="p-3.5 space-y-2">
            {FLAVOURS.map((f, idx) => {
              const active = f.id === state.flavour;
              const fName = getText(lang, `flavourNames.${f.id}`) || f.name;
              const fDesc = getText(lang, `flavourDescs.${f.id}`) || f.desc;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setState((prev) => ({ ...prev, flavour: f.id }))}
                  className={`w-full text-left p-2.5 rounded-xl transition ${
                    active
                      ? 'border-2 border-terracotta bg-terracotta-soft/55'
                      : 'border border-sand bg-porcelain hover:border-terracotta/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-espresso">
                      {idx + 1}. {fName}
                    </span>
                    <span
                      className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                        active ? 'border-terracotta bg-terracotta' : 'border-sand bg-white'
                      }`}
                    >
                      {active && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                    </span>
                  </div>
                  <p className="text-[11px] text-taupe mt-0.5 leading-snug">{fDesc}</p>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* STEP 3 */}
      <div className="bg-white rounded-2xl border border-sand shadow-sm overflow-hidden shrink-0">
        <button
          type="button"
          aria-expanded={activeStep === 3}
          onClick={() => toggleStep(3)}
          className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left transition ${
            activeStep === 3 ? 'bg-cream/65 border-b border-sand' : 'hover:bg-cream/40'
          }`}
        >
          <div className="min-w-0">
            <h2 className="font-serif text-sm sm:text-base font-bold text-espresso truncate">
              {getText(lang, 'step3Title')}
            </h2>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-[11px] font-semibold text-taupe truncate max-w-[130px]">
              {step3SummaryBadge}
            </span>
            <ChevronDown
              className={`w-4 h-4 text-taupe transition-transform duration-200 ${
                activeStep === 3 ? 'rotate-180' : ''
              }`}
            />
          </div>
        </button>

        {activeStep === 3 && (
          <div className="p-3.5 space-y-3.5">
            {state.shape === 'heart' ? (
              <div className="p-2.5 rounded-xl bg-[#F9E6EB]/65 border border-[#C97B8B]/40 flex items-start gap-2">
                <span className="text-rose-500 text-base leading-none mt-0.5">♥</span>
                <div>
                  <p className="text-xs font-bold text-espresso">
                    {getText(lang, 'heartSwagsNoticeTitle')}
                  </p>
                  <p className="text-[11px] text-taupe mt-0.5">
                    {getText(lang, 'heartSwagsNoticeDesc')}
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  {[
                    {
                      id: 'A',
                      title: getText(lang, 'roundStyleATitle'),
                      desc: getText(lang, 'roundStyleADesc'),
                    },
                    {
                      id: 'B',
                      title: getText(lang, 'roundStyleBTitle'),
                      desc: getText(lang, 'roundStyleBDesc'),
                    },
                  ].map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => onPipingPreset(st.id)}
                      className={`text-left p-2.5 rounded-xl transition ${
                        state.pipingStyle === st.id
                          ? 'border-2 border-terracotta bg-terracotta-soft/55'
                          : 'border border-sand bg-porcelain hover:border-terracotta/50'
                      }`}
                    >
                      <p className="text-xs font-bold text-espresso">{st.title}</p>
                      <p className="text-[10px] text-taupe mt-0.5 leading-snug">{st.desc}</p>
                    </button>
                  ))}
                </div>

                {isRoundA && (
                  <div className="p-2.5 rounded-xl bg-cream/65 border border-sand space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-taupe">
                        {getText(lang, 'styleAOptionLabel')}
                      </span>
                      {isStyleAMulti && (
                        <span className="font-mono text-[10px] font-bold text-terracotta">
                          {getText(lang, 'styleAMultiCountCost', tintedColors.length, extraColorCost)}
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => onStyleAColorOption('single')}
                        className={`text-left p-2 rounded-xl transition ${
                          isStyleASingle
                            ? 'border-2 border-terracotta bg-white shadow-sm'
                            : 'border border-sand bg-porcelain hover:border-terracotta/60'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[11px] font-bold text-espresso">
                            {getText(lang, 'styleASingleBtn')}
                          </span>
                          <span className="font-mono text-[9px] font-bold text-taupe">
                            {getText(lang, 'includedTag')}
                          </span>
                        </div>
                        <p className="text-[10px] text-taupe mt-0.5 leading-snug">
                          {getText(lang, 'styleASingleDesc')}
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => onStyleAColorOption('multi')}
                        className={`text-left p-2 rounded-xl transition ${
                          isStyleAMulti
                            ? 'border-2 border-terracotta bg-white shadow-sm'
                            : 'border border-sand bg-porcelain hover:border-terracotta/60'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[11px] font-bold text-espresso">
                            {getText(lang, 'styleAMultiBtn')}
                          </span>
                          <span className="font-mono text-[9px] font-bold text-terracotta">
                            {getText(lang, 'perExtraColorTag', STYLE_A_EXTRA_COLOR_PRICE)}
                          </span>
                        </div>
                        <p className="text-[10px] text-taupe mt-0.5 leading-snug">
                          {getText(lang, 'styleAMultiDesc')}
                        </p>
                      </button>
                    </div>

                    {isStyleAMulti && (
                      <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1.5 border-t border-sand/70 text-[10px]">
                        <div className="flex items-center gap-1 flex-wrap">
                          {tintedColors.length === 0 ? (
                            <span className="font-mono text-taupe">
                              {getText(lang, 'whiteOnlyTag', STYLE_A_EXTRA_COLOR_PRICE)}
                            </span>
                          ) : (
                            tintedColors.map((hex) => (
                              <span
                                key={hex}
                                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-white border border-sand text-[9px] font-medium text-espresso"
                              >
                                <span
                                  className="w-2 h-2 rounded-full border border-espresso/20"
                                  style={{ background: hex }}
                                />
                                {getColorName(hex)}
                              </span>
                            ))
                          )}
                        </div>
                        <span className="font-mono font-bold text-terracotta shrink-0">
                          {extraColorCount > 0
                            ? `+HK$${extraColorCost}`
                            : getText(lang, 'firstColorInclTag')}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            <div className="pt-2.5 border-t border-sand/80 space-y-2">
              <div className="flex items-center justify-between gap-1.5 flex-wrap">
                <span className="text-[10px] font-bold uppercase tracking-wider text-taupe inline-flex items-center gap-1">
                  <span>{getText(lang, 'nozzleStyleLabel')}</span>
                  {isNozzleLocked && (
                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-cream border border-sand text-[9px] font-semibold text-espresso normal-case">
                      <Lock className="w-2.5 h-2.5 text-terracotta" />
                      {getText(lang, 'shellFixedBadge')}
                    </span>
                  )}
                </span>
                <span className="text-[10px] font-mono text-terracotta font-semibold">
                  {getBorderMeta(isNozzleLocked ? 'shell' : state[activeLayerMeta.key]).name} (
                  {getBorderMeta(isNozzleLocked ? 'shell' : state[activeLayerMeta.key]).nozzle})
                </span>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                {BORDER_LAYER_TABS.map((tab) => {
                  const isActive = activeBorderTab === tab.key;
                  const meta = getBorderMeta(isNozzleLocked ? 'shell' : state[tab.key]);
                  const dotColor =
                    tab.zoneId === 'middle' ? effectiveMiddleColor : state.zones[tab.zoneId];
                  const tabLabel = getLayerLabel(tab.zoneId, tab.label);
                  const tabSub = getLayerSub(tab.key, tab.sub);
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setActiveBorderTab(tab.key)}
                      className={`px-2 py-1.5 rounded-xl text-left transition border ${
                        isActive
                          ? 'border-terracotta bg-espresso text-white shadow-sm'
                          : 'border-sand bg-cream/60 hover:border-terracotta/60 text-espresso'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[10px] font-bold truncate">{tabLabel}</span>
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-white/40 shrink-0"
                          style={{ background: dotColor }}
                        />
                      </div>
                      <div
                        className={`text-[9px] font-mono mt-0.5 truncate ${
                          isActive ? 'text-amber-100' : 'text-taupe'
                        }`}
                      >
                        {tabSub} • {meta.name}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div
                className={`grid grid-cols-4 gap-1.5 ${
                  isNozzleLocked ? 'opacity-55 pointer-events-none select-none' : ''
                }`}
                aria-disabled={isNozzleLocked}
              >
                {BORDER_STYLES.map((b) => {
                  const active = (isNozzleLocked ? 'shell' : state[activeLayerMeta.key]) === b.id;
                  const thumbColor =
                    activeLayerMeta.zoneId === 'middle'
                      ? effectiveMiddleColor
                      : state.zones[activeLayerMeta.zoneId];
                  return (
                    <button
                      key={b.id}
                      type="button"
                      disabled={isNozzleLocked}
                      onClick={() =>
                        setState((prev) => ({
                          ...prev,
                          [activeLayerMeta.key]: b.id,
                        }))
                      }
                      className={`p-1 rounded-xl text-center transition flex flex-col items-center ${
                        active
                          ? 'border-2 border-terracotta bg-terracotta-soft/60 text-espresso shadow-sm'
                          : 'border border-sand bg-porcelain hover:border-terracotta/60 text-espresso'
                      }`}
                    >
                      <BorderStyleThumbnail style={b.id} color={thumbColor} />
                      <div className="text-[10px] font-bold leading-tight truncate w-full">
                        {b.name}
                      </div>
                      <div className="text-[8px] text-taupe font-mono mt-0.5 truncate w-full">
                        {b.nozzle}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-2.5 border-t border-sand/80 space-y-2">
              <div className="flex items-center justify-between gap-1.5 flex-wrap">
                <span className="text-[10px] font-bold uppercase tracking-wider text-taupe">
                  {getText(lang, 'zoneColoursLabel')}
                </span>
                <button
                  type="button"
                  onClick={onApplySingleColorPreset}
                  className="px-2 py-1 rounded-lg border border-sand bg-porcelain hover:border-terracotta hover:bg-terracotta-soft/40 text-[10px] font-semibold text-espresso transition"
                >
                  {isStyleASingle
                    ? getText(lang, 'paintGroupedBtn', state.activeColorName)
                    : getText(lang, 'paintAllBtn', state.activeColorName)}
                </button>
              </div>

              {isStyleASingle ? (
                <div className="space-y-1.5">
                  <button
                    type="button"
                    onClick={() => onPaintZone('crown')}
                    className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl border-2 border-terracotta/50 bg-terracotta-soft/35 hover:border-terracotta transition text-left"
                  >
                    <div className="min-w-0">
                      <span className="block text-[11px] font-bold text-espresso">
                        {getText(lang, 'groupedZonesTitle')}
                      </span>
                      <span className="block text-[9px] text-taupe">
                        {getText(lang, 'groupedZonesDesc')}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1.5 shrink-0">
                      <span className="text-[10px] font-mono text-espresso font-semibold">
                        {getColorName(state.zones.crown)}
                      </span>
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-espresso/20"
                        style={{ background: state.zones.crown }}
                      />
                    </span>
                  </button>

                  <div className="grid grid-cols-2 gap-1.5">
                    <div className="flex items-center justify-between gap-1 px-2 py-1.5 rounded-xl border border-sand/70 bg-cream/60 opacity-85">
                      <span className="inline-flex items-center gap-1 text-[10px] font-medium text-taupe truncate">
                        <Lock className="w-2.5 h-2.5 shrink-0" />
                        <span>{getText(lang, 'autoPaleLabel')}</span>
                      </span>
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-espresso/20 shrink-0"
                        style={{ background: effectiveBaseColor }}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-1 px-2 py-1.5 rounded-xl border border-sand/70 bg-cream/60 opacity-85">
                      <span className="inline-flex items-center gap-1 text-[10px] font-medium text-taupe truncate">
                        <Lock className="w-2.5 h-2.5 shrink-0" />
                        <span>{getText(lang, 'midAndSwagsLabel')}</span>
                      </span>
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-espresso/20 shrink-0"
                        style={{ background: WHITE_HEX }}
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-1.5">
                  {ZONES.map((z) => {
                    const zLabel = getLayerLabel(z.id, z.label);
                    return (
                      <button
                        key={z.id}
                        type="button"
                        onClick={() => onPaintZone(z.id)}
                        title={getText(lang, 'paintZoneTitle', zLabel, state.activeColorName)}
                        className="flex items-center justify-between gap-1.5 px-2 py-1.5 rounded-xl border border-sand bg-porcelain/70 hover:border-terracotta transition text-left"
                      >
                        <span className="text-[11px] font-semibold text-espresso truncate">
                          {zLabel}
                        </span>
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-espresso/20 shrink-0"
                          style={{ background: state.zones[z.id] }}
                        />
                      </button>
                    );
                  })}
                </div>
              )}

              {isStyleAMulti ? (
                <p className="text-[10px] px-2.5 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 font-medium">
                  {getText(lang, 'styleAMultiPricingNote', {
                    price: STYLE_A_EXTRA_COLOR_PRICE,
                    cost: extraColorCost,
                  })}
                </p>
              ) : !isStyleASingle && isMultiColor ? (
                <p className="text-[10px] px-2.5 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 font-medium">
                  {getText(lang, 'multiColorInquireNote')}
                </p>
              ) : null}
            </div>
          </div>
        )}
      </div>

      {/* STEP 4 */}
      <div className="bg-white rounded-2xl border border-sand shadow-sm overflow-hidden shrink-0">
        <button
          type="button"
          aria-expanded={activeStep === 4}
          onClick={() => toggleStep(4)}
          className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left transition ${
            activeStep === 4 ? 'bg-cream/65 border-b border-sand' : 'hover:bg-cream/40'
          }`}
        >
          <div className="min-w-0">
            <h2 className="font-serif text-sm sm:text-base font-bold text-espresso truncate">
              {getText(lang, 'step4Title')}
            </h2>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-[11px] font-semibold text-taupe truncate max-w-[110px]">
              {step4SummaryBadge}
            </span>
            <ChevronDown
              className={`w-4 h-4 text-taupe transition-transform duration-200 ${
                activeStep === 4 ? 'rotate-180' : ''
              }`}
            />
          </div>
        </button>

        {activeStep === 4 && (
          <div className="p-3.5 space-y-4">
            <div className="space-y-2.5">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-taupe">
                {getText(lang, 'topWaferLayerLabel')}
              </span>

              <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-cream border border-sand/80">
                {[
                  { id: 'calendar', label: getText(lang, 'tabCalendar') },
                  { id: 'message', label: getText(lang, 'tabMessage') },
                  { id: 'photo', label: getText(lang, 'tabPhoto') },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setState((prev) => ({ ...prev, topMode: tab.id }))}
                    className={`py-1.5 px-1.5 rounded-lg text-[11px] font-bold transition ${
                      state.topMode === tab.id
                        ? 'bg-espresso text-white shadow-sm'
                        : 'text-taupe hover:text-espresso'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {state.topMode === 'calendar' && (
                <div className="p-3 rounded-xl bg-porcelain border border-sand space-y-2.5">
                  <div>
                    <label className="block text-[10px] font-bold text-espresso mb-1">
                      {getText(lang, 'quickDatePicker')}
                    </label>
                    <input
                      type="date"
                      min="2024-01-01"
                      max="2030-12-31"
                      value={toIsoDate(
                        state.calendar.year,
                        state.calendar.month,
                        state.calendar.day
                      )}
                      onChange={(e) => onQuickDateChange(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-sand bg-white text-xs font-mono text-espresso focus:outline-none focus:border-terracotta"
                    />
                  </div>

                  <div className="grid grid-cols-12 gap-1.5">
                    <div className="col-span-5">
                      <label className="block text-[9px] font-bold uppercase tracking-wider text-taupe mb-1">
                        {getText(lang, 'monthLabel')}
                      </label>
                      <select
                        value={state.calendar.month}
                        onChange={(e) => onUpdateCalendar({ month: Number(e.target.value) })}
                        className="w-full px-2 py-1.5 rounded-lg border border-sand bg-white text-[11px] font-semibold text-espresso focus:outline-none focus:border-terracotta"
                      >
                        {monthNames.map((m, idx) => (
                          <option key={m} value={idx}>
                            {m}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-span-4">
                      <label className="block text-[9px] font-bold uppercase tracking-wider text-taupe mb-1">
                        {getText(lang, 'yearLabel')}
                      </label>
                      <select
                        value={state.calendar.year}
                        onChange={(e) => onUpdateCalendar({ year: Number(e.target.value) })}
                        className="w-full px-2 py-1.5 rounded-lg border border-sand bg-white text-[11px] font-mono font-semibold text-espresso focus:outline-none focus:border-terracotta"
                      >
                        {[2024, 2025, 2026, 2027, 2028, 2029, 2030].map((y) => (
                          <option key={y} value={y}>
                            {y}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-span-3">
                      <label className="block text-[9px] font-bold uppercase tracking-wider text-taupe mb-1">
                        {getText(lang, 'dayLabel')}
                      </label>
                      <select
                        value={state.calendar.day}
                        onChange={(e) => onUpdateCalendar({ day: Number(e.target.value) })}
                        className="w-full px-2 py-1.5 rounded-lg border border-sand bg-white text-[11px] font-mono font-semibold text-espresso focus:outline-none focus:border-terracotta"
                      >
                        {Array.from({ length: daysInSelectedMonth }, (_, i) => i + 1).map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-sand/70 space-y-2">
                    <label className="flex items-center justify-between gap-2 cursor-pointer">
                      <span className="text-[11px] font-semibold text-espresso inline-flex items-center gap-1">
                        <span className="text-rose-500">♡</span> {getText(lang, 'heartOnDateLabel')}
                      </span>
                      <input
                        type="checkbox"
                        checked={state.calendar.heartEnabled}
                        onChange={(e) => onUpdateCalendar({ heartEnabled: e.target.checked })}
                        className="w-3.5 h-3.5 rounded accent-terracotta"
                      />
                    </label>
                    <div
                      className={`space-y-1 ${
                        state.calendar.heartEnabled ? '' : 'opacity-40 pointer-events-none'
                      }`}
                    >
                      <span className="block text-[10px] text-taupe font-medium">
                        {getText(lang, 'heartColorLabel')}
                      </span>
                      <MiniColorControl
                        swatches={HEART_SWATCHES}
                        value={state.calendar.heartColor}
                        onChange={(heartColor) => onUpdateCalendar({ heartColor })}
                      />
                    </div>
                  </div>

                  <div className="pt-2 border-t border-sand/70 space-y-2">
                    <div>
                      <label className="block text-[9px] font-bold uppercase tracking-wider text-taupe mb-1">
                        {getText(lang, 'calendarFontLabel')}
                      </label>
                      <select
                        value={state.calendar.font}
                        onChange={(e) => onUpdateCalendar({ font: e.target.value })}
                        className="w-full px-2 py-1.5 rounded-lg border border-sand bg-white text-[11px] font-semibold text-espresso focus:outline-none focus:border-terracotta"
                      >
                        {CURATED_FONTS.map((f) => (
                          <option key={f.name} value={f.name}>
                            {f.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <span className="block text-[10px] text-taupe font-medium">
                        {getText(lang, 'calendarTextColorLabel')}
                      </span>
                      <MiniColorControl
                        swatches={TEXT_SWATCHES}
                        value={state.calendar.color}
                        onChange={(color) => onUpdateCalendar({ color })}
                      />
                    </div>
                  </div>
                </div>
              )}

              {state.topMode === 'message' && (
                <div className="p-3 rounded-xl bg-porcelain border border-sand space-y-2.5">
                  <div>
                    <label className="block text-[10px] font-bold text-espresso mb-1">
                      {getText(lang, 'topMessageLabel')}
                    </label>
                    <textarea
                      rows={2}
                      value={state.topMsg.text}
                      onChange={(e) =>
                        setState((prev) => ({
                          ...prev,
                          topMsg: { ...prev.topMsg, text: e.target.value },
                        }))
                      }
                      placeholder={getText(lang, 'topMessagePlaceholder')}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-sand bg-white text-xs text-espresso focus:outline-none focus:border-terracotta"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[9px] font-bold uppercase tracking-wider text-taupe mb-1">
                        {getText(lang, 'messageFontLabel')}
                      </label>
                      <select
                        value={state.topMsg.font}
                        onChange={(e) =>
                          setState((prev) => ({
                            ...prev,
                            topMsg: { ...prev.topMsg, font: e.target.value },
                          }))
                        }
                        className="w-full px-2 py-1.5 rounded-lg border border-sand bg-white text-[11px] font-semibold text-espresso focus:outline-none focus:border-terracotta"
                      >
                        {CURATED_FONTS.map((f) => (
                          <option key={f.name} value={f.name}>
                            {f.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-[9px] font-bold uppercase tracking-wider text-taupe">
                          {getText(lang, 'sizeLabel')}
                        </label>
                        <span className="font-mono text-[10px] font-bold text-terracotta">
                          {state.topMsg.size}px
                        </span>
                      </div>
                      <input
                        type="range"
                        min="11"
                        max="28"
                        value={state.topMsg.size}
                        onChange={(e) =>
                          setState((prev) => ({
                            ...prev,
                            topMsg: { ...prev.topMsg, size: Number(e.target.value) },
                          }))
                        }
                        className="w-full h-1.5 mt-1 cursor-pointer accent-terracotta"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <span className="block text-[10px] text-taupe font-medium">
                      {getText(lang, 'textColorLabel')}
                    </span>
                    <MiniColorControl
                      swatches={TEXT_SWATCHES}
                      value={state.topMsg.color}
                      onChange={(color) =>
                        setState((prev) => ({
                          ...prev,
                          topMsg: { ...prev.topMsg, color },
                        }))
                      }
                    />
                  </div>
                </div>
              )}

              {state.topMode === 'photo' && (
                <div className="p-3 rounded-xl bg-porcelain border border-sand space-y-2">
                  <p className="text-[10px] text-taupe leading-snug">
                    {getText(lang, 'topPhotoHint')}
                  </p>
                  <div className="flex items-center gap-1.5">
                    <label className="flex-1 text-center px-2.5 py-2 rounded-xl border-2 border-dashed border-sand bg-white hover:border-terracotta text-[11px] font-semibold text-espresso cursor-pointer transition truncate">
                      <span>{state.topImageName || getText(lang, 'chooseTopPhotoBtn')}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) onPhotoUpload('top', f);
                          e.target.value = '';
                        }}
                      />
                    </label>
                    {state.topImage && (
                      <button
                        type="button"
                        onClick={() =>
                          setState((prev) => ({ ...prev, topImage: null, topImageName: '' }))
                        }
                        className="px-2.5 py-2 rounded-xl border border-sand bg-white text-[11px] font-semibold text-taupe hover:text-red-600 transition"
                      >
                        {getText(lang, 'removeBtn')}
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-2.5 pt-3 border-t border-sand">
              <div className="flex items-center justify-between gap-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-taupe">
                  {getText(lang, 'revealLayerLabel')}
                </span>
                <span className="text-[10px] text-terracotta font-semibold">
                  {getText(lang, 'revealShownBadge')}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-cream border border-sand/80">
                {[
                  { id: 'message', label: getText(lang, 'tabRevealMessage') },
                  { id: 'photo', label: getText(lang, 'tabRevealPhoto') },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setState((prev) => ({ ...prev, revealMode: tab.id }))}
                    className={`py-1.5 px-2 rounded-lg text-[11px] font-bold transition ${
                      state.revealMode === tab.id
                        ? 'bg-espresso text-white shadow-sm'
                        : 'text-taupe hover:text-espresso'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {state.revealMode === 'message' ? (
                <div className="p-3 rounded-xl bg-[#F9E6EB]/45 border border-sand space-y-2.5">
                  <div>
                    <label className="block text-[10px] font-bold text-espresso mb-1">
                      {getText(lang, 'revealMessageLabel')}
                    </label>
                    <textarea
                      rows={2}
                      value={state.revealMsg.text}
                      onChange={(e) =>
                        setState((prev) => ({
                          ...prev,
                          revealMsg: { ...prev.revealMsg, text: e.target.value },
                        }))
                      }
                      placeholder={getText(lang, 'revealMessagePlaceholder')}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-sand bg-white text-xs text-espresso focus:outline-none focus:border-terracotta"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[9px] font-bold uppercase tracking-wider text-taupe mb-1">
                        {getText(lang, 'revealFontLabel')}
                      </label>
                      <select
                        value={state.revealMsg.font}
                        onChange={(e) =>
                          setState((prev) => ({
                            ...prev,
                            revealMsg: { ...prev.revealMsg, font: e.target.value },
                          }))
                        }
                        className="w-full px-2 py-1.5 rounded-lg border border-sand bg-white text-[11px] font-semibold text-espresso focus:outline-none focus:border-terracotta"
                      >
                        {CURATED_FONTS.map((f) => (
                          <option key={f.name} value={f.name}>
                            {f.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-[9px] font-bold uppercase tracking-wider text-taupe">
                          {getText(lang, 'sizeLabel')}
                        </label>
                        <span className="font-mono text-[10px] font-bold text-terracotta">
                          {state.revealMsg.size}px
                        </span>
                      </div>
                      <input
                        type="range"
                        min="11"
                        max="28"
                        value={state.revealMsg.size}
                        onChange={(e) =>
                          setState((prev) => ({
                            ...prev,
                            revealMsg: { ...prev.revealMsg, size: Number(e.target.value) },
                          }))
                        }
                        className="w-full h-1.5 mt-1 cursor-pointer accent-terracotta"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <span className="block text-[10px] text-taupe font-medium">
                      {getText(lang, 'revealTextColorLabel')}
                    </span>
                    <MiniColorControl
                      swatches={TEXT_SWATCHES}
                      value={state.revealMsg.color}
                      onChange={(color) =>
                        setState((prev) => ({
                          ...prev,
                          revealMsg: { ...prev.revealMsg, color },
                        }))
                      }
                    />
                  </div>
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-[#F9E6EB]/45 border border-sand space-y-2">
                  <p className="text-[10px] text-taupe leading-snug">
                    {getText(lang, 'revealPhotoHint')}
                  </p>
                  <div className="flex items-center gap-1.5">
                    <label className="flex-1 text-center px-2.5 py-2 rounded-xl border-2 border-dashed border-sand bg-white hover:border-terracotta text-[11px] font-semibold text-espresso cursor-pointer transition truncate">
                      <span>{state.revealImageName || getText(lang, 'chooseRevealPhotoBtn')}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) onPhotoUpload('reveal', f);
                          e.target.value = '';
                        }}
                      />
                    </label>
                    {state.revealImage && (
                      <button
                        type="button"
                        onClick={() =>
                          setState((prev) => ({
                            ...prev,
                            revealImage: null,
                            revealImageName: '',
                          }))
                        }
                        className="px-2.5 py-2 rounded-xl border border-sand bg-white text-[11px] font-semibold text-taupe hover:text-red-600 transition"
                      >
                        {getText(lang, 'removeBtn')}
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
```[cite: 18]

### 5. `src/components/CakeViewer.jsx`
```jsx
import { useCallback, useEffect, useRef, useState } from 'react';
import { Hand, Lock, ZoomIn } from 'lucide-react';
import {
  ALLOWED_ZONE_IDS,
  STYLE_A_SINGLE_GROUPED_IDS,
  VIEWER_ZOOM_LEVELS,
  ZONES,
} from '../constants/cakeOptions.js';
import { getText } from '../i18n/translations.js';

export default function CakeViewer({
  state,
  setState,
  shapeTitle,
  styleLabel,
  colorModeBadgeText,
  isMultiColor,
  isStyleASingle,
  effectiveBaseColor,
  topSvgInner,
  sideSvgInner,
  onPaintZone,
  canvasRef,
  strokesRef,
  resetSignal,
  lang = 'en',
}) {
  const [hoverZoneLabel, setHoverZoneLabel] = useState('');
  const [isBurning, setIsBurning] = useState(false);

  const [zoomControlsOpen, setZoomControlsOpen] = useState(false);
  const [viewerZoom, setViewerZoom] = useState(1);
  const [panOnlyMode, setPanOnlyMode] = useState(false);
  const [isPanning, setIsPanning] = useState(false);

  const viewportRef = useRef(null);
  const boardStageRef = useRef(null);
  const burnAnimRef = useRef(null);
  const panDragRef = useRef(null);
  const didDragRef = useRef(false);

  const zoomIndex = Math.max(0, VIEWER_ZOOM_LEVELS.indexOf(viewerZoom));
  const canZoomOut = zoomIndex > 0;
  const canZoomIn = zoomIndex < VIEWER_ZOOM_LEVELS.length - 1;
  const canPan = viewerZoom > 1;

  const getLocalizedZoneLabel = useCallback(
    (zoneId, fallbackLabel = '') => {
      const map = {
        base: getText(lang, 'zoneBase'),
        crown: getText(lang, 'zoneCrown'),
        middle: getText(lang, 'zoneMiddle'),
        rim: getText(lang, 'zoneRim'),
        bottom: getText(lang, 'zoneBottom'),
        swags: getText(lang, 'zoneSwags'),
      };
      return map[zoneId] || fallbackLabel;
    },
    [lang]
  );

  const stopBurnAnimation = useCallback(() => {
    if (burnAnimRef.current) {
      cancelAnimationFrame(burnAnimRef.current);
      burnAnimRef.current = null;
    }
    setIsBurning(false);
  }, []);

  const clearOverlayCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const stage = boardStageRef.current;
    if (!canvas || !stage) return;

    const rect = stage.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));

    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
  }, [canvasRef]);

  useEffect(() => {
    if (!resetSignal) return;
    stopBurnAnimation();
    if (strokesRef?.current) {
      strokesRef.current = [];
    }
    setViewerZoom(1);
    setZoomControlsOpen(false);
    setPanOnlyMode(false);
    setIsPanning(false);
    panDragRef.current = null;
    didDragRef.current = false;
    clearOverlayCanvas();
  }, [resetSignal, stopBurnAnimation, strokesRef, clearOverlayCanvas]);

  useEffect(() => {
    return () => {
      if (burnAnimRef.current) cancelAnimationFrame(burnAnimRef.current);
    };
  }, []);

  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp) return undefined;
    const frameId = requestAnimationFrame(() => {
      vp.scrollLeft = Math.max(0, (vp.scrollWidth - vp.clientWidth) / 2);
      vp.scrollTop = Math.max(0, (vp.scrollHeight - vp.clientHeight) / 2);
    });
    return () => cancelAnimationFrame(frameId);
  }, [viewerZoom, state.viewMode]);

  useEffect(() => {
    clearOverlayCanvas();
    const stage = boardStageRef.current;
    if (!stage || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(() => clearOverlayCanvas());
    ro.observe(stage);
    return () => ro.disconnect();
  }, [clearOverlayCanvas, state.viewMode, viewerZoom]);

  const handleZoomOut = () => {
    const nextZoom = VIEWER_ZOOM_LEVELS[Math.max(0, zoomIndex - 1)];
    setViewerZoom(nextZoom);
    if (nextZoom <= 1) {
      setPanOnlyMode(false);
      setIsPanning(false);
      panDragRef.current = null;
    }
  };

  const handleZoomIn = () => {
    setViewerZoom(VIEWER_ZOOM_LEVELS[Math.min(VIEWER_ZOOM_LEVELS.length - 1, zoomIndex + 1)]);
  };

  const handleTogglePan = () => {
    if (viewerZoom <= 1) {
      setViewerZoom(1.5);
      setPanOnlyMode(false);
      setHoverZoneLabel('');
      return;
    }
    setPanOnlyMode((prev) => {
      const next = !prev;
      if (next) setHoverZoneLabel('');
      return next;
    });
  };

  const handleViewportPointerDown = (e) => {
    if (!canPan || e.button > 0) return;
    const vp = viewportRef.current;
    if (!vp) return;
    didDragRef.current = false;
    vp.setPointerCapture?.(e.pointerId);
    panDragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startScrollLeft: vp.scrollLeft,
      startScrollTop: vp.scrollTop,
      dragging: false,
    };
  };

  const handleViewportPointerMove = (e) => {
    const drag = panDragRef.current;
    const vp = viewportRef.current;
    if (!drag || !vp || drag.pointerId !== e.pointerId) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (!drag.dragging && Math.hypot(dx, dy) > 4) {
      drag.dragging = true;
      didDragRef.current = true;
      setIsPanning(true);
      setHoverZoneLabel('');
    }
    if (drag.dragging) {
      e.preventDefault();
      vp.scrollLeft = drag.startScrollLeft - dx;
      vp.scrollTop = drag.startScrollTop - dy;
    }
  };

  const handleViewportPointerUp = (e) => {
    const drag = panDragRef.current;
    if (!drag) return;
    if (e?.pointerId != null) {
      viewportRef.current?.releasePointerCapture?.(e.pointerId);
    }
    panDragRef.current = null;
    setIsPanning(false);
    setTimeout(() => {
      didDragRef.current = false;
    }, 0);
  };

  const handleToggleBurnAnimation = () => {
    if (isBurning) {
      stopBurnAnimation();
      return;
    }

    if (state.burnPct >= 99) {
      setState((prev) => ({ ...prev, burnPct: 0 }));
      return;
    }

    setIsBurning(true);
    const startPct = state.burnPct;
    const durationMs = Math.max(800, ((100 - startPct) / 100) * 2600);
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - t, 2.2);
      const nextPct = Math.round(startPct + (100 - startPct) * eased);
      setState((prev) => ({ ...prev, burnPct: nextPct }));

      if (t < 1) {
        burnAnimRef.current = requestAnimationFrame(step);
      } else {
        burnAnimRef.current = null;
        setIsBurning(false);
      }
    };

    burnAnimRef.current = requestAnimationFrame(step);
  };

  const handleSvgMouseMove = (e) => {
    if (panOnlyMode || isPanning) {
      if (hoverZoneLabel) setHoverZoneLabel('');
      return;
    }
    const zoneEl = e.target?.closest?.('.paint-zone');
    const zoneId = zoneEl?.getAttribute?.('data-zone');
    if (!zoneId) {
      setHoverZoneLabel('');
      return;
    }
    if (isStyleASingle && STYLE_A_SINGLE_GROUPED_IDS.has(zoneId)) {
      setHoverZoneLabel(getText(lang, 'hoverGroupedLabel'));
      return;
    }
    const found = ZONES.find((z) => z.id === zoneId);
    setHoverZoneLabel(found ? getLocalizedZoneLabel(found.id, found.label) : '');
  };

  const handleSvgMouseLeave = () => {
    setHoverZoneLabel('');
  };

  const handleSvgClick = (e) => {
    if (panOnlyMode || didDragRef.current) return;
    const zoneEl = e.target?.closest?.('.paint-zone');
    const zoneId = zoneEl?.getAttribute?.('data-zone');
    if (zoneId && ALLOWED_ZONE_IDS.has(zoneId)) {
      e.stopPropagation();
      onPaintZone(zoneId);
    }
  };

  return (
    <div className="order-1 xl:order-2 bg-white rounded-2xl border border-sand shadow-sm overflow-hidden flex flex-col min-w-0">
      <div className="px-3 py-2 bg-cream/60 border-b border-sand flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className="flex items-center gap-1.5 min-w-0 truncate">
          <span className="font-semibold text-espresso truncate">
            {shapeTitle} {state.size} • {styleLabel}
          </span>
          <span
            className={`hidden sm:inline-block px-1.5 py-0.5 rounded-full border text-[10px] font-semibold shrink-0 ${
              isMultiColor
                ? 'bg-amber-50 border-amber-300 text-amber-900'
                : 'bg-porcelain border-sand text-taupe'
            }`}
          >
            {colorModeBadgeText}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0 ml-auto">
          <div className="hidden sm:flex items-center gap-1">
            <span className="text-[10px] text-taupe">{getText(lang, 'viewerPaintLabel')}</span>
            <span
              className="w-3.5 h-3.5 rounded-full border border-espresso/20 shadow-inner inline-block"
              style={{ background: state.activeColor }}
            />
            <span className="font-mono text-[10px] font-semibold text-espresso">
              {state.activeColorName}
            </span>
          </div>

          <div
            className="inline-flex items-center rounded-xl bg-white/95 border border-sand p-0.5 shadow-sm"
            role="group"
            aria-label="Cake view mode"
          >
            {[
              { id: 'dual', label: getText(lang, 'viewModeDual') },
              { id: 'top', label: getText(lang, 'viewModeTop') },
              { id: 'side', label: getText(lang, 'viewModeSide') },
            ].map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setState((prev) => ({ ...prev, viewMode: v.id }))}
                className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold transition ${
                  state.viewMode === v.id
                    ? 'bg-espresso text-white shadow-sm'
                    : 'text-taupe hover:text-espresso hover:bg-cream'
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="relative board-grid select-none flex-1 flex flex-col min-h-[290px] sm:min-h-[340px] max-h-[520px] overflow-hidden">
        <div className="absolute top-2 left-2 z-30 flex items-center gap-1 rounded-xl bg-white/95 backdrop-blur-sm border border-sand p-1 shadow-md">
          <button
            type="button"
            aria-expanded={zoomControlsOpen}
            aria-label={getText(lang, 'toggleZoomAria')}
            title={getText(lang, 'toggleZoomTitle')}
            onClick={() => setZoomControlsOpen((prev) => !prev)}
            className={`inline-flex items-center justify-center p-1.5 rounded-lg transition ${
              zoomControlsOpen || viewerZoom > 1 || panOnlyMode
                ? 'bg-espresso text-white'
                : 'text-espresso hover:bg-cream'
            }`}
          >
            <ZoomIn className="w-3.5 h-3.5 shrink-0" />
          </button>

          {zoomControlsOpen && (
            <div className="inline-flex items-center gap-0.5 pl-1 border-l border-sand/80">
              <button
                type="button"
                aria-label={getText(lang, 'zoomOutAria')}
                title={getText(lang, 'zoomOutAria')}
                disabled={!canZoomOut}
                onClick={handleZoomOut}
                className="w-7 h-7 inline-flex items-center justify-center rounded-lg text-sm font-bold text-espresso hover:bg-cream transition disabled:opacity-35 disabled:cursor-not-allowed"
              >
                -
              </button>
              <button
                type="button"
                aria-label={getText(lang, 'zoomInAria')}
                title={getText(lang, 'zoomInAria')}
                disabled={!canZoomIn}
                onClick={handleZoomIn}
                className="w-7 h-7 inline-flex items-center justify-center rounded-lg text-sm font-bold text-espresso hover:bg-cream transition disabled:opacity-35 disabled:cursor-not-allowed"
              >
                +
              </button>
              <button
                type="button"
                aria-pressed={panOnlyMode}
                aria-label={getText(lang, 'panAria')}
                title={
                  viewerZoom > 1
                    ? panOnlyMode
                      ? getText(lang, 'panTitleZoomedOn')
                      : getText(lang, 'panTitleZoomedOff')
                    : getText(lang, 'panTitleDefault')
                }
                onClick={handleTogglePan}
                className={`w-7 h-7 inline-flex items-center justify-center rounded-lg transition ${
                  panOnlyMode
                    ? 'bg-terracotta text-white shadow-sm'
                    : 'text-espresso hover:bg-cream'
                }`}
              >
                <Hand className="w-3.5 h-3.5 shrink-0" />
              </button>
            </div>
          )}
        </div>

        <div
          className={`pointer-events-none transition-opacity duration-150 absolute bottom-2 left-1/2 -translate-x-1/2 z-20 px-2.5 py-0.5 rounded-full bg-espresso/90 text-porcelain text-[10px] font-semibold shadow-md whitespace-nowrap ${
            hoverZoneLabel && !panOnlyMode && !isPanning ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {getText(lang, 'hoverPaintPrompt', {
            zoneLabel: hoverZoneLabel || getText(lang, 'zoneBase'),
            colorName: state.activeColorName,
          })}
        </div>

        <div
          ref={viewportRef}
          onPointerDown={handleViewportPointerDown}
          onPointerMove={handleViewportPointerMove}
          onPointerUp={handleViewportPointerUp}
          onPointerCancel={handleViewportPointerUp}
          className={`flex-1 overflow-auto flex touch-none ${
            canPan ? (isPanning ? 'cursor-grabbing' : 'cursor-grab') : ''
          }`}
        >
          <div
            ref={boardStageRef}
            onMouseLeave={handleSvgMouseLeave}
            style={{
              width: `${viewerZoom * 100}%`,
              minWidth: `${viewerZoom * 100}%`,
              minHeight: `${viewerZoom * 100}%`,
            }}
            className={`relative m-auto px-2 py-3 sm:px-4 sm:py-4 flex items-center justify-center transition-[width,min-width,min-height] duration-200 ${
              !panOnlyMode ? 'mode-fill' : ''
            }`}
          >
            <div
              className={`w-full grid gap-2 sm:gap-4 items-center justify-items-center relative z-0 ${
                state.viewMode === 'dual' ? 'grid-cols-2' : 'grid-cols-1'
              }`}
            >
              {state.viewMode !== 'side' && (
                <div className="w-full flex flex-col items-center min-w-0">
                  <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.14em] text-taupe mb-0.5">
                    {getText(lang, 'topViewHeading')}
                  </span>
                  <div
                    style={{
                      maxWidth: `${(state.viewMode === 'dual' ? 270 : 320) * viewerZoom}px`,
                    }}
                    className="w-full aspect-square flex items-center justify-center"
                  >
                    <svg
                      viewBox="0 0 360 360"
                      className="w-full h-full overflow-visible"
                      onMouseMove={handleSvgMouseMove}
                      onMouseLeave={handleSvgMouseLeave}
                      onClick={handleSvgClick}
                      dangerouslySetInnerHTML={{ __html: topSvgInner }}
                    />
                  </div>
                </div>
              )}

              {state.viewMode !== 'top' && (
                <div className="w-full flex flex-col items-center min-w-0">
                  <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.14em] text-taupe mb-0.5">
                    {getText(lang, 'sideViewHeading')}
                  </span>
                  <div
                    style={{
                      maxWidth: `${(state.viewMode === 'dual' ? 270 : 320) * viewerZoom}px`,
                    }}
                    className="w-full aspect-square flex items-center justify-center"
                  >
                    <svg
                      viewBox="0 0 360 360"
                      className="w-full h-full overflow-visible"
                      onMouseMove={handleSvgMouseMove}
                      onMouseLeave={handleSvgMouseLeave}
                      onClick={handleSvgClick}
                      dangerouslySetInnerHTML={{ __html: sideSvgInner }}
                    />
                  </div>
                </div>
              )}
            </div>

            <canvas
              ref={canvasRef}
              className="absolute inset-0 w-full h-full z-10 pointer-events-none"
            />
          </div>
        </div>
      </div>

      <div className="border-t border-sand bg-porcelain/90 px-2.5 sm:px-3.5 py-2 space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold text-espresso inline-flex items-center gap-1 shrink-0">
            <span aria-hidden="true">🔥</span> {getText(lang, 'burnLabel')}
          </span>
          <input
            type="range"
            min="0"
            max="100"
            value={state.burnPct}
            onChange={(e) => {
              stopBurnAnimation();
              setState((prev) => ({ ...prev, burnPct: Number(e.target.value) }));
            }}
            aria-label={getText(lang, 'burnAria')}
            className="flex-1 min-w-[80px] h-1.5 cursor-pointer accent-terracotta"
          />
          <span className="font-mono text-[11px] font-bold text-terracotta w-8 text-right">
            {state.burnPct}%
          </span>
          <button
            type="button"
            onClick={handleToggleBurnAnimation}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-espresso hover:bg-terracotta text-porcelain text-[10px] font-semibold transition shrink-0"
          >
            <span>{isBurning ? '⏸' : state.burnPct >= 99 ? '↺' : '▶'}</span>
            <span>
              {isBurning
                ? getText(lang, 'burnPause')
                : state.burnPct >= 99
                  ? getText(lang, 'burnReset')
                  : getText(lang, 'burnPlay')}
            </span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-sand/70">
          <span className="text-[9px] font-bold uppercase tracking-wider text-taupe mr-0.5 hidden sm:inline">
            {getText(lang, 'tapZoneToPaint')}
          </span>
          {isStyleASingle ? (
            <>
              <button
                type="button"
                onClick={() => onPaintZone('crown')}
                title={getText(lang, 'tapGroupedTitle', { activeColorName: state.activeColorName })}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border border-terracotta/50 bg-terracotta-soft/40 hover:border-terracotta text-[10px] font-semibold text-espresso transition"
              >
                <span
                  className="w-2.5 h-2.5 rounded-full border border-espresso/20 shrink-0"
                  style={{ background: state.zones.crown }}
                />
                <span>{getText(lang, 'tapGroupedBtn')}</span>
              </button>
              <span
                title={getText(lang, 'lockedBaseTitle')}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-sand/80 bg-cream/70 text-[10px] font-medium text-taupe"
              >
                <Lock className="w-2.5 h-2.5 shrink-0" />
                <span
                  className="w-2.5 h-2.5 rounded-full border border-espresso/20 shrink-0"
                  style={{ background: effectiveBaseColor }}
                />
                <span>{getText(lang, 'lockedBaseText')}</span>
              </span>
              <span
                title={getText(lang, 'lockedWhiteTitle')}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-sand/80 bg-cream/70 text-[10px] font-medium text-taupe"
              >
                <Lock className="w-2.5 h-2.5 shrink-0" />
                <span>{getText(lang, 'lockedWhiteText')}</span>
              </span>
            </>
          ) : (
            ZONES.map((z) => {
              const label = getLocalizedZoneLabel(z.id, z.label);
              return (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => onPaintZone(z.id)}
                  title={getText(lang, 'tapZoneBtnTitle', {
                    zoneLabel: label,
                    activeColorName: state.activeColorName,
                  })}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-sand bg-white hover:border-terracotta hover:bg-terracotta-soft/30 text-[10px] font-semibold text-espresso transition"
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-espresso/20 shrink-0"
                    style={{ background: state.zones[z.id] }}
                  />
                  <span>{label}</span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
```[cite: 20]

### 6. `src/components/AddonsSection.jsx`
```jsx
import { ShoppingCart } from 'lucide-react';
import { BOW_SWATCHES, CURATED_FONTS, TEXT_SWATCHES } from '../constants/cakeOptions.js';
import { getText } from '../i18n/translations.js';
import MiniColorControl from './MiniColorControl.jsx';

export default function AddonsSection({
  state,
  setState,
  pricing,
  shapeTitle,
  activeFlavour,
  styleLabel,
  topLayerSummary,
  onAddToCart,
  lang = 'en',
}) {
  const updateAddon = (patch) =>
    setState((prev) => ({
      ...prev,
      addons: { ...prev.addons, ...patch },
    }));

  const flavourDisplayName = getText(lang, `flavourNames.${activeFlavour.id}`) || activeFlavour.name;

  return (
    <>
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-3 sm:px-6 lg:px-8 py-5 pb-28">
        <div className="bg-white rounded-2xl border border-sand p-4 sm:p-5 shadow-editorial space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg font-bold text-espresso">
              {getText(lang, 'step5Title')}
            </h2>
            <span className="text-[11px] font-medium text-taupe">
              {getText(lang, 'optionalUpgrades')}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            <label className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-sand bg-porcelain/60 hover:border-terracotta/60 cursor-pointer transition">
              <div className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={state.addons.flower}
                  onChange={(e) => updateAddon({ flower: e.target.checked })}
                  className="w-4 h-4 rounded accent-terracotta"
                />
                <span className="text-xs sm:text-sm font-semibold text-espresso">
                  {getText(lang, 'addonFlowerLabel')}
                </span>
              </div>
              <span className="font-mono text-xs font-bold text-terracotta">+HK$60</span>
            </label>

            <div className="p-2.5 rounded-xl border border-sand bg-porcelain/60 space-y-2">
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={state.addons.bow}
                    onChange={(e) => updateAddon({ bow: e.target.checked })}
                    className="w-4 h-4 rounded accent-terracotta"
                  />
                  <span className="text-xs sm:text-sm font-semibold text-espresso">
                    {getText(lang, 'addonBowLabel')}
                  </span>
                </div>
                <span className="font-mono text-xs font-bold text-terracotta">+HK$40</span>
              </label>
              {state.addons.bow && (
                <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-sand/60">
                  <span className="text-[11px] text-taupe font-medium">
                    {getText(lang, 'ribbonColorLabel')}
                  </span>
                  <MiniColorControl
                    swatches={BOW_SWATCHES}
                    value={state.addons.bowColor}
                    onChange={(bowColor) => updateAddon({ bowColor })}
                  />
                </div>
              )}
            </div>

            <div className="p-2.5 rounded-xl border border-sand bg-porcelain/60 space-y-2">
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={state.addons.plaque}
                    onChange={(e) => updateAddon({ plaque: e.target.checked })}
                    className="w-4 h-4 rounded accent-terracotta"
                  />
                  <span className="text-xs sm:text-sm font-semibold text-espresso">
                    {getText(lang, 'addonPlaqueLabel')}
                  </span>
                </div>
                <span className="font-mono text-xs font-bold text-terracotta">+HK$50</span>
              </label>
              {state.addons.plaque && (
                <div className="space-y-2 pt-1.5 border-t border-sand/60">
                  <input
                    type="text"
                    value={state.addons.plaqueText}
                    maxLength={26}
                    onChange={(e) => updateAddon({ plaqueText: e.target.value })}
                    placeholder={getText(lang, 'plaquePlaceholder')}
                    className="w-full px-3 py-1.5 rounded-lg border border-sand bg-white text-xs text-espresso focus:outline-none focus:border-terracotta"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 items-center">
                    <select
                      value={state.addons.plaqueFont}
                      onChange={(e) => updateAddon({ plaqueFont: e.target.value })}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-sand bg-white text-xs font-semibold text-espresso focus:outline-none focus:border-terracotta"
                    >
                      {CURATED_FONTS.map((f) => (
                        <option key={f.name} value={f.name}>
                          {f.label}
                        </option>
                      ))}
                    </select>
                    <div className="flex justify-end">
                      <MiniColorControl
                        swatches={TEXT_SWATCHES}
                        value={state.addons.plaqueColor}
                        onChange={(plaqueColor) => updateAddon({ plaqueColor })}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="p-2.5 rounded-xl border border-sand bg-porcelain/60 space-y-2">
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={state.addons.alphabet}
                    onChange={(e) => updateAddon({ alphabet: e.target.checked })}
                    className="w-4 h-4 rounded accent-terracotta"
                  />
                  <span className="text-xs sm:text-sm font-semibold text-espresso">
                    {getText(lang, 'addonAlphabetLabel')}
                  </span>
                </div>
                <span className="font-mono text-xs font-bold text-terracotta">
                  {state.addons.alphabet ? `+HK$${pricing.letterCount * 12}` : getText(lang, 'perLetterTag')}
                </span>
              </label>
              {state.addons.alphabet && (
                <div className="space-y-2 pt-1.5 border-t border-sand/60">
                  <input
                    type="text"
                    value={state.addons.alphabetText}
                    maxLength={24}
                    onChange={(e) => updateAddon({ alphabetText: e.target.value })}
                    placeholder={getText(lang, 'alphabetPlaceholder')}
                    className="w-full px-3 py-1.5 rounded-lg border border-sand bg-white text-xs text-espresso uppercase tracking-wider focus:outline-none focus:border-terracotta"
                  />
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <p className="text-[11px] text-taupe font-mono">
                      {getText(lang, 'alphabetFormula', {
                        count: pricing.letterCount,
                        cost: pricing.letterCount * 12,
                      })}
                    </p>
                    <MiniColorControl
                      swatches={TEXT_SWATCHES}
                      value={state.addons.alphabetColor}
                      onChange={(alphabetColor) => updateAddon({ alphabetColor })}
                    />
                  </div>
                </div>
              )}
            </div>

            <label className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-sand bg-porcelain/60 hover:border-terracotta/60 cursor-pointer transition">
              <div className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={state.addons.caramel}
                  onChange={(e) => updateAddon({ caramel: e.target.checked })}
                  className="w-4 h-4 rounded accent-terracotta"
                />
                <span className="text-xs sm:text-sm font-semibold text-espresso">
                  {getText(lang, 'addonCaramelLabel')}
                </span>
              </div>
              <span className="font-mono text-xs font-bold text-terracotta">+HK$20</span>
            </label>

            <label className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-sand bg-porcelain/60 hover:border-terracotta/60 cursor-pointer transition">
              <div className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={state.addons.ganache}
                  onChange={(e) => updateAddon({ ganache: e.target.checked })}
                  className="w-4 h-4 rounded accent-terracotta"
                />
                <span className="text-xs sm:text-sm font-semibold text-espresso">
                  {getText(lang, 'addonGanacheLabel')}
                </span>
              </div>
              <span className="font-mono text-xs font-bold text-terracotta">+HK$20</span>
            </label>
          </div>

          <div className="px-3 py-2 rounded-xl bg-cream/80 border border-sand text-xs text-taupe flex items-center gap-2">
            <span aria-hidden="true">🔥</span>
            <span>
              <strong className="text-espresso">{getText(lang, 'addonNotePrefix')}</strong>{' '}
              {getText(lang, 'addonNoteBody')}
            </span>
          </div>
        </div>
      </main>

      <footer className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-sand shadow-[0_-6px_24px_rgba(43,38,35,0.08)]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-taupe">
                {getText(lang, 'estimatedTotalFooter')}
              </p>
              <p className="font-mono text-xl sm:text-2xl font-bold text-espresso leading-none mt-0.5">
                HK${pricing.total.toLocaleString()}
              </p>
            </div>
            <div className="hidden md:block h-8 w-px bg-sand" />
            <div className="hidden md:block text-xs text-taupe leading-snug truncate">
              <p className="font-semibold text-espresso truncate">
                {getText(lang, 'footerSummaryLine', {
                  shapeTitle,
                  size: state.size,
                  serves: pricing.sizeObj.serves,
                  flavourName: flavourDisplayName,
                  styleLabel,
                })}
              </p>
              <p className="truncate">{getText(lang, 'footerTopLine', { topLayerSummary })}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={onAddToCart}
              className="inline-flex items-center gap-1.5 px-4 sm:px-5 py-2.5 rounded-xl bg-espresso hover:bg-espresso/90 text-white text-xs sm:text-sm font-semibold shadow-sm transition"
            >
              <ShoppingCart className="w-4 h-4 shrink-0" />
              <span>{getText(lang, 'addToCartBtn')}</span>
            </button>
          </div>
        </div>
      </footer>
    </>
  );
}
```[cite: 21]

### 7. `src/components/SwatchSidebar.jsx`
```jsx
import { BUTTERCREAM_PALETTE } from '../constants/cakeOptions.js';
import { getText } from '../i18n/translations.js';

export default function SwatchSidebar({ activeColor, onSelectSwatch, lang = 'en' }) {
  return (
    <div className="order-3 bg-white rounded-2xl border border-sand shadow-sm flex flex-col overflow-hidden min-w-0 xl:max-h-[580px]">
      <div className="px-2.5 py-1.5 bg-cream/60 border-b border-sand flex items-center justify-between gap-1 shrink-0">
        <span className="text-[10px] font-bold uppercase tracking-wider text-taupe truncate">
          {getText(lang, 'swatchesTitle')}
        </span>
        <label
          title={getText(lang, 'customColorTitle')}
          className="inline-flex items-center gap-1 cursor-pointer shrink-0"
        >
          <input
            type="color"
            value={activeColor}
            onChange={(e) => onSelectSwatch(e.target.value)}
            className="w-5 h-5 rounded border border-sand cursor-pointer p-0 bg-transparent"
          />
        </label>
      </div>

      <div className="p-2 overflow-y-auto flex-1">
        <div className="grid grid-cols-5 sm:grid-cols-10 xl:grid-cols-2 gap-1.5">
          {BUTTERCREAM_PALETTE.map((p) => {
            const active = p.hex.toLowerCase() === activeColor.toLowerCase();
            return (
              <button
                key={p.hex}
                type="button"
                title={getText(lang, 'swatchBtnTitle', { name: p.name, hex: p.hex })}
                onClick={() => onSelectSwatch(p.hex, p.name)}
                className={`group flex flex-col items-center gap-0.5 p-1 rounded-lg border transition ${
                  active
                    ? 'border-terracotta bg-terracotta-soft/60 ring-1 ring-terracotta'
                    : 'border-transparent hover:border-sand'
                }`}
              >
                <span
                  className="w-6 h-6 sm:w-7 sm:h-7 rounded-full border border-espresso/15 shadow-sm transition group-hover:scale-105 shrink-0"
                  style={{ background: p.hex }}
                />
                <span className="text-[8px] font-medium text-taupe truncate w-full text-center leading-tight">
                  {p.name.split(' ')[0]}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
```[cite: 16]

### 8. `src/utils/colorAndFormat.js` (`calculateCakePricing` update)
```javascript
export function calculateCakePricing(state, extraColorCount, extraColorCost, tintedColors, lang = 'en') {
  const sizeObj = SIZES[state.shape].find((s) => s.id === state.size) || SIZES[state.shape][0];
  let total = sizeObj.price;
  const shapeTitle =
    state.shape === 'heart' ? getText(lang, 'shapeHeartTitle') : getText(lang, 'shapeRoundTitle');
  const items = [
    {
      label: getText(lang, 'baseCakeItem', {
        shapeTitle,
        sizeLabel: sizeObj.label,
        serves: sizeObj.serves,
      }),
      amount: sizeObj.price,
    },
  ];
  const addonLabels = [];

  if (extraColorCount > 0) {
    total += extraColorCost;
    items.push({
      label: getText(lang, 'extraColorItem', {
        count: extraColorCount,
        price: STYLE_A_EXTRA_COLOR_PRICE,
      }),
      amount: extraColorCost,
    });
    addonLabels.push(
      getText(lang, 'extraColorAddonLabel', {
        totalColors: tintedColors.length,
        count: extraColorCount,
        price: STYLE_A_EXTRA_COLOR_PRICE,
        cost: extraColorCost,
      })
    );
  }

  if (state.addons.flower) {
    total += 60;
    items.push({ label: getText(lang, 'flowerAddon'), amount: 60 });
    addonLabels.push(getText(lang, 'flowerAddonWithPrice'));
  }
  if (state.addons.bow) {
    total += 40;
    const bowColorLabel = formatColorLabel(state.addons.bowColor);
    items.push({ label: getText(lang, 'bowAddon', { colorLabel: bowColorLabel }), amount: 40 });
    addonLabels.push(getText(lang, 'bowAddonWithPrice', { colorLabel: bowColorLabel }));
  }
  if (state.addons.plaque) {
    total += 50;
    const plaqueColorLabel = formatColorLabel(state.addons.plaqueColor);
    items.push({ label: getText(lang, 'plaqueAddon', { text: state.addons.plaqueText }), amount: 50 });
    addonLabels.push(
      getText(lang, 'plaqueAddonWithPrice', {
        text: state.addons.plaqueText,
        font: state.addons.plaqueFont,
        colorLabel: plaqueColorLabel,
      })
    );
  }

  let letterCount = 0;
  if (state.addons.alphabet) {
    letterCount = (state.addons.alphabetText || '').replace(/\s+/g, '').length;
    const cost = letterCount * 12;
    total += cost;
    const alphaColorLabel = formatColorLabel(state.addons.alphabetColor);
    items.push({ label: getText(lang, 'alphabetAddon', { count: letterCount, cost }), amount: cost });
    addonLabels.push(
      getText(lang, 'alphabetAddonWithPrice', {
        text: state.addons.alphabetText || '',
        count: letterCount,
        colorLabel: alphaColorLabel,
        cost,
      })
    );
  }

  if (state.addons.caramel) {
    total += 20;
    items.push({ label: getText(lang, 'caramelAddon'), amount: 20 });
    addonLabels.push(getText(lang, 'caramelAddonWithPrice'));
  }
  if (state.addons.ganache) {
    total += 20;
    items.push({ label: getText(lang, 'ganacheAddon'), amount: 20 });
    addonLabels.push(getText(lang, 'ganacheAddonWithPrice'));
  }
```[cite: 14]
