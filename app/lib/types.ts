export interface Dimension {
  id: string;
  name: string;
  maxScore: number;
  weight: number;
}

export interface Group {
  id: string;
  name: string;
  order: number;
}

export interface Player {
  id: string;
  name: string;
  description?: string;
  avatar?: string;
  groupId?: string;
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
  groups: Group[];
  currentPlayerId: string | null;
  status: AppStatus;
  showingGroupId: string | null;
  hideJudgeNames: boolean;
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
  | { type: 'ADD_GROUP'; payload: Group }
  | { type: 'UPDATE_GROUP'; payload: Group }
  | { type: 'DELETE_GROUP'; id: string }
  | { type: 'REORDER_GROUPS'; payload: Group[] }
  | { type: 'SET_PLAYER_GROUP'; playerId: string; groupId: string | undefined }
  | { type: 'SET_SHOWING_GROUP'; groupId: string | null }
  | { type: 'SET_CURRENT_PLAYER'; playerId: string | null }
  | { type: 'SET_STATUS'; status: AppStatus }
  | { type: 'SUBMIT_SCORE'; payload: Score }
  | { type: 'TOGGLE_HIDE_JUDGE_NAMES' }
  | { type: 'RESET_ALL' }
  | { type: 'LOAD_DEMO' };
