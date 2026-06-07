'use client';

import React, { createContext, useContext, useReducer, useEffect, useState, ReactNode } from 'react';
import { AppState, Action } from './types';
import { loadState, saveState, generateId } from './store';
import { createDemoState } from './demo-data';

const initialState: AppState = {
  eventName: '',
  eventDescription: '',
  dimensions: [],
  players: [],
  judges: [],
  scores: [],
  groups: [],
  currentPlayerId: null,
  status: 'waiting',
  showingGroupId: null,
  hideJudgeNames: false,
};

function ensureState(s: AppState): AppState {
  return {
    eventName: s?.eventName ?? '',
    eventDescription: s?.eventDescription ?? '',
    dimensions: Array.isArray(s?.dimensions) ? s.dimensions : [],
    players: Array.isArray(s?.players) ? s.players : [],
    judges: Array.isArray(s?.judges) ? s.judges : [],
    scores: Array.isArray(s?.scores) ? s.scores : [],
    groups: Array.isArray(s?.groups) ? s.groups : [],
    currentPlayerId: s?.currentPlayerId ?? null,
    status: s?.status ?? 'waiting',
    showingGroupId: s?.showingGroupId ?? null,
    hideJudgeNames: s?.hideJudgeNames ?? false,
  };
}

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_STATE':
      return ensureState(action.payload);
    case 'UPDATE_EVENT':
      return { ...state, ...action.payload };
    case 'ADD_DIMENSION':
      return { ...state, dimensions: [...state.dimensions, action.payload] };
    case 'UPDATE_DIMENSION':
      return { ...state, dimensions: state.dimensions.map(d => d.id === action.payload.id ? action.payload : d) };
    case 'DELETE_DIMENSION':
      return { ...state, dimensions: state.dimensions.filter(d => d.id !== action.id) };
    case 'ADD_PLAYER':
      return { ...state, players: [...state.players, action.payload] };
    case 'UPDATE_PLAYER':
      return { ...state, players: state.players.map(p => p.id === action.payload.id ? action.payload : p) };
    case 'DELETE_PLAYER':
      return { ...state, players: state.players.filter(p => p.id !== action.id) };
    case 'ADD_GROUP':
      return { ...state, groups: [...state.groups, action.payload] };
    case 'UPDATE_GROUP':
      return { ...state, groups: state.groups.map(g => g.id === action.payload.id ? action.payload : g) };
    case 'DELETE_GROUP':
      return {
        ...state,
        groups: state.groups.filter(g => g.id !== action.id),
        players: state.players.map(p => p.groupId === action.id ? { ...p, groupId: undefined } : p),
        showingGroupId: state.showingGroupId === action.id ? null : state.showingGroupId,
      };
    case 'REORDER_GROUPS':
      return { ...state, groups: action.payload };
    case 'SET_PLAYER_GROUP':
      return {
        ...state,
        players: state.players.map(p => p.id === action.playerId ? { ...p, groupId: action.groupId } : p),
      };
    case 'SET_SHOWING_GROUP':
      return { ...state, showingGroupId: action.groupId };
    case 'ADD_JUDGE':
      return { ...state, judges: [...state.judges, action.payload] };
    case 'UPDATE_JUDGE':
      return { ...state, judges: state.judges.map(j => j.id === action.payload.id ? action.payload : j) };
    case 'DELETE_JUDGE':
      return { ...state, judges: state.judges.filter(j => j.id !== action.id) };
    case 'SET_CURRENT_PLAYER':
      return { ...state, currentPlayerId: action.playerId };
    case 'SET_STATUS':
      return { ...state, status: action.status };
    case 'SUBMIT_SCORE':
      return {
        ...state,
        scores: [...state.scores.filter(s => !(s.judgeId === action.payload.judgeId && s.playerId === action.payload.playerId)), action.payload],
      };
    case 'TOGGLE_HIDE_JUDGE_NAMES':
      return { ...state, hideJudgeNames: !state.hideJudgeNames };
    case 'RESET_ALL':
      return ensureState(initialState);
    case 'LOAD_DEMO':
      return createDemoState();
    default:
      return state;
  }
}

interface ContextValue {
  state: AppState;
  dispatch: React.Dispatch<Action>;
}

const ScoringContext = createContext<ContextValue>({ state: initialState, dispatch: () => {} });

