export interface Dimension {
  id: string;
  name: string;
  maxScore: number;
  weight: number;
}

export interface Player {
  id: string;
  name: string;
  description?: string;
  avatar?: string;
}

export interface Judge {
  id: string;
  name: string;
  code: string;
}

export interface Score {
  id: string;
  judgeId: string;
  playerId: string;
  dimensionScores: Record<string, number>;
  total: number;
  comment?: string;
  createdAt: number;
}

export type AppStatus = 'waiting' | 'scoring' | 'finished';

export interface AppState {
  eventName: string;
  eventDescription: string;
  dimensions: Dimension[];
  players: Player[];
  judges: Judge[];
  scores: Score[];
  currentPlayerId: string | null;
  status: AppStatus;
}

export type Action =
  | { type: 'SET_STATE'; payload: AppState }
  | { type: 'UPDATE_EVENT'; payload: Partial<Pick<AppState, 'eventName' | 'eventDescription'>> }
  | { type: 'ADD_DIMENSION'; payload: Dimension }
  | { type: 'UPDATE_DIMENSION'; payload: Dimension }
  | { type: 'DELETE_DIMENSION'; id: string }
  | { type: 'ADD_PLAYER'; payload: Player }
  | { type: 'UPDATE_PLAYER'; payload: Player }
  | { type: 'DELETE_PLAYER'; id: string }
  | { type: 'ADD_JUDGE'; payload: Judge }
  | { type: 'UPDATE_JUDGE'; payload: Judge }
  | { type: 'DELETE_JUDGE'; id: string }
  | { type: 'SET_CURRENT_PLAYER'; playerId: string | null }
  | { type: 'SET_STATUS'; status: AppStatus }
  | { type: 'SUBMIT_SCORE'; payload: Score }
  | { type: 'RESET_ALL' }
  | { type: 'LOAD_DEMO' };
