export type Position = 'ST' | 'CF' | 'LW' | 'RW' | 'CAM';

export type PreferredFoot = 'Right' | 'Left' | 'Both';

export type TalentTier =
  | 'Normal Prospect'
  | 'High Potential'
  | 'Wonderkid'
  | 'Elite Prospect'
  | 'Generational Talent'
  | 'Football Genius'
  | 'God Mode';

export type EgoArchetype =
  | 'Predator'
  | 'Genius'
  | 'Playmaker'
  | 'Speedster'
  | 'Destroyer'
  | 'Complete Striker'
  | 'Spatial Manipulator'
  | 'Technical Dribbler';

export type AgentType =
  | 'Loyal'
  | 'Ambitious'
  | 'Financial'
  | 'Career-Focused';

export type SquadRole =
  | 'Prospect'
  | 'Rotation Player'
  | 'Important Player'
  | 'Regular Starter'
  | 'Star Player'
  | 'Key Player';

export type TransferInterestLevel =
  | 'No Interest'
  | 'Monitoring'
  | 'Scouting'
  | 'Initial Interest'
  | 'Serious Interest'
  | 'Preparing an Offer'
  | 'Official Bid'
  | 'Negotiations'
  | 'Transfer Agreed';

export type ScreenId =
  | 'main_menu'
  | 'new_career'
  | 'player_creator'
  | 'hub'
  | 'profile'
  | 'attributes'
  | 'ego'
  | 'training'
  | 'match_prep'
  | 'gameplay'
  | 'match_results'
  | 'league_table'
  | 'fixtures'
  | 'transfers'
  | 'negotiations'
  | 'agent'
  | 'news'
  | 'rivals'
  | 'awards'
  | 'stats'
  | 'settings'
  | 'saves';

export type InjuryType =
  | 'Minor Muscle Strain'
  | 'Hamstring Injury'
  | 'Ankle Sprain'
  | 'Knee Injury'
  | 'Major Ligament Injury';

export interface PlayerAppearance {
  skinTone: string;
  hairStyle: 'Short' | 'Fade' | 'Curly' | 'Spiky' | 'Long' | 'Buzz' | 'Undercut' | 'Slick';
  hairColor: string;
  faceStyle: 'Sharp' | 'Classic' | 'Youthful' | 'Intense';
  bootColor: string;
  accessory: 'None' | 'Headband' | 'Wrist Tape' | 'Arm Sleeve' | 'Neck Warmer';
}

export interface PlayerAttributes {
  // Physical
  pace: number;
  acceleration: number;
  sprintSpeed: number;
  stamina: number;
  strength: number;
  agility: number;
  balance: number;
  jumping: number;
  // Shooting
  finishing: number;
  shotPower: number;
  longShots: number;
  positioning: number;
  volleys: number;
  penalties: number;
  // Dribbling
  ballControl: number;
  dribbling: number;
  firstTouch: number;
  reactions: number;
  skillMoves: number; // 1–99 mapped to 1–5 stars
  // Passing
  shortPassing: number;
  longPassing: number;
  vision: number;
  crossing: number;
  curve: number;
  // Mental
  composure: number;
  awareness: number;
  decisionMaking: number;
  offBallMovement: number;
  workRate: number;
  // Extra
  weakFoot: number; // 1–99 mapped to 1–5 stars
}

export interface CheatSettings {
  godMode: boolean;
  maxPotential: boolean;
  unlimitedSkillPoints: boolean;
  maxAttributes: boolean;
  infiniteStamina: boolean;
  noInjuries: boolean;
  maxReputation: boolean;
  guaranteedTransfers: boolean;
  invincibilityMoments: boolean;
}

export interface MobileControlSettings {
  handedness: 'right' | 'left';
  buttonSize: number; // 0.8 - 1.35
  sensitivity: number; // 0.6 - 1.6
  joystickX: number; // % from left (or right if mirrored)
  joystickY: number; // % from bottom
  showCurveButton: boolean;
  enabled: 'auto' | 'always' | 'off';
}

export interface GameSettings {
  soundEnabled: boolean;
  graphics: 'low' | 'medium' | 'high';
  difficulty: 'Amateur' | 'Semi-Pro' | 'Pro' | 'World Class' | 'Egoist';
  mobile: MobileControlSettings;
  cheats: CheatSettings;
}