export function ScoringProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [ready, setReady] = useState(false);
  const hasServerDataRef = React.useRef(false);

  // Initial load from server
  useEffect(() => {
    let mounted = true;
    loadState().then(s => {
      if (!mounted) return;
      if (s) {
        dispatch({ type: 'SET_STATE', payload: s });
      }
      // 无论服务器是否有数据，都允许后续保存（创建或覆盖）
      hasServerDataRef.current = true;
      setReady(true);
    }).catch(() => {
      if (!mounted) return;
      // 即使请求失败，也允许保存（可能是服务器尚未配置，先本地创建）
      hasServerDataRef.current = true;
      setReady(true);
    });
    return () => { mounted = false; };
  }, []);

  // Poll server for updates from other devices
  const stateRef = React.useRef(state);
  stateRef.current = state;
  const skipSaveRef = React.useRef(false);
  const pendingSaveRef = React.useRef<string | null>(null);
  const lastSavedRef = React.useRef<string | null>(null);

  useEffect(() => {
    if (!ready) return;
    const interval = setInterval(async () => {
      const serverState = await loadState();
      if (serverState) {
        const serverJson = JSON.stringify(serverState);
        // 如果服务器数据是我们自己刚保存/正在保存的，不要覆盖本地（避免竞态）
        if (serverJson === pendingSaveRef.current || serverJson === lastSavedRef.current) {
          return;
        }
        const localJson = JSON.stringify(stateRef.current);
        if (localJson !== serverJson) {
          skipSaveRef.current = true;
          dispatch({ type: 'SET_STATE', payload: serverState });
        }
      }
    }, 2000);
    return () => clearInterval(interval);
  }, [ready]);

  // Sync state changes to server (only if we have successfully loaded before)
  useEffect(() => {
    if (!ready || !hasServerDataRef.current) return;
    if (skipSaveRef.current) {
      skipSaveRef.current = false;
      return;
    }
    const stateJson = JSON.stringify(state);
    pendingSaveRef.current = stateJson;
    saveState(state)
      .then(() => {
        lastSavedRef.current = stateJson;
      })
      .catch((err) => {
        // eslint-disable-next-line no-console
        console.error('同步到服务器失败:', err);
        alert('数据保存到服务器失败，请检查服务器文件权限。\n\n' + (err instanceof Error ? err.message : String(err)));
      })
      .finally(() => {
        if (pendingSaveRef.current === stateJson) {
          pendingSaveRef.current = null;
        }
      });
  }, [state, ready]);

  if (!ready) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-foreground/50">加载中...</div>
      </div>
    );
  }

  return (
    <ScoringContext.Provider value={{ state, dispatch }}>
      {children}
    </ScoringContext.Provider>
  );
}

export function useScoring() {
  return useContext(ScoringContext);
}

export function useCurrentPlayer() {
  const { state } = useScoring();
  return state.players.find(p => p.id === state.currentPlayerId) || null;
}

export function usePlayerScores(playerId: string | null) {
  const { state } = useScoring();
  if (!playerId) return [];
  return state.scores.filter(s => s.playerId === playerId);
}

export function usePlayerResult(playerId: string) {
  const { state } = useScoring();
  const scores = state.scores.filter(s => s.playerId === playerId);
  if (scores.length === 0) return null;
  const avg = scores.reduce((sum, s) => sum + s.total, 0) / scores.length;
  return {
    average: Math.round(avg * 10) / 10,
    count: scores.length,
    scores,
  };
}

export function useAllRankings() {
  const { state } = useScoring();
  return state.players.map(player => {
    const scores = state.scores.filter(s => s.playerId === player.id);
    const avg = scores.length > 0 ? scores.reduce((sum, s) => sum + s.total, 0) / scores.length : 0;
    return {
      playerId: player.id,
      name: player.name,
      description: player.description,
      average: Math.round(avg * 10) / 10,
      count: scores.length,
    };
  }).sort((a, b) => b.average - a.average);
}

export function useGroupRankings(groupId: string | null) {
  const { state } = useScoring();
  if (!groupId) return [];
  const groupPlayerIds = new Set(state.players.filter(p => p.groupId === groupId).map(p => p.id));
  return state.players
    .filter(p => groupPlayerIds.has(p.id))
    .map(player => {
      const scores = state.scores.filter(s => s.playerId === player.id);
      const avg = scores.length > 0 ? scores.reduce((sum, s) => sum + s.total, 0) / scores.length : 0;
      return {
        playerId: player.id,
        name: player.name,
        description: player.description,
        average: Math.round(avg * 10) / 10,
        count: scores.length,
      };
    })
    .sort((a, b) => b.average - a.average);
}

export function calculateTotal(dimensionScores: Record<string, number>, dimensions: AppState['dimensions']): number {
  let total = 0;
  for (const dim of dimensions) {
    const score = dimensionScores[dim.id] || 0;
    total += score * dim.weight;
  }
  return Math.round(total * 10) / 10;
}

export { generateId };
