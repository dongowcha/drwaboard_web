export const RIBBON_BOW_SWATCHES = [
  // Top rack (left to right)
  { hex: '#6D1B2A', name: 'Burgundy', zhName: '酒紅色' },
  { hex: '#F4DDE3', name: 'Pearl Blush', zhName: '珍珠淡粉' },
  { hex: '#F39EB0', name: 'Baby Pink', zhName: '嬰兒粉紅' },
  { hex: '#EB7A8A', name: 'Coral Pink', zhName: '珊瑚粉紅' },
  { hex: '#B8747E', name: 'Dusty Rose', zhName: '乾燥玫瑰' },
  { hex: '#9E726D', name: 'Rose Taupe', zhName: '玫瑰可可' },
  { hex: '#7B586E', name: 'Dusty Plum', zhName: '煙燻梅紫' },
  { hex: '#7673B8', name: 'Periwinkle', zhName: '鳶尾藍紫' },
  { hex: '#9D84BA', name: 'Soft Lilac', zhName: '柔霧紫丁香' },
  { hex: '#7B92B8', name: 'Slate Blue', zhName: '霧霾藍' },
  { hex: '#8EB3CC', name: 'Powder Blue', zhName: '粉霧天藍' },
  { hex: '#1B3A63', name: 'Navy Blue', zhName: '深海軍藍' },
  { hex: '#122336', name: 'Midnight Navy', zhName: '午夜藏青' },
  // Bottom rack (left to right)
  { hex: '#B9CDBB', name: 'Mint Sage', zhName: '薄荷鼠尾草綠' },
  { hex: '#E8E388', name: 'Butter Yellow', zhName: '奶油淡黃' },
  { hex: '#A5B96F', name: 'Matcha Green', zhName: '抹茶嫩綠' },
  { hex: '#F7F5EE', name: 'Ivory White', zhName: '象牙白' },
  { hex: '#C8C9CB', name: 'Silver Grey', zhName: '銀灰色' },
  { hex: '#EFE4C8', name: 'Champagne Cream', zhName: '香檳米白' },
  { hex: '#F0D3BE', name: 'Soft Peach', zhName: '蜜桃裸粉' },
  { hex: '#E0A756', name: 'Honey Gold', zhName: '蜂蜜暖金' },
  { hex: '#8D7D55', name: 'Antique Bronze', zhName: '古銅橄欖金' },
];

export const BOW_SWATCHES = RIBBON_BOW_SWATCHES.map((s) => s.hex);

export const FLOWER_SINGLE_PRICE = 60;
export const FLOWER_DOUBLE_PRICE = 90;

export const FLOWER_SWATCHES = [
  { hex: '#FFFFFF', name: 'White', zhName: '白色' },
  { hex: '#F7C8D6', name: 'Baby Pink', zhName: '淺粉紅' },
  { hex: '#FCE9A8', name: 'Pastel Yellow', zhName: '粉黃色' },
  { hex: '#BFDDF0', name: 'Antarctic Sea', zhName: '南極冰藍' },
  { hex: '#D8C2E8', name: 'Lilac', zhName: '丁香紫' },
];
export const SIZES = {
  round: [
    { id: '4"', label: '4"', serves: 'serves 1–3', price: 518, scale: 0.78 },
    { id: '5"', label: '5"', serves: 'serves 4–8', price: 628, scale: 0.86 },
    { id: '6"', label: '6"', serves: 'serves 8–12', price: 738, scale: 0.94 },
    { id: '8"', label: '8"', serves: 'serves 12–20', price: 1228, scale: 1.03 },
  ],
  heart: [
    { id: '6"', label: '6"', serves: 'serves 6–10', price: 698, scale: 0.92 },
    { id: '8"', label: '8"', serves: 'serves 10–14', price: 938, scale: 1.02 },
  ],
};

