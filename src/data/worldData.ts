import { AgentType, TalentTier } from '../types/game';

export interface ClubSeed {
  name: string;
  shortName: string;
  primaryColor: string;
  secondaryColor: string;
  rep: number;
  style: 'Attacking' | 'Possession' | 'Counter' | 'Pressing' | 'Balanced';
  youth: number;
}

export interface LeagueSeed {
  id: string;
  name: string;
  country: string;
  tier: number;
  prestige: number;
  clubs: ClubSeed[];
}

// 7 major leagues × 16 clubs each = 112 clubs.
// Double round-robin = (16 - 1) * 2 = EXACTLY 30 league matches per season!
export const LEAGUE_SEEDS: LeagueSeed[] = [
  {
    id: 'eng',
    name: 'Premier Division',
    country: 'England',
    tier: 1,
    prestige: 96,
    clubs: [
      { name: 'Manchester Sky', shortName: 'MNS', primaryColor: '#38bdf8', secondaryColor: '#ffffff', rep: 95, style: 'Possession', youth: 78 },
      { name: 'North London Red', shortName: 'NLR', primaryColor: '#dc2626', secondaryColor: '#ffffff', rep: 92, style: 'Possession', youth: 84 },
      { name: 'Mersey Red FC', shortName: 'MRF', primaryColor: '#b91c1c', secondaryColor: '#f8fafc', rep: 93, style: 'Pressing', youth: 80 },
      { name: 'West London Blue', shortName: 'WLB', primaryColor: '#1d4ed8', secondaryColor: '#f1f5f9', rep: 89, style: 'Attacking', youth: 82 },
      { name: 'Manchester United Athletic', shortName: 'MUA', primaryColor: '#ef4444', secondaryColor: '#111827', rep: 88, style: 'Counter', youth: 79 },
      { name: 'Tottenham Lilywhite', shortName: 'TLW', primaryColor: '#e2e8f0', secondaryColor: '#0f172a', rep: 86, style: 'Attacking', youth: 76 },
      { name: 'Tyne Magpies', shortName: 'TYN', primaryColor: '#111827', secondaryColor: '#ffffff', rep: 85, style: 'Pressing', youth: 74 },
      { name: 'Aston Villa Lions', shortName: 'AVL', primaryColor: '#7c2d12', secondaryColor: '#38bdf8', rep: 84, style: 'Pressing', youth: 75 },
      { name: 'Brighton Seagulls', shortName: 'BRS', primaryColor: '#0284c7', secondaryColor: '#ffffff', rep: 78, style: 'Possession', youth: 92 },
      { name: 'East London Irons', shortName: 'ELI', primaryColor: '#7f1d1d', secondaryColor: '#67e8f9', rep: 77, style: 'Counter', youth: 73 },
      { name: 'Mersey Blue FC', shortName: 'MBF', primaryColor: '#1e40af', secondaryColor: '#ffffff', rep: 74, style: 'Balanced', youth: 72 },
      { name: 'Midlands Wolves', shortName: 'MWL', primaryColor: '#f59e0b', secondaryColor: '#111827', rep: 73, style: 'Counter', youth: 75 },
      { name: 'South Coast Eagles', shortName: 'SCE', primaryColor: '#1d4ed8', secondaryColor: '#dc2626', rep: 72, style: 'Counter', youth: 76 },
      { name: 'Brentford Bees', shortName: 'BRB', primaryColor: '#ef4444', secondaryColor: '#f1f5f9', rep: 71, style: 'Pressing', youth: 78 },
      { name: 'Thames Cottagers', shortName: 'THC', primaryColor: '#f8fafc', secondaryColor: '#111827', rep: 70, style: 'Balanced', youth: 70 },
      { name: 'Nottingham Foresters', shortName: 'NTF', primaryColor: '#dc2626', secondaryColor: '#f8fafc', rep: 69, style: 'Counter', youth: 74 },
    ],
  },
  {
    id: 'esp',
    name: 'Liga Suprema',
    country: 'Spain',
    tier: 1,
    prestige: 95,
    clubs: [
      { name: 'Royal Madrid', shortName: 'RMD', primaryColor: '#f8fafc', secondaryColor: '#f5b942', rep: 97, style: 'Attacking', youth: 84 },
      { name: 'Catalonia FC', shortName: 'CAT', primaryColor: '#1d4ed8', secondaryColor: '#b91c1c', rep: 95, style: 'Possession', youth: 96 },
      { name: 'Atletico Capital', shortName: 'ATC', primaryColor: '#dc2626', secondaryColor: '#ffffff', rep: 90, style: 'Counter', youth: 76 },
      { name: 'Basque Athletic', shortName: 'BSQ', primaryColor: '#dc2626', secondaryColor: '#f8fafc', rep: 82, style: 'Pressing', youth: 90 },
      { name: 'San Sebastian Blue', shortName: 'SSB', primaryColor: '#0284c7', secondaryColor: '#ffffff', rep: 81, style: 'Possession', youth: 88 },
      { name: 'Sevilla Nervion', shortName: 'SVN', primaryColor: '#f8fafc', secondaryColor: '#dc2626', rep: 80, style: 'Balanced', youth: 74 },
      { name: 'Green Betis', shortName: 'GBT', primaryColor: '#16a34a', secondaryColor: '#ffffff', rep: 79, style: 'Possession', youth: 78 },
      { name: 'Yellow Submarine FC', shortName: 'YSM', primaryColor: '#facc15', secondaryColor: '#1e3a8a', rep: 81, style: 'Attacking', youth: 86 },
      { name: 'Valencia Bats', shortName: 'VLB', primaryColor: '#f8fafc', secondaryColor: '#111827', rep: 77, style: 'Counter', youth: 85 },
      { name: 'Catalan Girona', shortName: 'CGR', primaryColor: '#ef4444', secondaryColor: '#ffffff', rep: 76, style: 'Attacking', youth: 79 },
      { name: 'Galicia Celta', shortName: 'GLC', primaryColor: '#38bdf8', secondaryColor: '#ffffff', rep: 72, style: 'Balanced', youth: 82 },
      { name: 'Pamplona Reds', shortName: 'PMR', primaryColor: '#b91c1c', secondaryColor: '#1e3a8a', rep: 71, style: 'Pressing', youth: 73 },
      { name: 'Madrid Rayo', shortName: 'MRY', primaryColor: '#f8fafc', secondaryColor: '#ef4444', rep: 69, style: 'Pressing', youth: 70 },
      { name: 'Mallorca Islanders', shortName: 'MLI', primaryColor: '#dc2626', secondaryColor: '#111827', rep: 68, style: 'Counter', youth: 69 },
      { name: 'Getafe Blues', shortName: 'GTF', primaryColor: '#1d4ed8', secondaryColor: '#ffffff', rep: 67, style: 'Counter', youth: 66 },
      { name: 'Alaves Vitoria', shortName: 'ALV', primaryColor: '#2563eb', secondaryColor: '#ffffff', rep: 65, style: 'Balanced', youth: 68 },
    ],
  },
  {
    id: 'ger',
    name: 'Meisterliga',
    country: 'Germany',
    tier: 1,
    prestige: 92,
    clubs: [
      { name: 'Bavaria Munich', shortName: 'BVM', primaryColor: '#dc2626', secondaryColor: '#f8fafc', rep: 94, style: 'Attacking', youth: 85 },
      { name: 'Rhineland Leverkusen', shortName: 'RHL', primaryColor: '#b91c1c', secondaryColor: '#111827', rep: 89, style: 'Possession', youth: 84 },
      { name: 'Ruhr Black-Yellow', shortName: 'RBY', primaryColor: '#facc15', secondaryColor: '#111827', rep: 88, style: 'Attacking', youth: 93 },
      { name: 'Saxony Bull FC', shortName: 'SXB', primaryColor: '#f8fafc', secondaryColor: '#dc2626', rep: 85, style: 'Pressing', youth: 90 },
      { name: 'Swabia Stuttgart', shortName: 'SWS', primaryColor: '#f8fafc', secondaryColor: '#ef4444', rep: 81, style: 'Attacking', youth: 86 },
      { name: 'Frankfurt Eagles', shortName: 'FFE', primaryColor: '#111827', secondaryColor: '#dc2626', rep: 80, style: 'Counter', youth: 82 },
      { name: 'Freiburg Woods', shortName: 'FRW', primaryColor: '#dc2626', secondaryColor: '#111827', rep: 76, style: 'Pressing', youth: 85 },
      { name: 'Wolfsburg Green', shortName: 'WBG', primaryColor: '#16a34a', secondaryColor: '#ffffff', rep: 75, style: 'Balanced', youth: 78 },
      { name: 'Gladbach Foals', shortName: 'GBF', primaryColor: '#f8fafc', secondaryColor: '#111827', rep: 74, style: 'Counter', youth: 80 },
      { name: 'Hoffenheim Village', shortName: 'HFV', primaryColor: '#2563eb', secondaryColor: '#ffffff', rep: 73, style: 'Attacking', youth: 83 },
      { name: 'Bremen River', shortName: 'BRR', primaryColor: '#15803d', secondaryColor: '#ffffff', rep: 72, style: 'Balanced', youth: 76 },
      { name: 'Berlin Iron', shortName: 'BLI', primaryColor: '#dc2626', secondaryColor: '#f8fafc', rep: 71, style: 'Pressing', youth: 70 },
      { name: 'Mainz Carnival', shortName: 'MZC', primaryColor: '#ef4444', secondaryColor: '#ffffff', rep: 69, style: 'Pressing', youth: 75 },
      { name: 'Augsburg Fugger', shortName: 'AGF', primaryColor: '#f8fafc', secondaryColor: '#16a34a', rep: 68, style: 'Counter', youth: 72 },
      { name: 'Cologne Goats', shortName: 'CLG', primaryColor: '#f8fafc', secondaryColor: '#dc2626', rep: 67, style: 'Balanced', youth: 79 },
      { name: 'Bochum Steel', shortName: 'BCS', primaryColor: '#1d4ed8', secondaryColor: '#ffffff', rep: 64, style: 'Counter', youth: 71 },
    ],
  },
  {
    id: 'ita',
    name: 'Calcio Primo',
    country: 'Italy',
    tier: 1,
    prestige: 91,
    clubs: [
      { name: 'Lombardy Nerazzurri', shortName: 'LBN', primaryColor: '#1d4ed8', secondaryColor: '#0f172a', rep: 91, style: 'Attacking', youth: 78 },
      { name: 'Milan Red-Black', shortName: 'MRB', primaryColor: '#dc2626', secondaryColor: '#111827', rep: 90, style: 'Counter', youth: 82 },
      { name: 'Turin Bianconeri', shortName: 'TBN', primaryColor: '#f8fafc', secondaryColor: '#111827', rep: 90, style: 'Balanced', youth: 83 },
      { name: 'Naples Azure', shortName: 'NPA', primaryColor: '#0ea5e9', secondaryColor: '#ffffff', rep: 87, style: 'Attacking', youth: 74 },
      { name: 'Bergamo Goddess', shortName: 'BGG', primaryColor: '#1e40af', secondaryColor: '#0f172a', rep: 84, style: 'Pressing', youth: 89 },
      { name: 'Rome Gladiators', shortName: 'RMG', primaryColor: '#991b1b', secondaryColor: '#f5b942', rep: 83, style: 'Balanced', youth: 80 },
      { name: 'Lazio Eagles', shortName: 'LZE', primaryColor: '#7dd3fc', secondaryColor: '#ffffff', rep: 80, style: 'Counter', youth: 72 },
      { name: 'Florence Lilies', shortName: 'FLL', primaryColor: '#6d28d9', secondaryColor: '#ffffff', rep: 78, style: 'Possession', youth: 79 },
      { name: 'Bologna Towers', shortName: 'BLT', primaryColor: '#b91c1c', secondaryColor: '#1e3a8a', rep: 76, style: 'Possession', youth: 77 },
      { name: 'Turin Bull', shortName: 'TRB', primaryColor: '#7f1d1d', secondaryColor: '#ffffff', rep: 73, style: 'Balanced', youth: 76 },
      { name: 'Genoa Griffins', shortName: 'GNG', primaryColor: '#dc2626', secondaryColor: '#1e3a8a', rep: 71, style: 'Counter', youth: 74 },
      { name: 'Udine Zebras', shortName: 'UDZ', primaryColor: '#111827', secondaryColor: '#f8fafc', rep: 70, style: 'Counter', youth: 79 },
      { name: 'Monza Briantei', shortName: 'MZB', primaryColor: '#dc2626', secondaryColor: '#ffffff', rep: 69, style: 'Possession', youth: 72 },
      { name: 'Verona Mastiffs', shortName: 'VRM', primaryColor: '#1e3a8a', secondaryColor: '#facc15', rep: 67, style: 'Counter', youth: 70 },
      { name: 'Empoli Blue', shortName: 'EMB', primaryColor: '#2563eb', secondaryColor: '#ffffff', rep: 65, style: 'Balanced', youth: 84 },
      { name: 'Parma Crusaders', shortName: 'PMC', primaryColor: '#facc15', secondaryColor: '#1e3a8a', rep: 66, style: 'Counter', youth: 75 },
    ],
  },
  {
    id: 'fra',
    name: 'Ligue Élite',
    country: 'France',
    tier: 1,
    prestige: 88,
    clubs: [
      { name: 'Paris Saint-Lumiere', shortName: 'PSL', primaryColor: '#1e3a8a', secondaryColor: '#dc2626', rep: 93, style: 'Attacking', youth: 84 },
      { name: 'Principality Monaco', shortName: 'PMC', primaryColor: '#dc2626', secondaryColor: '#f8fafc', rep: 84, style: 'Attacking', youth: 92 },
      { name: 'Marseille Port', shortName: 'MSP', primaryColor: '#38bdf8', secondaryColor: '#ffffff', rep: 82, style: 'Pressing', youth: 76 },
      { name: 'Lyon Rhone', shortName: 'LYR', primaryColor: '#f8fafc', secondaryColor: '#1d4ed8', rep: 80, style: 'Possession', youth: 91 },
      { name: 'Lille Dogs', shortName: 'LLD', primaryColor: '#dc2626', secondaryColor: '#1e3a8a', rep: 79, style: 'Pressing', youth: 85 },
      { name: 'Riviera Nice', shortName: 'RVN', primaryColor: '#111827', secondaryColor: '#dc2626', rep: 77, style: 'Counter', youth: 82 },
      { name: 'Brittany Rennes', shortName: 'BTR', primaryColor: '#dc2626', secondaryColor: '#111827', rep: 76, style: 'Attacking', youth: 90 },
      { name: 'Lens Miners', shortName: 'LNM', primaryColor: '#facc15', secondaryColor: '#dc2626', rep: 75, style: 'Pressing', youth: 78 },
      { name: 'Strasbourg Racing', shortName: 'STR', primaryColor: '#2563eb', secondaryColor: '#ffffff', rep: 71, style: 'Balanced', youth: 83 },
      { name: 'Champagne Reims', shortName: 'CPR', primaryColor: '#ef4444', secondaryColor: '#ffffff', rep: 70, style: 'Counter', youth: 79 },
      { name: 'Toulouse Violets', shortName: 'TLV', primaryColor: '#4c1d95', secondaryColor: '#ffffff', rep: 69, style: 'Possession', youth: 80 },
      { name: 'Nantes Canaries', shortName: 'NTC', primaryColor: '#facc15', secondaryColor: '#15803d', rep: 68, style: 'Counter', youth: 77 },
      { name: 'Brest Pirates', shortName: 'BRP', primaryColor: '#dc2626', secondaryColor: '#ffffff', rep: 68, style: 'Pressing', youth: 70 },
      { name: 'Montpellier Blue', shortName: 'MPB', primaryColor: '#1e3a8a', secondaryColor: '#f97316', rep: 66, style: 'Counter', youth: 74 },
      { name: 'Le Havre Navy', shortName: 'LHV', primaryColor: '#0284c7', secondaryColor: '#1e3a8a', rep: 64, style: 'Balanced', youth: 82 },
      { name: 'Auxerre White', shortName: 'AUX', primaryColor: '#f8fafc', secondaryColor: '#2563eb', rep: 63, style: 'Balanced', youth: 78 },
    ],
  },
  {
    id: 'ned',
    name: 'Eredivisie Pro',
    country: 'Netherlands',
    tier: 2,
    prestige: 80,
    clubs: [
      { name: 'Amsterdam Lancers', shortName: 'AML', primaryColor: '#dc2626', secondaryColor: '#f8fafc', rep: 82, style: 'Possession', youth: 96 },
      { name: 'Eindhoven Philips FC', shortName: 'EPF', primaryColor: '#dc2626', secondaryColor: '#111827', rep: 82, style: 'Attacking', youth: 88 },
      { name: 'Rotterdam Harbor', shortName: 'RTH', primaryColor: '#dc2626', secondaryColor: '#f8fafc', rep: 80, style: 'Pressing', youth: 86 },
      { name: 'Alkmaar Cheese', shortName: 'AKC', primaryColor: '#ef4444', secondaryColor: '#f8fafc', rep: 74, style: 'Possession', youth: 89 },
      { name: 'Enschede Red', shortName: 'ESR', primaryColor: '#dc2626', secondaryColor: '#ffffff', rep: 73, style: 'Balanced', youth: 78 },
      { name: 'Utrecht Dome', shortName: 'UTD', primaryColor: '#dc2626', secondaryColor: '#ffffff', rep: 70, style: 'Pressing', youth: 79 },
      { name: 'Arnhem Yellow', shortName: 'ARY', primaryColor: '#facc15', secondaryColor: '#111827', rep: 68, style: 'Attacking', youth: 76 },
      { name: 'Heerenveen Hearts', shortName: 'HVH', primaryColor: '#1d4ed8', secondaryColor: '#ffffff', rep: 67, style: 'Balanced', youth: 80 },
      { name: 'Groningen Green', shortName: 'GRG', primaryColor: '#16a34a', secondaryColor: '#ffffff', rep: 66, style: 'Balanced', youth: 78 },
      { name: 'Rotterdam Sparta', shortName: 'RSP', primaryColor: '#dc2626', secondaryColor: '#111827', rep: 65, style: 'Counter', youth: 81 },
      { name: 'Nijmegen NEC', shortName: 'NJM', primaryColor: '#dc2626', secondaryColor: '#15803d', rep: 64, style: 'Balanced', youth: 73 },
      { name: 'Deventer Eagles', shortName: 'DVE', primaryColor: '#b91c1c', secondaryColor: '#facc15', rep: 63, style: 'Counter', youth: 70 },
      { name: 'Sittard Fortune', shortName: 'STF', primaryColor: '#facc15', secondaryColor: '#15803d', rep: 62, style: 'Counter', youth: 68 },
      { name: 'Zwolle Bluefingers', shortName: 'ZWB', primaryColor: '#2563eb', secondaryColor: '#ffffff', rep: 61, style: 'Balanced', youth: 72 },
      { name: 'Breda Rats', shortName: 'BDR', primaryColor: '#facc15', secondaryColor: '#111827', rep: 60, style: 'Pressing', youth: 70 },
      { name: 'Tilburg King', shortName: 'TLK', primaryColor: '#dc2626', secondaryColor: '#1d4ed8', rep: 59, style: 'Balanced', youth: 69 },
    ],
  },
  {
    id: 'por',
    name: 'Liga Atlântica',
    country: 'Portugal',
    tier: 2,
    prestige: 81,
    clubs: [
      { name: 'Lisbon Eagles', shortName: 'LSE', primaryColor: '#dc2626', secondaryColor: '#f8fafc', rep: 84, style: 'Attacking', youth: 94 },
      { name: 'Porto Dragons', shortName: 'PTD', primaryColor: '#1d4ed8', secondaryColor: '#f8fafc', rep: 83, style: 'Pressing', youth: 88 },
      { name: 'Lisbon Lions', shortName: 'LSL', primaryColor: '#15803d', secondaryColor: '#f8fafc', rep: 83, style: 'Possession', youth: 93 },
      { name: 'Braga Archbishops', shortName: 'BRA', primaryColor: '#dc2626', secondaryColor: '#f8fafc', rep: 76, style: 'Attacking', youth: 84 },
      { name: 'Guimaraes Conquerors', shortName: 'GMC', primaryColor: '#111827', secondaryColor: '#f8fafc', rep: 72, style: 'Balanced', youth: 80 },
      { name: 'Famalicao Youth FC', shortName: 'FMF', primaryColor: '#1e3a8a', secondaryColor: '#f8fafc', rep: 68, style: 'Possession', youth: 86 },
      { name: 'Rio Ave Green', shortName: 'RAV', primaryColor: '#16a34a', secondaryColor: '#ffffff', rep: 66, style: 'Balanced', youth: 74 },
      { name: 'Boavista Checkers', shortName: 'BVC', primaryColor: '#111827', secondaryColor: '#f8fafc', rep: 66, style: 'Counter', youth: 75 },
      { name: 'Estoril Beaches', shortName: 'ESB', primaryColor: '#facc15', secondaryColor: '#1d4ed8', rep: 64, style: 'Attacking', youth: 78 },
      { name: 'Arouca Wolves', shortName: 'ARW', primaryColor: '#facc15', secondaryColor: '#1e3a8a', rep: 63, style: 'Counter', youth: 71 },
      { name: 'Moreirense Green', shortName: 'MRG', primaryColor: '#15803d', secondaryColor: '#ffffff', rep: 62, style: 'Counter', youth: 69 },
      { name: 'Casa Pia Geese', shortName: 'CPG', primaryColor: '#111827', secondaryColor: '#ffffff', rep: 61, style: 'Balanced', youth: 70 },
      { name: 'Farense Algarve', shortName: 'FAR', primaryColor: '#111827', secondaryColor: '#f8fafc', rep: 60, style: 'Pressing', youth: 67 },
      { name: 'Gil Vicente Roosters', shortName: 'GVR', primaryColor: '#dc2626', secondaryColor: '#1e3a8a', rep: 60, style: 'Balanced', youth: 72 },
      { name: 'Santa Clara Azores', shortName: 'SCA', primaryColor: '#dc2626', secondaryColor: '#ffffff', rep: 59, style: 'Counter', youth: 68 },
      { name: 'Madeira Islanders', shortName: 'MDI', primaryColor: '#f8fafc', secondaryColor: '#111827', rep: 58, style: 'Balanced', youth: 66 },
    ],
  },
];

