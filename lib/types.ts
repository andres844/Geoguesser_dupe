export type Difficulty = 'easy' | 'medium' | 'hard' | 'expert';

export type RegionMode =
  | 'world'
  | 'americas'
  | 'europe'
  | 'africa'
  | 'asia'
  | 'oceania';

export type ProviderKind = 'localMock' | 'googleStreetView' | 'mapillary';

export type SeedMode = 'random' | 'daily' | 'custom';

export interface LocationSeed {
  id: string;
  title: string;
  imagePath?: string;
  imagePaths?: string[];
  lat: number;
  lon: number;
  country: string;
  region: RegionMode | Exclude<string, RegionMode>;
  difficulty: Difficulty;
  heading: number;
  pitch: number;
  zoom: number;
  description?: string;
}

export interface Guess {
  lat: number;
  lon: number;
  placedAt: string;
}

export interface RoundState {
  id: string;
  locationId: string;
  roundNumber: number;
  guess: Guess | null;
  submitted: boolean;
  revealed: boolean;
  distanceMeters: number | null;
  roundScore: number;
  startedAt: string | null;
  endedAt: string | null;
}

export interface GameSettings {
  rounds: number;
  timerEnabled: boolean;
  timerLengthSec: number;
  movingAllowed: boolean;
  regionMode: RegionMode;
  provider: ProviderKind;
  seedMode: SeedMode;
  customSeed: string;
  countryStreakMode: boolean;
}

export type GameStatus = 'in_progress' | 'completed';

export interface GameState {
  gameId: string;
  seed: string;
  status: GameStatus;
  settings: GameSettings;
  locationIds: string[];
  currentRoundIndex: number;
  totalScore: number;
  rounds: RoundState[];
  startedAt: string;
  completedAt: string | null;
  updatedAt: string;
}

export interface RoundSummary {
  roundNumber: number;
  locationTitle: string;
  locationCountry: string;
  score: number;
  distanceMeters: number | null;
}

export interface CompletedGameSummary {
  gameId: string;
  seed: string;
  createdAt: string;
  completedAt: string;
  rounds: number;
  totalScore: number;
  timerEnabled: boolean;
  favorite: boolean;
  summaries: RoundSummary[];
}

export interface ProviderMedia {
  id: string;
  src: string;
  alt: string;
  width?: number;
  height?: number;
}

export interface ProviderMetadata {
  title: string;
  country: string;
  region: string;
  heading: number;
  pitch: number;
  zoom: number;
  description?: string;
}

export interface MapPoint {
  lat: number;
  lon: number;
}
