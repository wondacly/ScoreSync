'use client';

import { useState } from 'react';

import { QRCodeSVG } from 'qrcode.react';
import { useScoring, useCurrentPlayer, usePlayerScores, calculateTotal, useAllRankings, useGroupRankings } from '../lib/context';
import { generateId } from '../lib/store';
import {
  ArrowLeft, LayoutDashboard, Users, UserCheck, Sliders,
  Plus, Trash2, Edit2, Save, X, Play, Square, Trophy,
  QrCode, Copy, Check, Star, ChevronRight, SkipForward, RotateCcw,
  BarChart3, CircleDot, Medal, ChevronUp, ChevronDown, Layers,
  Eye, EyeOff
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

type TabType = 'overview' | 'summary' | 'players' | 'judges' | 'dimensions' | 'groups';

export default function AdminPage() {
  const { state, dispatch } = useScoring();
  const [activeTab, setActiveTab] = useState<TabType>('overview');

  const tabs: { key: TabType; label: string; icon: React.ReactNode }[] = [
    { key: 'overview', label: '概览控制 / Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { key: 'summary', label: '成绩总览 / Summary', icon: <BarChart3 className="w-4 h-4" /> },
    { key: 'players', label: '选手 / Players', icon: <Users className="w-4 h-4" /> },
    { key: 'judges', label: '评委 / Judges', icon: <UserCheck className="w-4 h-4" /> },
    { key: 'dimensions', label: '评分维度 / Dimensions', icon: <Sliders className="w-4 h-4" /> },
    { key: 'groups', label: '分组 / Groups', icon: <Layers className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-white/5 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <a href="/" className="inline-flex items-center gap-1 text-foreground/50 hover:text-foreground transition-colors">
              <ArrowLeft className="w-4 h-4" />
            </a>
            <h1 className="text-xl font-bold">管理后台 / Admin</h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                if (confirm('确定加载演示数据吗？当前数据将被覆盖。\nLoad demo data? Current data will be overwritten.')) {
                  dispatch({ type: 'LOAD_DEMO' });
                }
              }}
              className="px-3 py-1.5 rounded-lg bg-white/5 text-sm hover:bg-white/10 transition-colors"
            >
              加载演示数据 / Load Demo
            </button>
            <button
              onClick={() => {
                if (confirm('确定重置所有数据吗？此操作不可撤销。\nReset all data? This cannot be undone.')) {
                  dispatch({ type: 'RESET_ALL' });
                }
              }}
              className="px-3 py-1.5 rounded-lg bg-danger/10 text-danger text-sm hover:bg-danger/20 transition-colors"
            >
              重置 / Reset
            </button>
          </div>
        </div>
      </header>

      <div className="border-b border-white/5 px-6">
        <div className="max-w-7xl mx-auto flex gap-1">
          {tabs.map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.key
                  ? 'border-primary text-primary'
                  : 'border-transparent text-foreground/50 hover:text-foreground'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <main className="px-6 py-6">
        <div className="max-w-7xl mx-auto">
          {activeTab === 'overview' && <OverviewTab />}
          {activeTab === 'summary' && <SummaryTab />}
          {activeTab === 'players' && <PlayersTab />}
          {activeTab === 'judges' && <JudgesTab />}
          {activeTab === 'dimensions' && <DimensionsTab />}
          {activeTab === 'groups' && <GroupsTab />}
        </div>
      </main>
    </div>
  );
}

/* ================= Overview Tab ================= */

function OverviewTab() {
  const { state, dispatch } = useScoring();
  const currentPlayer = useCurrentPlayer();
  const [editing, setEditing] = useState(false);
  const [eventName, setEventName] = useState(state.eventName);
  const [eventDesc, setEventDesc] = useState(state.eventDescription);
  const [showStartModal, setShowStartModal] = useState(false);

  const saveEvent = () => {
    dispatch({ type: 'UPDATE_EVENT', payload: { eventName, eventDescription: eventDesc } });
    setEditing(false);
  };

  const playerScores = currentPlayer ? usePlayerScores(currentPlayer.id) : [];
  const totalJudges = state.judges.length;
  const votedJudges = new Set(playerScores.map(s => s.judgeId)).size;

  const allPlayersScored = state.players.every(p => {
    const scores = state.scores.filter(s => s.playerId === p.id);
    return scores.length === state.judges.length;
  });

  const rankings = useAllRankings();

  const handleStartScoring = () => {
    if (state.players.length === 0 || state.judges.length === 0 || state.dimensions.length === 0) {
      alert('请先配置选手、评委和评分维度\nPlease configure players, judges and dimensions first');
      return;
    }
    setShowStartModal(true);
  };

  const selectFirstPlayer = (playerId: string) => {
    dispatch({ type: 'SET_CURRENT_PLAYER', playerId });
    dispatch({ type: 'SET_STATUS', status: 'scoring' });
    setShowStartModal(false);
  };

  const handleNextPlayer = () => {
    const currentIndex = state.players.findIndex(p => p.id === state.currentPlayerId);
    if (currentIndex >= 0 && currentIndex < state.players.length - 1) {
      dispatch({ type: 'SET_CURRENT_PLAYER', playerId: state.players[currentIndex + 1].id });
    } else {
      dispatch({ type: 'SET_STATUS', status: 'finished' });
      dispatch({ type: 'SET_CURRENT_PLAYER', playerId: null });
    }
  };

  const handleFinishAll = () => {
    if (confirm('确定结束全部评分吗？\nFinish all scoring?')) {
      dispatch({ type: 'SET_STATUS', status: 'finished' });
      dispatch({ type: 'SET_CURRENT_PLAYER', playerId: null });
    }
  };

  const handleResetFlow = () => {
    if (confirm('确定重置评分流程吗？所有评分数据将被清空。\nReset scoring flow? All scores will be cleared.')) {
      dispatch({ type: 'SET_STATE', payload: { ...state, scores: [], currentPlayerId: null, status: 'waiting', showingGroupId: null } });
    }
  };

  const currentPlayerGroup = currentPlayer?.groupId ? state.groups.find(g => g.id === currentPlayer.groupId) : null;

  return (
    <div className="space-y-6">
      {/* Event Info */}
      <div className="bg-white/5 rounded-xl border border-white/10 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">活动信息 / Event Info</h2>
          <button
            onClick={() => editing ? saveEvent() : setEditing(true)}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary/20 text-primary text-sm hover:bg-primary/30 transition-colors"
          >
            {editing ? <Save className="w-4 h-4" /> : <Edit2 className="w-4 h-4" />}
            {editing ? '保存 / Save' : '编辑 / Edit'}
          </button>
        </div>
        {editing ? (
          <div className="space-y-3">
            <input
              value={eventName}
              onChange={e => setEventName(e.target.value)}
              placeholder="活动名称 / Event Name"
              className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:outline-none focus:border-primary/50"
            />
            <input
              value={eventDesc}
              onChange={e => setEventDesc(e.target.value)}
              placeholder="活动描述 / Event Description"
              className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:outline-none focus:border-primary/50"
            />
          </div>
        ) : (
          <div>
            <h3 className="text-2xl font-bold">{state.eventName || '未设置活动名称 / Event name not set'}</h3>
            <p className="text-foreground/50 mt-1">{state.eventDescription || '未设置描述 / No description'}</p>
          </div>
        )}
      </div>

      {/* Flow Control */}
      <div className="bg-white/5 rounded-xl border border-white/10 p-6">
        <h2 className="text-lg font-semibold mb-4">流程控制 / Flow Control</h2>

        {state.status === 'waiting' && (
          <div className="text-center py-8">
            <div className="w-16 h-16 rounded-2xl bg-foreground/10 flex items-center justify-center mx-auto mb-4">
              <CircleDot className="w-8 h-8 text-foreground/50" />
            </div>
            <p className="text-foreground/50 mb-4">评分尚未开始 / Scoring has not started</p>
            <button
              onClick={handleStartScoring}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-success/20 text-success hover:bg-success/30 transition-colors mx-auto"
            >
              <Play className="w-4 h-4" />
              开始评分 / Start Scoring
            </button>
          </div>
        )}

        {state.status === 'scoring' && currentPlayer && (
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-lg bg-primary/5 border border-primary/20">
              <div>
                <div className="text-sm text-foreground/50 mb-1">当前评分选手 / Current Player</div>
                <div className="text-2xl font-bold">{currentPlayer.name}</div>
                {currentPlayer.description && <div className="text-sm text-foreground/40">{currentPlayer.description}</div>}
                {currentPlayerGroup && <div className="text-sm text-primary mt-1">{currentPlayerGroup.name}</div>}
              </div>
              <div className="text-right">
                <div className="text-sm text-foreground/50 mb-1">评分进度 / Progress</div>
                <div className="text-xl font-bold">{votedJudges}/{totalJudges}</div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={handleNextPlayer}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary/20 text-primary hover:bg-primary/30 transition-colors"
              >
                <SkipForward className="w-4 h-4" />
                {state.players.findIndex(p => p.id === state.currentPlayerId) < state.players.length - 1 ? '切换下一位选手 / Next Player' : '结束评分并显示排名 / Finish & Show Rankings'}
              </button>
              {currentPlayerGroup && (
                <>
                  <button
                    onClick={() => dispatch({ type: 'SET_SHOWING_GROUP', groupId: currentPlayerGroup.id })}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-warning/10 text-warning hover:bg-warning/20 transition-colors"
                  >
                    <Trophy className="w-4 h-4" />
                    显示本组成绩 / Show Group Summary
                  </button>
                  <button
                    onClick={() => dispatch({ type: 'SET_SHOWING_GROUP', groupId: null })}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
                  >
                    <Play className="w-4 h-4" />
                    继续评分 / Resume Scoring
                  </button>
                </>
              )}
              <button
                onClick={handleFinishAll}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-danger/10 text-danger hover:bg-danger/20 transition-colors"
              >
                <Square className="w-4 h-4" />
                立即结束 / Finish Now
              </button>
              <button
                onClick={handleResetFlow}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                重置流程 / Reset Flow
              </button>
              <button
                onClick={() => dispatch({ type: 'TOGGLE_HIDE_JUDGE_NAMES' })}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${state.hideJudgeNames ? 'bg-warning/10 text-warning hover:bg-warning/20' : 'bg-white/5 hover:bg-white/10'}`}
                title={state.hideJudgeNames ? '评委名字已隐藏 / Judge names hidden' : '点击隐藏评委名字 / Click to hide judge names'}
              >
                {state.hideJudgeNames ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                {state.hideJudgeNames ? '显示评委名字 / Show Names' : '隐藏评委名字 / Hide Names'}
              </button>
            </div>
          </div>
        )}

        {state.status === 'finished' && (
          <div className="text-center py-8">
            <div className="w-16 h-16 rounded-2xl bg-success/20 flex items-center justify-center mx-auto mb-4">
              <Trophy className="w-8 h-8 text-success" />
            </div>
            <p className="text-foreground/50 mb-4">评分已结束，大屏正在展示最终排名 / Scoring ended, displaying final rankings</p>
            <button
              onClick={handleResetFlow}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors mx-auto"
            >
              <RotateCcw className="w-4 h-4" />
              重新开始 / Restart
            </button>
          </div>
        )}
      </div>

      {/* Start Modal */}
      {showStartModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-background rounded-2xl border border-white/10 p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">选择第一位选手 / Select First Player</h3>
            <div className="space-y-2">
              {state.players.map((player, idx) => (
                <button
                  key={player.id}
                  onClick={() => selectFirstPlayer(player.id)}
                  className="w-full flex items-center gap-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 transition-colors text-left"
                >
                  <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-sm font-bold text-primary">
                    {idx + 1}
                  </div>
                  <div>
                    <div className="font-medium">{player.name}</div>
                    {player.description && <div className="text-xs text-foreground/40">{player.description}</div>}
                  </div>
                  <ChevronRight className="w-4 h-4 text-foreground/20 ml-auto" />
                </button>
              ))}
            </div>
            <button
              onClick={() => setShowStartModal(false)}
              className="mt-4 w-full py-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors text-sm"
            >
              取消 / Cancel
            </button>
          </div>
        </div>
      )}

      {/* Live Stats or Final Rankings */}
      {state.status === 'scoring' && currentPlayer && (
        <div className="bg-white/5 rounded-xl border border-white/10 p-6">
          <h2 className="text-lg font-semibold mb-4">
            {currentPlayer.name} · 实时评分 / Live Scoring
          </h2>
          {playerScores.length > 0 ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {state.judges.map((judge, idx) => {
                  const score = playerScores.find(s => s.judgeId === judge.id);
                  return (
                    <div key={judge.id} className={`p-4 rounded-xl border ${score ? 'bg-success/5 border-success/20' : 'bg-white/5 border-white/10'}`}>
                      <div className="text-sm text-foreground/50 mb-1">{state.hideJudgeNames ? `评委${idx + 1} / Judge ${idx + 1}` : judge.name}</div>
                      <div className={`text-2xl font-bold ${score ? 'text-success' : 'text-foreground/30'}`}>
                        {score ? score.total : '待评分 / Pending'}
                      </div>
                    </div>
                  );
                })}
              </div>
              {votedJudges > 0 && (
                <div className="flex items-center justify-between p-4 rounded-xl bg-primary/5 border border-primary/20">
                  <div className="text-sm text-foreground/50">当前平均分 / Current Average</div>
                  <div className="text-3xl font-bold text-primary">
                    {Math.round((playerScores.reduce((sum, s) => sum + s.total, 0) / playerScores.length) * 10) / 10}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <p className="text-foreground/50">暂无任何评委提交评分 / No scores submitted yet</p>
          )}
        </div>
      )}

      {state.status === 'finished' && rankings.length > 0 && (
        <div className="bg-white/5 rounded-xl border border-white/10 p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-warning" />
            最终排名 / Final Rankings
          </h2>
          <div className="space-y-3">
            {rankings.map((r, idx) => (
              <div key={r.playerId} className="flex items-center gap-4">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                  idx === 0 ? 'bg-warning/20 text-warning' :
                  idx === 1 ? 'bg-foreground/20 text-foreground' :
                  idx === 2 ? 'bg-primary/20 text-primary' :
                  'bg-white/10 text-foreground/50'
                }`}>
                  {idx + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium truncate">{r.name}</div>
                  <div className="h-2 rounded-full bg-white/10 mt-1 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        idx === 0 ? 'bg-warning' :
                        idx === 1 ? 'bg-foreground' :
                        idx === 2 ? 'bg-primary' :
                        'bg-white/30'
                      }`}
                      style={{ width: `${Math.min((r.average / 100) * 100, 100)}%` }}
                    />
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold">{r.average}</div>
                  <div className="text-xs text-foreground/40">{r.count} 票 / votes</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ================= Players Tab ================= */

function PlayersTab() {
  const { state, dispatch } = useScoring();
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [groupId, setGroupId] = useState<string>('');

  const resetForm = () => {
    setName('');
    setDesc('');
    setGroupId('');
    setAdding(false);
    setEditingId(null);
  };

  const save = () => {
    if (!name.trim()) return;
    const payload = {
      id: editingId || generateId(),
      name: name.trim(),
      description: desc.trim() || undefined,
      groupId: groupId || undefined,
    };
    if (editingId) {
      dispatch({ type: 'UPDATE_PLAYER', payload });
    } else {
      dispatch({ type: 'ADD_PLAYER', payload });
    }
    resetForm();
  };

  const startEdit = (player: typeof state.players[0]) => {
    setEditingId(player.id);
    setName(player.name);
    setDesc(player.description || '');
    setGroupId(player.groupId || '');
    setAdding(true);
  };

  const sortedGroups = [...state.groups].sort((a, b) => a.order - b.order);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">选手管理 / Player Management</h2>
        {!adding && (
          <button
            onClick={() => setAdding(true)}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary/20 text-primary text-sm hover:bg-primary/30 transition-colors"
          >
            <Plus className="w-4 h-4" />
            添加选手 / Add Player
          </button>
        )}
      </div>

      {adding && (
        <div className="bg-white/5 rounded-xl border border-white/10 p-4 space-y-3">
          <input
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="选手名称 / Player Name"
            className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:outline-none focus:border-primary/50"
          />
          <input
            value={desc}
            onChange={e => setDesc(e.target.value)}
            placeholder="描述（可选）/ Description (optional)"
            className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:outline-none focus:border-primary/50"
          />
          <select
            value={groupId}
            onChange={e => setGroupId(e.target.value)}
            className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:outline-none focus:border-primary/50 text-foreground"
          >
            <option value="">未分组 / Ungrouped</option>
            {sortedGroups.map(g => (
              <option key={g.id} value={g.id}>{g.name}</option>
            ))}
          </select>
          <div className="flex gap-2">
            <button onClick={save} className="px-4 py-2 rounded-lg bg-primary text-white text-sm hover:bg-primary-dark transition-colors">
              保存 / Save
            </button>
            <button onClick={resetForm} className="px-4 py-2 rounded-lg bg-white/5 text-sm hover:bg-white/10 transition-colors">
              取消 / Cancel
            </button>
          </div>
        </div>
      )}

      <div className="space-y-2">
        {state.players.map(player => {
          const pg = player.groupId ? state.groups.find(g => g.id === player.groupId) : null;
          return (
            <div key={player.id} className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10">
              <div>
                <div className="font-medium">{player.name}</div>
                {player.description && <div className="text-sm text-foreground/40">{player.description}</div>}
                {pg && <div className="text-xs text-primary mt-1">{pg.name}</div>}
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => startEdit(player)} className="p-2 rounded-lg hover:bg-white/10 transition-colors text-foreground/50">
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    if (confirm('确定删除此选手吗？\nDelete this player?')) dispatch({ type: 'DELETE_PLAYER', id: player.id });
                  }}
                  className="p-2 rounded-lg hover:bg-danger/10 transition-colors text-foreground/50 hover:text-danger"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
        {state.players.length === 0 && <p className="text-foreground/50 text-center py-8">暂无选手 / No players</p>}
      </div>
    </div>
  );
}

/* ================= Judges Tab ================= */

function JudgesTab() {
  const { state, dispatch } = useScoring();
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [showQR, setShowQR] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const resetForm = () => {
    setName('');
    setCode('');
    setAdding(false);
    setEditingId(null);
  };

  const save = () => {
    if (!name.trim() || !code.trim()) return;
    if (editingId) {
      dispatch({ type: 'UPDATE_JUDGE', payload: { id: editingId, name: name.trim(), code: code.trim().toUpperCase() } });
    } else {
      dispatch({ type: 'ADD_JUDGE', payload: { id: generateId(), name: name.trim(), code: code.trim().toUpperCase() } });
    }
    resetForm();
  };

  const startEdit = (judge: typeof state.judges[0]) => {
    setEditingId(judge.id);
    setName(judge.name);
    setCode(judge.code);
    setAdding(true);
  };

  const judgeUrl = (code: string) => {
    if (typeof window === 'undefined') return '';
    return `${window.location.origin}/judge?code=${code}`;
  };

  const copyUrl = (code: string) => {
    navigator.clipboard.writeText(judgeUrl(code));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">评委管理 / Judge Management</h2>
        {!adding && (
          <button
            onClick={() => setAdding(true)}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary/20 text-primary text-sm hover:bg-primary/30 transition-colors"
          >
            <Plus className="w-4 h-4" />
            添加评委 / Add Judge
          </button>
        )}
      </div>

      {adding && (
        <div className="bg-white/5 rounded-xl border border-white/10 p-4 space-y-3">
          <input
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="评委姓名 / Judge Name"
            className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:outline-none focus:border-primary/50"
          />
          <input
            value={code}
            onChange={e => setCode(e.target.value.toUpperCase())}
            placeholder="评委码（如 J001）/ Judge Code (e.g. J001)"
            className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:outline-none focus:border-primary/50"
          />
          <div className="flex gap-2">
            <button onClick={save} className="px-4 py-2 rounded-lg bg-primary text-white text-sm hover:bg-primary-dark transition-colors">
              保存 / Save
            </button>
            <button onClick={resetForm} className="px-4 py-2 rounded-lg bg-white/5 text-sm hover:bg-white/10 transition-colors">
              取消 / Cancel
            </button>
          </div>
        </div>
      )}

      <div className="space-y-2">
        {state.judges.map(judge => (
          <div key={judge.id} className="p-4 bg-white/5 rounded-xl border border-white/10">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-medium">{judge.name}</div>
                <div className="text-sm text-foreground/40 font-mono">{judge.code}</div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setShowQR(showQR === judge.id ? null : judge.id)}
                  className="p-2 rounded-lg hover:bg-white/10 transition-colors text-foreground/50"
                  title="二维码 / QR Code"
                >
                  <QrCode className="w-4 h-4" />
                </button>
                <button
                  onClick={() => copyUrl(judge.code)}
                  className="p-2 rounded-lg hover:bg-white/10 transition-colors text-foreground/50"
                  title="复制链接 / Copy Link"
                >
                  {copied ? <Check className="w-4 h-4 text-success" /> : <Copy className="w-4 h-4" />}
                </button>
                <button onClick={() => startEdit(judge)} className="p-2 rounded-lg hover:bg-white/10 transition-colors text-foreground/50">
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    if (confirm('确定删除此评委吗？\nDelete this judge?')) dispatch({ type: 'DELETE_JUDGE', id: judge.id });
                  }}
                  className="p-2 rounded-lg hover:bg-danger/10 transition-colors text-foreground/50 hover:text-danger"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            {showQR === judge.id && (
              <div className="mt-4 flex flex-col items-center p-4 bg-white rounded-xl">
                <QRCodeSVG value={judgeUrl(judge.code)} size={160} />
                <p className="text-black text-xs mt-2 font-mono">{judge.code}</p>
                <p className="text-black/50 text-xs mt-1">扫码进入评分 / Scan to enter scoring</p>
              </div>
            )}
          </div>
        ))}
        {state.judges.length === 0 && <p className="text-foreground/50 text-center py-8">暂无评委 / No judges</p>}
      </div>
    </div>
  );
}

/* ================= Dimensions Tab ================= */

function DimensionsTab() {
  const { state, dispatch } = useScoring();
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [maxScore, setMaxScore] = useState(100);
  const [weight, setWeight] = useState(1);

  const resetForm = () => {
    setName('');
    setMaxScore(100);
    setWeight(1);
    setAdding(false);
    setEditingId(null);
  };

  const save = () => {
    if (!name.trim()) return;
    const payload = {
      id: editingId || generateId(),
      name: name.trim(),
      maxScore,
      weight,
    };
    if (editingId) {
      dispatch({ type: 'UPDATE_DIMENSION', payload });
    } else {
      dispatch({ type: 'ADD_DIMENSION', payload });
    }
    resetForm();
  };

  const startEdit = (dim: typeof state.dimensions[0]) => {
    setEditingId(dim.id);
    setName(dim.name);
    setMaxScore(dim.maxScore);
    setWeight(dim.weight);
    setAdding(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">评分维度 / Scoring Dimensions</h2>
        {!adding && (
          <button
            onClick={() => setAdding(true)}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary/20 text-primary text-sm hover:bg-primary/30 transition-colors"
          >
            <Plus className="w-4 h-4" />
            添加维度 / Add Dimension
          </button>
        )}
      </div>

      {adding && (
        <div className="bg-white/5 rounded-xl border border-white/10 p-4 space-y-3">
          <input
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="维度名称（如：创意表现 / Creativity）"
            className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:outline-none focus:border-primary/50"
          />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-foreground/40 mb-1">满分 / Max Score</label>
              <input
                type="number"
                value={maxScore}
                onChange={e => setMaxScore(parseInt(e.target.value) || 0)}
                className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:outline-none focus:border-primary/50"
              />
            </div>
            <div>
              <label className="block text-xs text-foreground/40 mb-1">权重 / Weight</label>
              <input
                type="number"
                step={0.1}
                value={weight}
                onChange={e => setWeight(parseFloat(e.target.value) || 0)}
                className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:outline-none focus:border-primary/50"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={save} className="px-4 py-2 rounded-lg bg-primary text-white text-sm hover:bg-primary-dark transition-colors">
              保存 / Save
            </button>
            <button onClick={resetForm} className="px-4 py-2 rounded-lg bg-white/5 text-sm hover:bg-white/10 transition-colors">
              取消 / Cancel
            </button>
          </div>
        </div>
      )}

      <div className="space-y-2">
        {state.dimensions.map(dim => (
          <div key={dim.id} className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                <Star className="w-5 h-5 text-primary" />
              </div>
              <div>
                <div className="font-medium">{dim.name}</div>
                <div className="text-sm text-foreground/40">满分 {dim.maxScore} / Max {dim.maxScore} · 权重 {dim.weight} / Weight {dim.weight}</div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button onClick={() => startEdit(dim)} className="p-2 rounded-lg hover:bg-white/10 transition-colors text-foreground/50">
                <Edit2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  if (confirm('确定删除此维度吗？\nDelete this dimension?')) dispatch({ type: 'DELETE_DIMENSION', id: dim.id });
                }}
                className="p-2 rounded-lg hover:bg-danger/10 transition-colors text-foreground/50 hover:text-danger"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
        {state.dimensions.length === 0 && <p className="text-foreground/50 text-center py-8">暂无评分维度 / No dimensions</p>}
      </div>
    </div>
  );
}

/* ================= Groups Tab ================= */

function GroupsTab() {
  const { state, dispatch } = useScoring();
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [movePlayerId, setMovePlayerId] = useState<string | null>(null);
  const [moveTargetGroup, setMoveTargetGroup] = useState<string>('');

  const resetForm = () => {
    setName('');
    setAdding(false);
    setEditingId(null);
  };

  const save = () => {
    if (!name.trim()) return;
    if (editingId) {
      const existing = state.groups.find(g => g.id === editingId);
      if (existing) {
        dispatch({ type: 'UPDATE_GROUP', payload: { ...existing, name: name.trim() } });
      }
    } else {
      const maxOrder = state.groups.length > 0 ? Math.max(...state.groups.map(g => g.order)) : 0;
      dispatch({ type: 'ADD_GROUP', payload: { id: generateId(), name: name.trim(), order: maxOrder + 1 } });
    }
    resetForm();
  };

  const startEdit = (group: typeof state.groups[0]) => {
    setEditingId(group.id);
    setName(group.name);
    setAdding(true);
  };

  const moveGroup = (index: number, direction: 'up' | 'down') => {
    const sorted = [...state.groups].sort((a, b) => a.order - b.order);
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= sorted.length) return;
    const temp = sorted[index].order;
    sorted[index].order = sorted[newIndex].order;
    sorted[newIndex].order = temp;
    dispatch({ type: 'REORDER_GROUPS', payload: sorted });
  };

  const handleMovePlayer = () => {
    if (!movePlayerId) return;
    dispatch({ type: 'SET_PLAYER_GROUP', playerId: movePlayerId, groupId: moveTargetGroup || undefined });
    setMovePlayerId(null);
    setMoveTargetGroup('');
  };

  const sortedGroups = [...state.groups].sort((a, b) => a.order - b.order);
  const ungroupedPlayers = state.players.filter(p => !p.groupId);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">分组管理 / Group Management</h2>
        {!adding && (
          <button
            onClick={() => setAdding(true)}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary/20 text-primary text-sm hover:bg-primary/30 transition-colors"
          >
            <Plus className="w-4 h-4" />
            添加分组 / Add Group
          </button>
        )}
      </div>

      {adding && (
        <div className="bg-white/5 rounded-xl border border-white/10 p-4 space-y-3">
          <input
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="分组名称（如：第一组 / Group 1）"
            className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:outline-none focus:border-primary/50"
          />
          <div className="flex gap-2">
            <button onClick={save} className="px-4 py-2 rounded-lg bg-primary text-white text-sm hover:bg-primary-dark transition-colors">
              保存 / Save
            </button>
            <button onClick={resetForm} className="px-4 py-2 rounded-lg bg-white/5 text-sm hover:bg-white/10 transition-colors">
              取消 / Cancel
            </button>
          </div>
        </div>
      )}

      {/* Groups list */}
      <div className="space-y-4">
        {sortedGroups.map((group, idx) => {
          const groupPlayers = state.players.filter(p => p.groupId === group.id);
          return (
            <div key={group.id} className="bg-white/5 rounded-xl border border-white/10 p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-sm text-foreground/40 font-mono">#{group.order}</span>
                  <h3 className="text-lg font-semibold">{group.name}</h3>
                  <span className="text-xs text-foreground/40">({groupPlayers.length} 选手 / players)</span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => moveGroup(idx, 'up')}
                    disabled={idx === 0}
                    className="p-2 rounded-lg hover:bg-white/10 transition-colors text-foreground/50 disabled:opacity-30"
                    title="上移 / Move Up"
                  >
                    <ChevronUp className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => moveGroup(idx, 'down')}
                    disabled={idx === sortedGroups.length - 1}
                    className="p-2 rounded-lg hover:bg-white/10 transition-colors text-foreground/50 disabled:opacity-30"
                    title="下移 / Move Down"
                  >
                    <ChevronDown className="w-4 h-4" />
                  </button>
                  <button onClick={() => startEdit(group)} className="p-2 rounded-lg hover:bg-white/10 transition-colors text-foreground/50">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      if (confirm('确定删除此分组吗？组内选手将变为未分组。\nDelete this group? Players will become ungrouped.')) {
                        dispatch({ type: 'DELETE_GROUP', id: group.id });
                      }
                    }}
                    className="p-2 rounded-lg hover:bg-danger/10 transition-colors text-foreground/50 hover:text-danger"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Players in group */}
              {groupPlayers.length > 0 && (
                <div className="mt-3 space-y-2">
                  {groupPlayers.map(player => (
                    <div key={player.id} className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/5">
                      <div className="font-medium text-sm">{player.name}</div>
                      <button
                        onClick={() => dispatch({ type: 'SET_PLAYER_GROUP', playerId: player.id, groupId: undefined })}
                        className="text-xs text-foreground/40 hover:text-danger transition-colors"
                      >
                        移出 / Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
        {sortedGroups.length === 0 && <p className="text-foreground/50 text-center py-8">暂无分组 / No groups</p>}
      </div>

      {/* Ungrouped players */}
      <div className="bg-white/5 rounded-xl border border-white/10 p-4">
        <h3 className="text-md font-semibold mb-3">未分组选手 / Ungrouped Players ({ungroupedPlayers.length})</h3>
        {ungroupedPlayers.length === 0 ? (
          <p className="text-foreground/50 text-sm">所有选手已分组 / All players are grouped</p>
        ) : (
          <div className="space-y-2">
            {ungroupedPlayers.map(player => (
              <div key={player.id} className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/5">
                <div className="font-medium text-sm">{player.name}</div>
                <div className="flex items-center gap-2">
                  {movePlayerId === player.id ? (
                    <>
                      <select
                        value={moveTargetGroup}
                        onChange={e => setMoveTargetGroup(e.target.value)}
                        className="px-2 py-1 rounded bg-white/5 border border-white/10 text-sm text-foreground"
                      >
                        <option value="">选择分组 / Select Group</option>
                        {sortedGroups.map(g => (
                          <option key={g.id} value={g.id}>{g.name}</option>
                        ))}
                      </select>
                      <button
                        onClick={handleMovePlayer}
                        disabled={!moveTargetGroup}
                        className="px-2 py-1 rounded bg-primary/20 text-primary text-xs hover:bg-primary/30 transition-colors disabled:opacity-40"
                      >
                        确认 / OK
                      </button>
                      <button
                        onClick={() => { setMovePlayerId(null); setMoveTargetGroup(''); }}
                        className="px-2 py-1 rounded bg-white/5 text-xs hover:bg-white/10 transition-colors"
                      >
                        取消 / Cancel
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => setMovePlayerId(player.id)}
                      className="text-xs text-primary hover:text-primary/80 transition-colors"
                    >
                      分配到组 / Assign to Group
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ================= Summary Tab ================= */

function SummaryTab() {
  const { state } = useScoring();
  const [selectedGroupId, setSelectedGroupId] = useState<string>('');
  const allRankings = useAllRankings();
  const groupRankings = useGroupRankings(selectedGroupId || null);

  const rankings = selectedGroupId ? groupRankings : allRankings;

  const chartData = rankings.map((r, idx) => ({
    name: r.name,
    score: r.average,
    rank: idx + 1,
  }));

  const barColors = ['#ffcc00', '#e8e8f0', '#00d9ff', '#002FA7', '#002FA7', '#002FA7'];

  const sortedGroups = [...state.groups].sort((a, b) => a.order - b.order);

  return (
    <div className="space-y-8">
      <div className="text-center py-6">
        <h2 className="text-3xl font-bold glow-text">{state.eventName || '活动名称未设置 / Event name not set'}</h2>
        <p className="text-foreground/50 mt-2 text-sm tracking-widest">成绩总览 / SUMMARY</p>
      </div>

      {/* Group filter */}
      {sortedGroups.length > 0 && (
        <div className="flex justify-center">
          <select
            value={selectedGroupId}
            onChange={e => setSelectedGroupId(e.target.value)}
            className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-foreground focus:outline-none focus:border-primary/50"
          >
            <option value="">全部 / All Groups</option>
            {sortedGroups.map(g => (
              <option key={g.id} value={g.id}>{g.name}</option>
            ))}
          </select>
        </div>
      )}

      {rankings.length === 0 ? (
        <div className="text-center py-20">
          <BarChart3 className="w-16 h-16 text-foreground/20 mx-auto mb-4" />
          <p className="text-foreground/50 text-lg">暂无评分数据 / No scoring data</p>
        </div>
      ) : (
        <>
          {/* Ranking Bar Chart */}
          <div className="bg-white/[0.03] rounded-2xl border border-white/[0.08] p-6 glow-border">
            <h3 className="text-lg font-semibold mb-6 flex items-center gap-2 text-accent">
              <Medal className="w-5 h-5" />
              排名柱状图 / Ranking Chart
            </h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 30 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis
                    dataKey="name"
                    stroke="rgba(255,255,255,0.3)"
                    fontSize={12}
                    angle={-20}
                    textAnchor="end"
                  />
                  <YAxis stroke="rgba(255,255,255,0.3)" fontSize={12} domain={[0, 100]} />
                  <Tooltip
                    contentStyle={{
                      background: '#0a0a1a',
                      border: '1px solid rgba(0,47,167,0.5)',
                      borderRadius: '12px',
                      color: '#e8e8f0',
                    }}
                    formatter={(value) => [`${value} 分 / pts`, '平均分 / Average']}
                  />
                  <Bar dataKey="score" radius={[8, 8, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={barColors[index % barColors.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Detail Table */}
          <div className="bg-white/[0.03] rounded-2xl border border-white/[0.08] p-6 glow-border overflow-x-auto">
            <h3 className="text-lg font-semibold mb-6 flex items-center gap-2 text-accent">
              <BarChart3 className="w-5 h-5" />
              详细评分 / Detail Scores
            </h3>
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="py-4 px-4 text-sm font-medium text-foreground/50">排名 / Rank</th>
                  <th className="py-4 px-4 text-sm font-medium text-foreground/50">选手 / Player</th>
                  {state.judges.map((judge, idx) => (
                    <th key={judge.id} className="py-4 px-4 text-sm font-medium text-foreground/50 text-center">
                      {state.hideJudgeNames ? `评委${idx + 1} / J${idx + 1}` : judge.name}
                    </th>
                  ))}
                  <th className="py-4 px-4 text-sm font-medium text-foreground/50 text-center">平均分 / Avg</th>
                </tr>
              </thead>
              <tbody>
                {rankings.map((r, idx) => {
                  const playerScores = state.scores.filter(s => s.playerId === r.playerId);
                  return (
                    <tr key={r.playerId} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                      <td className="py-5 px-4">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold ${
                          idx === 0 ? 'bg-warning/20 text-warning glow-border' :
                          idx === 1 ? 'bg-foreground/20 text-foreground glow-border' :
                          idx === 2 ? 'bg-accent/20 text-accent glow-accent' :
                          'bg-white/5 text-foreground/50'
                        }`}>
                          {idx + 1}
                        </div>
                      </td>
                      <td className="py-5 px-4">
                        <div className="font-bold text-lg">{r.name}</div>
                        {r.description && <div className="text-sm text-foreground/40">{r.description}</div>}
                      </td>
                      {state.judges.map(judge => {
                        const score = playerScores.find(s => s.judgeId === judge.id);
                        return (
                          <td key={judge.id} className="py-5 px-4 text-center">
                            <div className={`text-xl font-bold ${score ? 'text-foreground' : 'text-foreground/20'}`}>
                              {score ? score.total : '—'}
                            </div>
                          </td>
                        );
                      })}
                      <td className="py-5 px-4 text-center">
                        <div className={`text-2xl font-bold ${
                          idx === 0 ? 'text-warning glow-text' :
                          idx === 1 ? 'text-foreground glow-text' :
                          idx === 2 ? 'text-accent glow-text' :
                          'text-foreground/80'
                        }`}>
                          {r.average}
                        </div>
                        <div className="text-xs text-foreground/40 mt-1">{r.count} 票 / votes</div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      {state.status !== 'finished' && rankings.length > 0 && (
        <div className="text-center py-4">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-warning/10 border border-warning/20 text-warning text-sm">
            <CircleDot className="w-4 h-4" />
            <span>评分进行中，数据尚未最终确定 / Scoring in progress, data not final</span>
          </div>
        </div>
      )}
    </div>
  );
}