export const NATIONALITIES = [
  'Japan', 'Kazakhstan', 'England', 'Spain', 'France', 'Germany', 'Brazil', 'Argentina',
  'Portugal', 'Netherlands', 'Italy', 'South Korea', 'Belgium', 'Norway', 'Croatia',
  'Uruguay', 'USA', 'Nigeria', 'Morocco', 'Sweden', 'Denmark', 'Poland', 'Mexico',
];

export const SKIN_TONES = ['#f9dcc4', '#f1c27d', '#e0ac69', '#c68642', '#8d5524', '#5c3317'];
export const HAIR_COLORS = ['#121212', '#2f2118', '#5c3d2e', '#8b5e34', '#d4a34a', '#b91c1c', '#38bdf8', '#e2e8f0'];
export const BOOT_COLORS = ['#00d98b', '#f43f5e', '#38bdf8', '#f5b942', '#ffffff', '#111827', '#fb923c'];

export const AI_FIRST_NAMES = [
  'Lucas', 'Mateo', 'Haruto', 'Sora', 'Noah', 'Liam', 'Jude', 'Enzo', 'Julian', 'Marco',
  'Rafael', 'Kai', 'Yuto', 'Ren', 'Gabriel', 'Theo', 'Leo', 'Diego', 'Viktor', 'Nico',
  'Tomas', 'Hugo', 'Sami', 'Kieran', 'Emre', 'Daiki', 'Taro', 'Ivan', 'Milo', 'Bastian',
];