export const FLAVOURS = [
  { id: 'creamy-vanilla', name: 'Creamy Vanilla', desc: 'Vanilla bean chiffon cake filled with Madagascar vanilla buttercream' },
  { id: 'devil-chocolate', name: 'Devil Chocolate', desc: 'Moist chocolate chiffon cake with dark chocolate ganache and 70% chocolate buttercream' },
  { id: 'salted-caramel', name: 'House Made Salted Caramel', desc: 'Chiffon cake filled with Twenty-nine signature salted-caramel sauce and buttercream' },
  { id: 'baileys', name: 'Baileys', desc: 'Chiffon cake filled with coffee Baileys buttercream' },
  { id: 'red-velvet', name: 'Red Velvet', desc: 'Red velvet cake with cream cheese frosting' },
  { id: 'refreshing-lemon', name: 'Refreshing Lemon', desc: 'Fresh lemon chiffon cake filled with lemon cheese buttercream' },
  { id: 'cookie-cream', name: 'Cookie and Cream', desc: 'Vanilla chiffon cake filled with Oreo crumbs with vanilla buttercream' },
  { id: 'earl-grey', name: 'Classic Earl Grey', desc: 'Fluffy Earl Grey chiffon cake filled with rich Earl Grey buttercream' },
  { id: 'truffle-raspberry', name: 'Truffle Raspberry', desc: 'Moist chocolate chiffon cake with dark chocolate ganache and raspberry buttercream' },
  { id: 'uji-matcha', name: 'Premium Uji Matcha', desc: 'Rich Uji Maruku-Koyamaen matcha chiffon cake filled with premium matcha buttercream', surcharge: 70 },
];

// Step 5 required extras — at least one must be selected before checkout.
export const EXTRA_OPTIONS = [
  { id: 'matches', price: 0 },
  { id: 'cooler', price: 30 },
  { id: 'knife', price: 5 },
  { id: 'none', price: 0 },
];
export const EXTRA_OPTION_IDS = new Set(EXTRA_OPTIONS.map((o) => o.id));

export const BORDER_STYLES = [
  { id: 'shell', name: 'Shell', nozzle: '#21 Open Star' },
  { id: 'rope', name: 'Rope', nozzle: '#17 Open Star' },
  { id: 'drop', name: 'Drop', nozzle: '#10 Round' },
  { id: 'swag', name: 'Swag', nozzle: '#32 Closed Star' },
  { id: 'ruffle', name: 'Ruffle', nozzle: '#125 Petal' },
  { id: 'closed28', name: 'Star #28', nozzle: '#28 Closed Star' },
  { id: 'closedE08', name: 'Star E08', nozzle: 'E08 Closed Star' },
  { id: 'tiny3', name: 'String #3', nozzle: '#3 Tiny Nozzle' },
];

export const STYLE_A_FIXED_NOZZLES = {
  crownStyle: 'shell',
  middleStyle: 'shell',
  rimStyle: 'shell',
  bottomBorderStyle: 'shell',
};

export const STYLE_B_DEFAULT_NOZZLES = {
   crownStyle: 'shell',
  middleStyle: 'shell',
  rimStyle: 'shell',
  bottomBorderStyle: 'shell',
};

export const STYLE_A_EXTRA_COLOR_PRICE = 20;

export const BORDER_LAYER_TABS = [
  { key: 'crownStyle', zoneId: 'crown', label: 'Crown Piping', sub: 'Top layer' },
  { key: 'middleStyle', zoneId: 'middle', label: 'Middle Piping', sub: 'Mid stack' },
  { key: 'rimStyle', zoneId: 'rim', label: 'Rim Piping', sub: 'Lower stack' },
  { key: 'bottomBorderStyle', zoneId: 'bottom', label: 'Bottom Border', sub: 'Cake base' },
];

export const CURATED_FONTS = [
  { name: 'Great Vibes', label: 'Great Vibes (Calligraphy)' },
  { name: 'Dancing Script', label: 'Dancing Script (Romantic)' },
  { name: 'Playfair Display', label: 'Playfair Display (Editorial)' },
  { name: 'Pacifico', label: 'Pacifico (Retro Brush)' },
  { name: 'Sacramento', label: 'Sacramento (Monoline)' },
  { name: 'Caveat', label: 'Caveat (Handwritten)' },
  { name: 'Fredoka', label: 'Fredoka (Playful Rounded)' },
  { name: 'Quicksand', label: 'Quicksand (Clean Modern)' },
];

export const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const WHITE_HEX = '#FFFDF7';
export const FIXED_BOARD_COLOR = '#EFE7DC';

