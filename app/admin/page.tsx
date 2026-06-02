'use client';

import { useState } from 'react';

import { QRCodeSVG } from 'qrcode.react';
import { useScoring, useCurrentPlayer, usePlayerScores, calculateTotal, useAllRankings } from '../lib/context';
import { generateId } from '../lib/store';
import {
  ArrowLeft, LayoutDashboard, Users, UserCheck, Sliders,
  Plus, Trash2, Edit2, Save, X, Play, Square, Trophy,
  QrCode, Copy, Check, Star, ChevronRight, SkipForward, RotateCcw,
  BarChart3, CircleDot, Medal
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

type TabType = 'overview' | 'summary' | 'players' | 'judges' | 'dimensions';

export default function AdminPage() {
  const { state, dispatch } = useScoring();
  const [activeTab, setActiveTab] = useState<TabType>('overview');

  const tabs: { key: TabType; label: string; icon: React.ReactNode }[] = [
    { key: 'overview', label: '概览控制', icon: <LayoutDashboard className="w-4 h-4" /> },
    { key: 'summary', label: '成绩总览', icon: <BarChart3 className="w-4 h-4" /> },
    { key: 'players', label: '选手', icon: <Users className="w-4 h-4" /> },
    { key: 'judges', label: '评委', icon: <UserCheck className="w-4 h-4" /> },
    { key: 'dimensions', label: '评分维度', icon: <Sliders className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-white/5 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <a href="/" className="inline-flex items-center gap-1 text-foreground/50 hover:text-foreground transition-colors">
              <ArrowLeft className="w-4 h-4" />
            </a>
            <h1 className="text-xl font-bold">管理后台</h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                if (confirm('确定加载演示数据吗？当前数据将被覆盖。')) {
                  dispatch({ type: 'LOAD_DEMO' });
                }
              }}
              className="px-3 py-1.5 rounded-lg bg-white/5 text-sm hover:bg-white/10 transition-colors"
            >
              加载演示数据
            </button>
            <button
              onClick={() => {
                if (confirm('确定重置所有数据吗？此操作不可撤销。')) {
                  dispatch({ type: 'RESET_ALL' });
                }
              }}
              className="px-3 py-1.5 rounded-lg bg-danger/10 text-danger text-sm hover:bg-danger/20 transition-colors"
            >
              重置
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
      alert('请先配置选手、评委和评分维度');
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
    if (confirm('确定结束全部评分吗？')) {
      dispatch({ type: 'SET_STATUS', status: 'finished' });
      dispatch({ type: 'SET_CURRENT_PLAYER', playerId: null });
    }
  };

  const handleResetFlow = () => {
    if (confirm('确定重置评分流程吗？所有评分数据将被清空。')) {
      dispatch({ type: 'SET_STATE', payload: { ...state, scores: [], currentPlayerId: null, status: 'waiting' } });
    }
  };

  return (
    <div className="space-y-6">
      {/* Event Info */}
      <div className="bg-white/5 rounded-xl border border-white/10 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">活动信息</h2>
          <button
            onClick={() => editing ? saveEvent() : setEditing(true)}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary/20 text-primary text-sm hover:bg-primary/30 transition-colors"
          >
            {editing ? <Save className="w-4 h-4" /> : <Edit2 className="w-4 h-4" />}
            {editing ? '保存' : '编辑'}
          </button>
        </div>
        {editing ? (
          <div className="space-y-3">
            <input
              value={eventName}
              onChange={e => setEventName(e.target.value)}
              placeholder="活动名称"
              className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:outline-none focus:border-primary/50"
            />
            <input
              value={eventDesc}
              onChange={e => setEventDesc(e.target.value)}
              placeholder="活动描述"
              className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:outline-none focus:border-primary/50"
            />
          </div>
        ) : (
          <div>
            <h3 className="text-2xl font-bold">{state.eventName || '未设置活动名称'}</h3>
            <p className="text-foreground/50 mt-1">{state.eventDescription || '未设置描述'}</p>
          </div>
        )}
      </div>

      {/* Flow Control */}
      <div className="bg-white/5 rounded-xl border border-white/10 p-6">
        <h2 className="text-lg font-semibold mb-4">流程控制</h2>

        {state.status === 'waiting' && (
          <div className="text-center py-8">
            <div className="w-16 h-16 rounded-2xl bg-foreground/10 flex items-center justify-center mx-auto mb-4">
              <CircleDot className="w-8 h-8 text-foreground/50" />
            </div>
            <p className="text-foreground/50 mb-4">评分尚未开始</p>
            <button
              onClick={handleStartScoring}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-success/20 text-success hover:bg-success/30 transition-colors mx-auto"
            >
              <Play className="w-4 h-4" />
              开始评分
            </button>
          </div>
        )}

        {state.status === 'scoring' && currentPlayer && (
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-lg bg-primary/5 border border-primary/20">
              <div>
                <div className="text-sm text-foreground/50 mb-1">当前评分选手</div>
                <div className="text-2xl font-bold">{currentPlayer.name}</div>
                {currentPlayer.description && <div className="text-sm text-foreground/40">{currentPlayer.description}</div>}
              </div>
              <div className="text-right">
                <div className="text-sm text-foreground/50 mb-1">评分进度</div>
                <div className="text-xl font-bold">{votedJudges}/{totalJudges}</div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={handleNextPlayer}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary/20 text-primary hover:bg-primary/30 transition-colors"
              >
                <SkipForward className="w-4 h-4" />
                {state.players.findIndex(p => p.id === state.currentPlayerId) < state.players.length - 1 ? '切换下一位选手' : '结束评分并显示排名'}
              </button>
              <button
                onClick={handleFinishAll}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-danger/10 text-danger hover:bg-danger/20 transition-colors"
              >
                <Square className="w-4 h-4" />
                立即结束
              </button>
              <button
                onClick={handleResetFlow}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                重置流程
              </button>
            </div>
          </div>
        )}

        {state.status === 'finished' && (
          <div className="text-center py-8">
            <div className="w-16 h-16 rounded-2xl bg-success/20 flex items-center justify-center mx-auto mb-4">
              <Trophy className="w-8 h-8 text-success" />
            </div>
            <p className="text-foreground/50 mb-4">评分已结束，大屏正在展示最终排名</p>
            <button
              onClick={handleResetFlow}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors mx-auto"
            >
              <RotateCcw className="w-4 h-4" />
              重新开始
            </button>
          </div>
        )}
      </div>

      {/* Start Modal */}
      {showStartModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-background rounded-2xl border border-white/10 p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">选择第一位选手</h3>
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
              取消
            </button>
          </div>
        </div>
      )}

      {/* Live Stats or Final Rankings */}
      {state.status === 'scoring' && currentPlayer && (
        <div className="bg-white/5 rounded-xl border border-white/10 p-6">
          <h2 className="text-lg font-semibold mb-4">
            {currentPlayer.name} · 实时评分
          </h2>
          {playerScores.length > 0 ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {state.judges.map(judge => {
                  const score = playerScores.find(s => s.judgeId === judge.id);
                  return (
                    <div key={judge.id} className={`p-4 rounded-xl border ${score ? 'bg-success/5 border-success/20' : 'bg-white/5 border-white/10'}`}>
                      <div className="text-sm text-foreground/50 mb-1">{judge.name}</div>
                      <div className={`text-2xl font-bold ${score ? 'text-success' : 'text-foreground/30'}`}>
                        {score ? score.total : '待评分'}
                      </div>
                    </div>
                  );
                })}
              </div>
              {votedJudges > 0 && (
                <div className="flex items-center justify-between p-4 rounded-xl bg-primary/5 border border-primary/20">
                  <div className="text-sm text-foreground/50">当前平均分</div>
                  <div className="text-3xl font-bold text-primary">
                    {Math.round((playerScores.reduce((sum, s) => sum + s.total, 0) / playerScores.length) * 10) / 10}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <p className="text-foreground/50">暂无任何评委提交评分</p>
          )}
        </div>
      )}

      {state.status === 'finished' && rankings.length > 0 && (
        <div className="bg-white/5 rounded-xl border border-white/10 p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-warning" />
            最终排名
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
                  <div className="text-xs text-foreground/40">{r.count}票</div>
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

  const resetForm = () => {
    setName('');
    setDesc('');
    setAdding(false);
    setEditingId(null);
  };

  const save = () => {
    if (!name.trim()) return;
    if (editingId) {
      dispatch({ type: 'UPDATE_PLAYER', payload: { id: editingId, name: name.trim(), description: desc.trim() || undefined } });
    } else {
      dispatch({ type: 'ADD_PLAYER', payload: { id: generateId(), name: name.trim(), description: desc.trim() || undefined } });
    }
    resetForm();
  };

  const startEdit = (player: typeof state.players[0]) => {
    setEditingId(player.id);
    setName(player.name);
    setDesc(player.description || '');
    setAdding(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">选手管理</h2>
        {!adding && (
          <button
            onClick={() => setAdding(true)}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary/20 text-primary text-sm hover:bg-primary/30 transition-colors"
          >
            <Plus className="w-4 h-4" />
            添加选手
          </button>
        )}
      </div>

      {adding && (
        <div className="bg-white/5 rounded-xl border border-white/10 p-4 space-y-3">
          <input
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="选手名称"
            className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:outline-none focus:border-primary/50"
          />
          <input
            value={desc}
            onChange={e => setDesc(e.target.value)}
            placeholder="描述（可选）"
            className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:outline-none focus:border-primary/50"
          />
          <div className="flex gap-2">
            <button onClick={save} className="px-4 py-2 rounded-lg bg-primary text-white text-sm hover:bg-primary-dark transition-colors">
              保存
            </button>
            <button onClick={resetForm} className="px-4 py-2 rounded-lg bg-white/5 text-sm hover:bg-white/10 transition-colors">
              取消
            </button>
          </div>
        </div>
      )}

      <div className="space-y-2">
        {state.players.map(player => (
          <div key={player.id} className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10">
            <div>
              <div className="font-medium">{player.name}</div>
              {player.description && <div className="text-sm text-foreground/40">{player.description}</div>}
            </div>
            <div className="flex items-center gap-1">
              <button onClick={() => startEdit(player)} className="p-2 rounded-lg hover:bg-white/10 transition-colors text-foreground/50">
                <Edit2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  if (confirm('确定删除此选手吗？')) dispatch({ type: 'DELETE_PLAYER', id: player.id });
                }}
                className="p-2 rounded-lg hover:bg-danger/10 transition-colors text-foreground/50 hover:text-danger"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
        {state.players.length === 0 && <p className="text-foreground/50 text-center py-8">暂无选手</p>}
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
        <h2 className="text-lg font-semibold">评委管理</h2>
        {!adding && (
          <button
            onClick={() => setAdding(true)}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary/20 text-primary text-sm hover:bg-primary/30 transition-colors"
          >
            <Plus className="w-4 h-4" />
            添加评委
          </button>
        )}
      </div>

      {adding && (
        <div className="bg-white/5 rounded-xl border border-white/10 p-4 space-y-3">
          <input
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="评委姓名"
            className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:outline-none focus:border-primary/50"
          />
          <input
            value={code}
            onChange={e => setCode(e.target.value.toUpperCase())}
            placeholder="评委码（如 J001）"
            className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:outline-none focus:border-primary/50"
          />
          <div className="flex gap-2">
            <button onClick={save} className="px-4 py-2 rounded-lg bg-primary text-white text-sm hover:bg-primary-dark transition-colors">
              保存
            </button>
            <button onClick={resetForm} className="px-4 py-2 rounded-lg bg-white/5 text-sm hover:bg-white/10 transition-colors">
              取消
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
                  title="二维码"
                >
                  <QrCode className="w-4 h-4" />
                </button>
                <button
                  onClick={() => copyUrl(judge.code)}
                  className="p-2 rounded-lg hover:bg-white/10 transition-colors text-foreground/50"
                  title="复制链接"
                >
                  {copied ? <Check className="w-4 h-4 text-success" /> : <Copy className="w-4 h-4" />}
                </button>
                <button onClick={() => startEdit(judge)} className="p-2 rounded-lg hover:bg-white/10 transition-colors text-foreground/50">
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    if (confirm('确定删除此评委吗？')) dispatch({ type: 'DELETE_JUDGE', id: judge.id });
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
                <p className="text-black/50 text-xs mt-1">扫码进入评分</p>
              </div>
            )}
          </div>
        ))}
        {state.judges.length === 0 && <p className="text-foreground/50 text-center py-8">暂无评委</p>}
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
        <h2 className="text-lg font-semibold">评分维度</h2>
        {!adding && (
          <button
            onClick={() => setAdding(true)}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary/20 text-primary text-sm hover:bg-primary/30 transition-colors"
          >
            <Plus className="w-4 h-4" />
            添加维度
          </button>
        )}
      </div>

      {adding && (
        <div className="bg-white/5 rounded-xl border border-white/10 p-4 space-y-3">
          <input
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="维度名称（如：创意表现）"
            className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:outline-none focus:border-primary/50"
          />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-foreground/40 mb-1">满分</label>
              <input
                type="number"
                value={maxScore}
                onChange={e => setMaxScore(parseInt(e.target.value) || 0)}
                className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:outline-none focus:border-primary/50"
              />
            </div>
            <div>
              <label className="block text-xs text-foreground/40 mb-1">权重</label>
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
              保存
            </button>
            <button onClick={resetForm} className="px-4 py-2 rounded-lg bg-white/5 text-sm hover:bg-white/10 transition-colors">
              取消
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
                <div className="text-sm text-foreground/40">满分 {dim.maxScore} · 权重 {dim.weight}</div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button onClick={() => startEdit(dim)} className="p-2 rounded-lg hover:bg-white/10 transition-colors text-foreground/50">
                <Edit2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  if (confirm('确定删除此维度吗？')) dispatch({ type: 'DELETE_DIMENSION', id: dim.id });
                }}
                className="p-2 rounded-lg hover:bg-danger/10 transition-colors text-foreground/50 hover:text-danger"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
        {state.dimensions.length === 0 && <p className="text-foreground/50 text-center py-8">暂无评分维度</p>}
      </div>
    </div>
  );
}

/* ================= Summary Tab ================= */

function SummaryTab() {
  const { state } = useScoring();
  const rankings = useAllRankings();

  const chartData = rankings.map((r, idx) => ({
    name: r.name,
    score: r.average,
    rank: idx + 1,
  }));

  const barColors = ['#ffcc00', '#e8e8f0', '#00d9ff', '#002FA7', '#002FA7', '#002FA7'];

  return (
    <div className="space-y-8">
      <div className="text-center py-6">
        <h2 className="text-3xl font-bold glow-text">{state.eventName || '活动名称未设置'}</h2>
        <p className="text-foreground/50 mt-2 text-sm tracking-widest">成绩总览 / SUMMARY</p>
      </div>

      {rankings.length === 0 ? (
        <div className="text-center py-20">
          <BarChart3 className="w-16 h-16 text-foreground/20 mx-auto mb-4" />
          <p className="text-foreground/50 text-lg">暂无评分数据</p>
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
                    formatter={(value) => [`${value} 分`, '平均分']}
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
                  <th className="py-4 px-4 text-sm font-medium text-foreground/50">排名</th>
                  <th className="py-4 px-4 text-sm font-medium text-foreground/50">选手</th>
                  {state.judges.map(judge => (
                    <th key={judge.id} className="py-4 px-4 text-sm font-medium text-foreground/50 text-center">
                      {judge.name}
                    </th>
                  ))}
                  <th className="py-4 px-4 text-sm font-medium text-foreground/50 text-center">平均分</th>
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
                        <div className="text-xs text-foreground/40 mt-1">{r.count} 票</div>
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
            <span>评分进行中，数据尚未最终确定</span>
          </div>
        </div>
      )}
    </div>
  );
}
