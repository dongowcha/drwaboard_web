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
  { id: 'earl-grey', name: 'Earl Grey', desc: 'Earl Grey Chiffon Cake with Earl Grey Buttercream' },
  { id: 'truffle-raspberry', name: 'Truffle Raspberry', desc: 'Chocolate Chiffon Cake with Raspberry Buttercream' },
  { id: 'cookie-cream', name: 'Cookie and cream', desc: 'Vanilla Chiffon Cake with Vanilla Oreo Crumbs Buttercream' },
];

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
  crownStyle: 'closed28',
  middleStyle: 'closedE08',
  rimStyle: 'closed28',
  bottomBorderStyle: 'closedE08',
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
  { name: 'Baby Pink', hex: '#F7C8D6' },
  { name: 'Dusty Rose', hex: '#D98FA0' },
  { name: 'Blush Peach', hex: '#F9C6B0' },
  { name: 'Butter Yellow', hex: '#F9E596' },
  { name: 'Lemon Cream', hex: '#F6D55C' },
  { name: 'Pistachio', hex: '#C8DFB4' },
  { name: 'Sage Mist', hex: '#9BB899' },
  { name: 'Mint Frost', hex: '#BFE7D8' },
  { name: 'Baby Blue', hex