export const BUTTERCREAM_PALETTE = [
  { name: 'Pure Ivory', hex: '#FFFDF7' },
  { name: 'Vanilla Cream', hex: '#F7ECD5' },
  { name: 'Champagne', hex: '#E7D0B5' },
  { hex: '#6E655F', name: 'Warm Charcoal' },
  
  { name: 'Smooth Peach', hex: '#FFCEC7' },
  { name: 'Dusty Rose', hex: '#D98FA0' },
  { name: 'Baby Pink', hex: '#F7C8D6' },
  { name: 'Blush Peach', hex: '#F9C6B0' },
  
  { name: 'Pastel Yellow', hex: '#F6F0BC' },
  { name: 'Butter Yellow', hex: '#F9E596' },
  { name: 'Lemon Cream', hex: '#F6D55C' },
  { hex: '#B8863B', name: 'Antique Ochre' },
  
  { name: 'Mint Frost', hex: '#BFE7D8' },
  { name: 'Pistachio', hex: '#C8DFB4' },
  { name: 'Sage Mist', hex: '#9BB899' },
  { hex: '#2E4A3E', name: 'Pine Forest' },
   
  { name: 'Antarctic Sea Ice', hex: '#D9FFFC' },
  { name: 'Baby Blue', hex: '#B5DCFA' },
  { name: 'Periwinkle', hex: '#8EB6E6' },
  { hex: '#2A476E', name: 'Midnight Cobalt' },
  
  { name: 'Lilac Dream', hex: '#D8C4EC' },
  { name: 'Lavender', hex: '#B39CD0' },
  { hex: '#5D3F7A', name: 'Royal Aubergine' },
  { name: 'Espresso', hex: '#3B3430' },
  
      
  { name: 'Berry Rose', hex: '#C94C5A' },
  { name: 'Burgundy', hex: '#82314A' },
  { hex: '#9C3D28', name: 'Burnt Sienna' },
  { hex: '#4F2E21', name: 'Dark Roast Cacao' },

  
 
 


];

export const TEXT_SWATCHES = ['#3B312C', '#C86D51', '#C94C5A', '#D67D94', '#5A7CA8', '#5E7C64', '#8A63A8', '#B8893A'];
export const HEART_SWATCHES = ['#E05A73', '#C94C5A', '#E88DA1', '#C86D51', '#7FA8D9', '#A87CC9'];


export const ZONES = [
  { id: 'base', label: 'Cake Base' },
  { id: 'crown', label: 'Crown Piping' },
  { id: 'middle', label: 'Middle Piping' },
  { id: 'rim', label: 'Rim Piping' },
  { id: 'bottom', label: 'Bottom Border' },
  { id: 'swags', label: 'Side Swags' },
  { id: 'swagsLower', label: 'Lower Swags' },
];

export const ALLOWED_ZONE_IDS = new Set(ZONES.map((z) => z.id));
export const STYLE_A_SINGLE_GROUPED_IDS = new Set(['crown', 'rim', 'bottom']);
export const STYLE_A_SINGLE_LOCKED_WHITE_IDS = new Set(['middle', 'swags']);
export const VIEWER_ZOOM_LEVELS = [1, 1.5, 2, 2.5, 3];

export const FONT_LINK_HREF =
  'https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&family=Dancing+Script:wght@600;700&family=Fredoka:wght@500;600&family=Great+Vibes&family=Pacifico&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500&family=Quicksand:wght@500;600;700&family=Sacramento&display=swap';

export const EXTRA_COLOR_NAMES = {
  '#5a463f': 'Warm Cocoa',
  '#2b2623': 'Espresso Ink',
  '#3b312c': 'Dark Espresso',
  '#c86d51': 'Terracotta',
  '#d67d94': 'Dusty Blush',
  '#5a7ca8': 'Slate Blue',
  '#5e7c64': 'Sage Green',
  '#8a63a8': 'Plum Lilac',
  '#b8893a': 'Antique Gold',
  '#e05a73': 'Rose Red',
  '#e88da1': 'Blush Rose',
  '#7fa8d9': 'Sky Blue',
  '#a87cc9': 'Orchid Lilac',
};

export const GOOGLE_FONT_SPECS = {
  'Great Vibes': 'Great+Vibes',
  'Dancing Script': 'Dancing+Script:wght@600;700',
  'Playfair Display': 'Playfair+Display:ital,wght@0,500;0,600;0,700;1,500',
  Pacifico: 'Pacifico',
  Sacramento: 'Sacramento',
  Caveat: 'Caveat:wght@600;700',
  Fredoka: 'Fredoka:wght@500;600',
  Quicksand: 'Quicksand:wght@500;600;700',
};