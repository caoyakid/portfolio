export interface CountryCatalogItem {
  code: string        // ISO 3166-1 alpha-2
  numeric: string     // ISO 3166-1 numeric (for world-atlas TopoJSON matching)
  name: string        // Traditional Chinese name
  nameEn: string      // English name
  flag: string        // Emoji flag
  lat: number         // Representative latitude for 3D pin
  lng: number         // Representative longitude for 3D pin
  color: string       // Soft pastel map accent color
}

export const PASTEL_PALETTE = [
  '#E8A598', // warm terracotta blush
  '#9EC5AB', // sage mint
  '#9AB7D3', // soft sky blue
  '#E9C484', // honey apricot
  '#C3AED6', // muted lavender
  '#DF9A8F', // dusty coral
  '#8CC0B8', // seafoam teal
  '#D8B58A', // warm sand
]

export const COUNTRY_CATALOG: CountryCatalogItem[] = [
  { code: 'TW', numeric: '158', name: '台灣', nameEn: 'Taiwan', flag: '🇹🇼', lat: 23.6978, lng: 120.9605, color: '#E8A598' },
  { code: 'JP', numeric: '392', name: '日本', nameEn: 'Japan', flag: '🇯🇵', lat: 36.2048, lng: 138.2529, color: '#E8A598' },
  { code: 'KR', numeric: '410', name: '韓國', nameEn: 'South Korea', flag: '🇰🇷', lat: 35.9078, lng: 127.7669, color: '#9AB7D3' },
  { code: 'HK', numeric: '344', name: '香港', nameEn: 'Hong Kong', flag: '🇭🇰', lat: 22.3193, lng: 114.1694, color: '#E9C484' },
  { code: 'MO', numeric: '446', name: '澳門', nameEn: 'Macau', flag: '🇲🇴', lat: 22.1987, lng: 113.5439, color: '#DF9A8F' },
  { code: 'CN', numeric: '156', name: '中國', nameEn: 'China', flag: '🇨🇳', lat: 35.8617, lng: 104.1954, color: '#D8B58A' },
  { code: 'TH', numeric: '764', name: '泰國', nameEn: 'Thailand', flag: '🇹🇭', lat: 15.8700, lng: 100.9925, color: '#9EC5AB' },
  { code: 'VN', numeric: '704', name: '越南', nameEn: 'Vietnam', flag: '🇻🇳', lat: 14.0583, lng: 108.2772, color: '#8CC0B8' },
  { code: 'SG', numeric: '702', name: '新加坡', nameEn: 'Singapore', flag: '🇸🇬', lat: 1.3521, lng: 103.8198, color: '#E8A598' },
  { code: 'MY', numeric: '458', name: '馬來西亞', nameEn: 'Malaysia', flag: '🇲🇾', lat: 4.2105, lng: 101.9758, color: '#E9C484' },
  { code: 'ID', numeric: '360', name: '印尼', nameEn: 'Indonesia', flag: '🇮🇩', lat: -0.7893, lng: 113.9213, color: '#9EC5AB' },
  { code: 'PH', numeric: '608', name: '菲律賓', nameEn: 'Philippines', flag: '🇵🇭', lat: 12.8797, lng: 121.7740, color: '#9AB7D3' },
  { code: 'IN', numeric: '356', name: '印度', nameEn: 'India', flag: '🇮🇳', lat: 20.5937, lng: 78.9629, color: '#E9C484' },
  { code: 'AU', numeric: '036', name: '澳洲', nameEn: 'Australia', flag: '🇦🇺', lat: -25.2744, lng: 133.7751, color: '#E9C484' },
  { code: 'NZ', numeric: '554', name: '紐西蘭', nameEn: 'New Zealand', flag: '🇳🇿', lat: -40.9006, lng: 174.8860, color: '#9EC5AB' },
  { code: 'US', numeric: '840', name: '美國', nameEn: 'United States', flag: '🇺🇸', lat: 37.0902, lng: -95.7129, color: '#9AB7D3' },
  { code: 'CA', numeric: '124', name: '加拿大', nameEn: 'Canada', flag: '🇨🇦', lat: 56.1304, lng: -106.3468, color: '#DF9A8F' },
  { code: 'MX', numeric: '484', name: '墨西哥', nameEn: 'Mexico', flag: '🇲🇽', lat: 23.6345, lng: -102.5528, color: '#9EC5AB' },
  { code: 'BR', numeric: '076', name: '巴西', nameEn: 'Brazil', flag: '🇧🇷', lat: -14.2350, lng: -51.9253, color: '#9EC5AB' },
  { code: 'PE', numeric: '604', name: '秘魯', nameEn: 'Peru', flag: '🇵🇪', lat: -9.1900, lng: -75.0152, color: '#D8B58A' },
  { code: 'AR', numeric: '032', name: '阿根廷', nameEn: 'Argentina', flag: '🇦🇷', lat: -38.4161, lng: -63.6167, color: '#9AB7D3' },
  { code: 'FR', numeric: '250', name: '法國', nameEn: 'France', flag: '🇫🇷', lat: 46.2276, lng: 2.2137, color: '#C3AED6' },
  { code: 'GB', numeric: '826', name: '英國', nameEn: 'United Kingdom', flag: '🇬🇧', lat: 55.3781, lng: -3.4360, color: '#9AB7D3' },
  { code: 'DE', numeric: '276', name: '德國', nameEn: 'Germany', flag: '🇩🇪', lat: 51.1657, lng: 10.4515, color: '#D8B58A' },
  { code: 'IT', numeric: '380', name: '義大利', nameEn: 'Italy', flag: '🇮🇹', lat: 41.8719, lng: 12.5674, color: '#9EC5AB' },
  { code: 'ES', numeric: '724', name: '西班牙', nameEn: 'Spain', flag: '🇪🇸', lat: 40.4637, lng: -3.7492, color: '#E8A598' },
  { code: 'PT', numeric: '620', name: '葡萄牙', nameEn: 'Portugal', flag: '🇵🇹', lat: 39.3999, lng: -8.2245, color: '#8CC0B8' },
  { code: 'CH', numeric: '756', name: '瑞士', nameEn: 'Switzerland', flag: '🇨🇭', lat: 46.8182, lng: 8.2275, color: '#DF9A8F' },
  { code: 'NL', numeric: '528', name: '荷蘭', nameEn: 'Netherlands', flag: '🇳🇱', lat: 52.1326, lng: 5.2913, color: '#E9C484' },
  { code: 'BE', numeric: '056', name: '比利時', nameEn: 'Belgium', flag: '🇧🇪', lat: 50.5039, lng: 4.4699, color: '#D8B58A' },
  { code: 'AT', numeric: '040', name: '奧地利', nameEn: 'Austria', flag: '🇦🇹', lat: 47.5162, lng: 14.5501, color: '#E8A598' },
  { code: 'CZ', numeric: '203', name: '捷克', nameEn: 'Czech Republic', flag: '🇨🇿', lat: 49.8175, lng: 15.4730, color: '#E9C484' },
  { code: 'HU', numeric: '348', name: '匈牙利', nameEn: 'Hungary', flag: '🇭🇺', lat: 47.1625, lng: 19.5033, color: '#9EC5AB' },
  { code: 'PL', numeric: '616', name: '波蘭', nameEn: 'Poland', flag: '🇵🇱', lat: 51.9194, lng: 19.1451, color: '#DF9A8F' },
  { code: 'GR', numeric: '300', name: '希臘', nameEn: 'Greece', flag: '🇬🇷', lat: 39.0742, lng: 21.8243, color: '#9AB7D3' },
  { code: 'HR', numeric: '191', name: '克羅埃西亞', nameEn: 'Croatia', flag: '🇭🇷', lat: 45.1000, lng: 15.2000, color: '#8CC0B8' },
  { code: 'FI', numeric: '246', name: '芬蘭', nameEn: 'Finland', flag: '🇫🇮', lat: 61.9241, lng: 25.7482, color: '#9AB7D3' },
  { code: 'SE', numeric: '752', name: '瑞典', nameEn: 'Sweden', flag: '🇸🇪', lat: 60.1282, lng: 18.6435, color: '#E9C484' },
  { code: 'NO', numeric: '578', name: '挪威', nameEn: 'Norway', flag: '🇳🇴', lat: 60.4720, lng: 8.4689, color: '#8CC0B8' },
  { code: 'DK', numeric: '208', name: '丹麥', nameEn: 'Denmark', flag: '🇩🇰', lat: 56.2639, lng: 9.5018, color: '#DF9A8F' },
  { code: 'IS', numeric: '352', name: '冰島', nameEn: 'Iceland', flag: '🇮🇸', lat: 64.9631, lng: -19.0208, color: '#9AB7D3' },
  { code: 'IE', numeric: '372', name: '愛爾蘭', nameEn: 'Ireland', flag: '🇮🇪', lat: 53.1424, lng: -7.6921, color: '#9EC5AB' },
  { code: 'TR', numeric: '792', name: '土耳其', nameEn: 'Turkey', flag: '🇹🇷', lat: 38.9637, lng: 35.2433, color: '#E8A598' },
  { code: 'AE', numeric: '784', name: '阿聯酋', nameEn: 'UAE', flag: '🇦🇪', lat: 23.4241, lng: 53.8478, color: '#D8B58A' },
  { code: 'EG', numeric: '818', name: '埃及', nameEn: 'Egypt', flag: '🇪🇬', lat: 26.8206, lng: 30.8025, color: '#E9C484' },
  { code: 'MA', numeric: '504', name: '摩洛哥', nameEn: 'Morocco', flag: '🇲🇦', lat: 31.7917, lng: -7.0926, color: '#DF9A8F' },
  { code: 'ZA', numeric: '710', name: '南非', nameEn: 'South Africa', flag: '🇿🇦', lat: -30.5595, lng: 22.9375, color: '#9EC5AB' },
  { code: 'KE', numeric: '404', name: '肯亞', nameEn: 'Kenya', flag: '🇰🇪', lat: -0.0236, lng: 37.9062, color: '#D8B58A' },
]

export const COUNTRY_BY_CODE: Record<string, CountryCatalogItem> = Object.fromEntries(
  COUNTRY_CATALOG.map((c) => [c.code, c])
)

export const COUNTRY_BY_NUMERIC: Record<string, CountryCatalogItem> = Object.fromEntries(
  COUNTRY_CATALOG.map((c) => [c.numeric, c])
)

export function getCountryFlag(code: string): string {
  const item = COUNTRY_BY_CODE[code.toUpperCase()]
  if (item) return item.flag
  const upper = code.toUpperCase()
  if (upper.length === 2) {
    return String.fromCodePoint(...[...upper].map((c) => 127397 + c.charCodeAt(0)))
  }
  return '🌍'
}