export const AI_LAST_NAMES = [
  'Silva', 'Moreno', 'Takahashi', 'Kagawa', 'Belling', 'Alvarez', 'Reyes', 'Costa', 'Fischer', 'Richter',
  'Bellini', 'Laurent', 'De Vries', 'Vargas', 'Santos', 'Sato', 'Nakamura', 'Kowalski', 'Novak', 'Mendes',
  'Bauer', 'Romero', 'Sorensen', 'Petrov', 'Diallo', 'Haddad', 'Jansen', 'Lindqvist', 'Torres', 'Itoshi',
];

export const MANAGER_NAMES = [
  'M. Arteta-Voss', 'C. Ancelo', 'J. Kloppner', 'P. Guardio', 'X. Alonsov', 'S. Inzago',
  'T. Tuchelm', 'D. Simeono', 'H. Flicker', 'L. Enriquo', 'R. De Zerbi', 'E. Jinpachi',
];

export const TALENT_CONFIG: Record<TalentTier, { startOvrBonus: number; potMin: number; potMax: number; xpMult: number; desc: string }> = {
  'Normal Prospect': { startOvrBonus: 0, potMin: 74, potMax: 81, xpMult: 1.0, desc: 'Hard work required to reach top-flight stardom.' },
  'High Potential': { startOvrBonus: 2, potMin: 80, potMax: 86, xpMult: 1.15, desc: 'Promising academy standout destined for major leagues.' },
  'Wonderkid': { startOvrBonus: 4, potMin: 85, potMax: 91, xpMult: 1.35, desc: 'Scouted across Europe before turning 18.' },
  'Elite Prospect': { startOvrBonus: 6, potMin: 89, potMax: 94, xpMult: 1.55, desc: 'Future Ballon d’Or contender with rapid growth.' },
  'Generational Talent': { startOvrBonus: 9, potMin: 93, potMax: 97, xpMult: 1.85, desc: 'Once-a-decade phenom feared by elite defenses.' },
  'Football Genius': { startOvrBonus: 12, potMin: 96, potMax: 99, xpMult: 2.2, desc: 'Sees the game on another dimension from day one.' },
  'God Mode': { startOvrBonus: 16, potMin: 99, potMax: 100, xpMult: 3.2, desc: 'Unlocks 8 exclusive God Mode abilities & 99–100 ceiling.' },
};