export interface AbilityDef {
  id: string;
  name: string;
  category: 'ego' | 'god';
  maxLevel: number;
  cooldownSec: number;
  description: string;
  unlockHint: string;
  fxColor: string;
  gameplayTag: string;
  unlockRequirement: {
    minOvr?: number;
    minGoals?: number;
    minAssists?: number;
    minMatches?: number;
    archetype?: EgoArchetype;
    godOnly?: boolean;
  };
}

export interface UnlockedAbility {
  id: string;
  level: number;
}

export interface Player {
  firstName: string;
  lastName: string;
  nationality: string;
  dateOfBirth: string;
  age: number;
  heightCm: number;
  weightKg: number;
  preferredFoot: PreferredFoot;
  position: Position;
  shirtNumber: number;
  appearance: PlayerAppearance;
  talentTier: TalentTier;
  archetype: EgoArchetype;
  attributes: PlayerAttributes;
  overall: number;
  potential: number;
  xp: number;
  xpToNext: number;
  level: number;
  skillPoints: number;
  form: number; // 0–100
  morale: number; // 0–100
  fitness: number; // 0–100
  fatigue: number; // 0–100
  reputation: number; // 0–100
  mediaAttention: number; // 0–100
  managerTrust: number; // 0–100
  fanLove: number; // 0–100
  egoScore: number; // 0–100
  injury: null | {
    type: InjuryType;
    weeksRemaining: number;
    severity: 'Minor' | 'Moderate' | 'Severe';
    rehabBoost: boolean;
  };
  unlockedAbilities: UnlockedAbility[];
  equippedAbilityId: string;
}

export interface Contract {
  clubId: string;
  yearsRemaining: number;
  weeklySalary: number; // in EUR
  signingBonus: number;
  goalBonus: number;
  assistBonus: number;
  trophyBonus: number;
  releaseClause: number;
  squadRole: SquadRole;
  isLoan: boolean;
  parentClubId?: string;
}

export interface AIPlayer {
  id: string;
  name: string;
  clubId: string;
  position: Position | 'CM' | 'CB' | 'GK';
  age: number;
  overall: number;
  potential: number;
  goals: number;
  assists: number;
  ratingSum: number;
  apps: number;
  value: number;
  isRival?: boolean;
}

export interface Club {
  id: string;
  name: string;
  shortName: string;
  leagueId: string;
  country: string;
  primaryColor: string;
  secondaryColor: string;
  reputation: number; // 40–99
  attackRating: number;
  midfieldRating: number;
  defenseRating: number;
  budget: number; // millions EUR
  managerName: string;
  playStyle: 'Attacking' | 'Possession' | 'Counter' | 'Pressing' | 'Balanced';
  youthFocus: number; // 0–100
  // Season table stats
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  points: number;
  squad: AIPlayer[];
}

export interface League {
  id: string;
  name: string;
  country: string;
  tier: number;
  prestige: number; // 60–99
  clubIds: string[];
}

export type CompetitionType =
  | 'League'
  | 'Domestic Cup'
  | 'Champions Cup'
  | 'Europa Cup'
  | 'Conference Cup'
  | 'World Cup';

export interface Fixture {
  id: string;
  matchday: number;
  competition: CompetitionType;
  homeClubId: string;
  awayClubId: string;
  played: boolean;
  homeScore?: number;
  awayScore?: number;
  playerGoals?: number;
  playerAssists?: number;
  playerRating?: number;
  playerMinutes?: number;
  chancesCreated?: number;
}

export type MomentType =
  | 'one_on_one'
  | 'through_ball'
  | 'counterattack'
  | 'dribble_run'
  | 'long_shot'
  | 'free_kick'
  | 'penalty'
  | 'last_minute_equalizer'
  | 'winning_goal'
  | 'defensive_recovery'
  | 'assist_teammate'
  | 'under_pressure';

export interface KeyMoment {
  id: string;
  type: MomentType;
  title: string;
  objective: string;
  minute: number;
  difficulty: number; // 1–5
  homeScoreBefore: number;
  awayScoreBefore: number;
  timeLimitSec: number;
  isSetPiece: boolean;
  playerIsHome: boolean;
  attackingTeamColor: string;
  defendingTeamColor: string;
  defenders: Array<{ x: number; y: number; speed: number; role: string }>;
  teammates: Array<{ x: number; y: number; role: string }>;
  playerStart: { x: number; y: number };
  ballStart: { x: number; y: number };
  gkStart: { x: number; y: number };
}

export interface MomentOutcome {
  momentId: string;
  type: MomentType;
  title: string;
  result: 'goal' | 'assist' | 'saved' | 'missed' | 'tackled' | 'timeout' | 'recovered' | 'key_pass';
  ratingDelta: number;
  xpEarned: number;
  egoEarned: number;
  summary: string;
}