export const AGENT_OPTIONS: Array<{ type: AgentType; name: string; fee: number; skill: number; desc: string }> = [
  { type: 'Loyal', name: 'Kenji Takahashi', fee: 5, skill: 74, desc: 'Protects your legacy and prioritizes stable development.' },
  { type: 'Ambitious', name: 'Marco Bellucci', fee: 9, skill: 88, desc: 'Aggressively pushes you toward Champions Cup giants.' },
  { type: 'Financial', name: 'Elena Rostova', fee: 10, skill: 90, desc: 'Maximizes wages, signing bonuses, and goal incentives.' },
  { type: 'Career-Focused', name: 'David Okafor', fee: 7, skill: 82, desc: 'Finds clubs with tactical fit and guaranteed playing time.' },
];

export const RIVAL_SEEDS = [
  { name: 'Rin Itosaki', nationality: 'Japan', pos: 'ST' as const, archetype: 'Predator' as const, quote: 'Lukewarm. Only the strongest ego deserves the box.' },
  { name: 'Michael Kaiser-V', nationality: 'Germany', pos: 'CF' as const, archetype: 'Genius' as const, quote: 'Enjoy your spotlight while it lasts. The crown is mine.' },
  { name: 'Julian Lacroix', nationality: 'France', pos: 'LW' as const, archetype: 'Speedster' as const, quote: 'You can’t even see my shadow once I hit top gear.' },
  { name: 'Rafael Mendes', nationality: 'Brazil', pos: 'CAM' as const, archetype: 'Technical Dribbler' as const, quote: 'Football is art—and I’m painting your defeat.' },
];