export interface MatchResultSummary {
  fixtureId: string;
  competition: CompetitionType;
  opponentName: string;
  opponentColor: string;
  homeScore: number;
  awayScore: number;
  playerIsHome: boolean;
  outcome: 'W' | 'D' | 'L';
  playerGoals: number;
  playerAssists: number;
  chancesCreated: number;
  rating: number;
  xpGained: number;
  egoGained: number;
  trustDelta: number;
  reputationDelta: number;
  mediaDelta: number;
  moments: MomentOutcome[];
  isSimmed?: boolean;
}

export interface TransferInterest {
  clubId: string;
  score: number; // hidden probability 0–100
  level: TransferInterestLevel;
  reason: string;
  preferredRole: SquadRole;
  lastUpdatedWeek: number;
  scoutedMatches: number;
}

export interface TransferOffer {
  id: string;
  clubId: string;
  type: 'permanent' | 'loan' | 'loan_to_buy';
  feeMillions: number;
  weeklySalary: number;
  years: number;
  signingBonus: number;
  goalBonus: number;
  assistBonus: number;
  trophyBonus: number;
  releaseClause: number;
  squadRole: SquadRole;
  expiresInWeeks: number;
  status: 'pending' | 'negotiating' | 'accepted' | 'rejected';
  counterCount: number;
}

export interface TransferRecord {
  season: number;
  fromClubName: string;
  toClubName: string;
  feeMillions: number;
  type: 'permanent' | 'loan' | 'academy';
  salary: number;
}

export interface AgentProfile {
  name: string;
  type: AgentType;
  trust: number; // 0–100
  commissionPct: number;
  negotiationSkill: number;
  lastAdvice: string;
}

export interface NewsItem {
  id: string;
  week: number;
  season: number;
  category: 'match' | 'transfer' | 'award' | 'rival' | 'ego' | 'injury' | 'milestone';
  headline: string;
  body: string;
}

export interface Rival {
  id: string;
  name: string;
  nationality: string;
  clubId: string;
  position: Position;
  age: number;
  overall: number;
  archetype: EgoArchetype;
  seasonGoals: number;
  seasonAssists: number;
  careerGoals: number;
  relationship: number; // -100 to 100
  rivalryLevel: number; // 0 to 100
  eventsSeen: string[];
  lastQuote: string;
}

export interface SeasonHistoryEntry {
  season: number;
  yearLabel: string;
  clubName: string;
  leagueName: string;
  age: number;
  overall: number;
  apps: number;
  goals: number;
  assists: number;
  avgRating: number;
  leaguePos: number;
  trophies: string[];
  awards: string[];
  earnings: number;
}

export interface CareerStats {
  matches: number;
  goals: number;
  assists: number;
  chancesCreated: number;
  hatTricks: number;
  cleanSheetsOrRecoveries: number;
  ratingSum: number;
  highestOverall: number;
  totalEarnings: number;
  seasonMatches: number;
  seasonGoals: number;
  seasonAssists: number;
  seasonChances: number;
  seasonRatingSum: number;
  recentRatings: number[];
  trophies: string[];
  awards: string[];
}

export interface CareerState {
  id: string;
  version: number;
  createdAt: number;
  updatedAt: number;
  seasonNumber: number; // starts 1
  year: number; // starts 2026
  week: number; // 1–30 matchdays + preseason/postseason
  transferWindow: 'summer' | 'winter' | 'closed';
  player: Player;
  clubId: string;
  leagueId: string;
  contract: Contract;
  agent: AgentProfile;
  leagues: League[];
  clubs: Club[];
  fixtures: Fixture[];
  cupFixtures: Fixture[];
  transferInterest: TransferInterest[];
  offers: TransferOffer[];
  transferHistory: TransferRecord[];
  news: NewsItem[];
  rivals: Rival[];
  stats: CareerStats;
  history: SeasonHistoryEntry[];
  lastMatchResult: MatchResultSummary | null;
  pendingMatch: {
    fixtureId: string;
    moments: KeyMoment[];
    playerIsHome: boolean;
    opponentClubId: string;
  } | null;
  trainedThisWeek: boolean;
  retired: boolean;
  legacyTitle: string | null;
  settings: GameSettings;
}

export interface SaveSlotMeta {
  slotId: string;
  careerName: string;
  clubName: string;
  overall: number;
  seasonNumber: number;
  week: number;
  age: number;
  updatedAt: number;
  isAutosave?: boolean;
}
