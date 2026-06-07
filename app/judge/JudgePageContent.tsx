'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';

import { useScoring, useCurrentPlayer, calculateTotal } from '../lib/context';
import { i18n } from '../lib/i18n';
import { ArrowLeft, Send, User, LogOut } from 'lucide-react';

export default function JudgePageContent() {
  const searchParams = useSearchParams();
  const { state, dispatch } = useScoring();
  const currentPlayer = useCurrentPlayer();

  const [judgeCode, setJudgeCode] = useState('');
  const [judgeId, setJudgeId] = useState<string | null>(null);
  const [dimensionScores, setDimensionScores] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const code = searchParams.get('code');
    if (code) setJudgeCode(code);
  }, [searchParams]);

  useEffect(() => {
    const saved = localStorage.getItem('judge-session');
    if (saved) {
      const j = state.judges.find(j => j.id === saved);
      if (j) setJudgeId(j.id);
    }
  }, [state.judges]);

  useEffect(() => {
    setSubmitted(false);
    setDimensionScores({});
    setError('');
  }, [currentPlayer?.id]);

  const handleLogin = useCallback(() => {
    const judge = state.judges.find(j => j.code === judgeCode.trim());
    if (judge) {
      setJudgeId(judge.id);
      localStorage.setItem('judge-session', judge.id);
      setError('');
    } else {
      setError(i18n.judge.login.error);
    }
  }, [judgeCode, state.judges]);

  const judge = judgeId ? state.judges.find(j => j.id === judgeId) : null;

  const handleScoreChange = (dimId: string, value: number) => {
    setDimensionScores(prev => ({ ...prev, [dimId]: value }));
  };

  const handleSubmit = () => {
    if (!judgeId || !currentPlayer) return;
    const dims = state.dimensions;
    if (dims.some(d => !(dimensionScores[d.id] >= 0))) {
      setError(i18n.judge.scoringForm.error);
      return;
    }
    const total = calculateTotal(dimensionScores, dims);
    dispatch({
      type: 'SUBMIT_SCORE',
      payload: {
        id: Math.random().toString(36).slice(2),
        judgeId,
        playerId: currentPlayer.id,
        dimensionScores: { ...dimensionScores },
        total,
        createdAt: Date.now(),
      },
    });
    setSubmitted(true);
    setError('');
  };

  const hasScoredCurrent = () => {
    if (!judgeId || !currentPlayer) return false;
    return state.scores.some(s => s.judgeId === judgeId && s.playerId === currentPlayer.id);
  };

  const handleLogout = () => {
    localStorage.removeItem('judge-session');
    setJudgeId(null);
    setJudgeCode('');
    setSubmitted(false);
    setDimensionScores({});
    setError('');
  };

  if (!judgeId) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="w-full max-w-sm bg-white rounded-xl shadow p-6">
          <a href="/" className="inline-flex items-center gap-1 text-gray-500 hover:text-gray-800 mb-6 transition-colors text-sm">
            <ArrowLeft className="w-4 h-4" />
            {i18n.judge.backHome}
          </a>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">{i18n.judge.login.title}</h1>
          <p className="text-gray-400 text-sm mb-6">{i18n.judge.login.hint}</p>
          <div className="space-y-3">
            <input
              type="text"
              value={judgeCode}
              onChange={e => setJudgeCode(e.target.value.toUpperCase())}
              onKeyDown={e => e.key === 'Enter' && handleLogin()}
              placeholder={i18n.judge.login.placeholder}
              className="w-full px-4 py-3 rounded-lg border border-gray-200 text-center text-lg tracking-widest text-black placeholder:text-gray-300 focus:outline-none focus:border-blue-500 transition-colors"
            />
            {error && <div className="text-red-500 text-sm text-center">{error}</div>}
            <button
              onClick={handleLogin}
              disabled={!judgeCode.trim()}
              className="w-full py-3 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              {i18n.judge.login.button}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (state.status === 'waiting') {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
        <div className="text-center">
          <p className="text-xl text-gray-600 mb-2">{i18n.judge.waiting.title}</p>
          <div className="inline-flex items-center gap-2 text-gray-400 text-sm">
            <User className="w-4 h-4" />
            <span>{i18n.judge.waiting.judgeLabel}：{state.hideJudgeNames ? '***' : judge?.name}</span>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="mt-8 inline-flex items-center gap-1 text-gray-400 hover:text-red-500 text-sm transition-colors"
        >
          <LogOut className="w-4 h-4" />
          {i18n.judge.logout}
        </button>
      </div>
    );
  }

  if (state.status === 'finished') {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
        <div className="text-center">
          <p className="text-xl text-gray-600 mb-2">{i18n.judge.finished.title}</p>
          <div className="inline-flex items-center gap-2 text-gray-400 text-sm">
            <User className="w-4 h-4" />
            <span>{i18n.judge.finished.judgeLabel}：{state.hideJudgeNames ? '***' : judge?.name}</span>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="mt-8 inline-flex items-center gap-1 text-gray-400 hover:text-red-500 text-sm transition-colors"
        >
          <LogOut className="w-4 h-4" />
          {i18n.judge.logout}
        </button>
      </div>
    );
  }

  if (!currentPlayer) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
        <div className="text-center">
          <p className="text-xl text-gray-600 mb-2">{i18n.judge.waitingPlayer.title}</p>
          <div className="inline-flex items-center gap-2 text-gray-400 text-sm">
            <User className="w-4 h-4" />
            <span>{i18n.judge.waitingPlayer.judgeLabel}：{state.hideJudgeNames ? '***' : judge?.name}</span>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="mt-8 inline-flex items-center gap-1 text-gray-400 hover:text-red-500 text-sm transition-colors"
        >
          <LogOut className="w-4 h-4" />
          {i18n.judge.logout}
        </button>
      </div>
    );
  }

  const roundDimensions = state.dimensions;
  const alreadyScored = hasScoredCurrent();
  const allFilled = roundDimensions.every(d => dimensionScores[d.id] >= 0);
  const currentTotal = allFilled ? calculateTotal(dimensionScores, roundDimensions) : 0;

  if (submitted || alreadyScored) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
        <div className="text-center">
          <p className="text-xl text-green-600 font-medium mb-2">{i18n.judge.submitted.title}</p>
          <p className="text-gray-500 mb-1">{i18n.judge.submitted.message(currentPlayer.name)}</p>
          <p className="text-gray-400 text-sm">{i18n.judge.submitted.waitNext}</p>
        </div>
        <button
          onClick={handleLogout}
          className="mt-8 inline-flex items-center gap-1 text-gray-400 hover:text-red-500 text-sm transition-colors"
        >
          <LogOut className="w-4 h-4" />
          {i18n.judge.logout}
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200 px-4 py-3">
        <div className="max-w-lg mx-auto flex items-center justify-between">
          <a href="/" className="text-gray-500 hover:text-gray-800 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </a>
          <div className="text-center">
            <div className="text-base font-semibold text-gray-900">{currentPlayer.name}</div>
          </div>
          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-1 text-gray-400 hover:text-red-500 text-xs transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            {i18n.judge.exit}
          </button>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 py-6">
        {currentPlayer.description && (
          <p className="text-sm text-gray-500 mb-4 text-center">{currentPlayer.description}</p>
        )}

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-6">
          <p className="text-sm text-yellow-700 text-center">
            {i18n.judge.scoringForm.warning}
          </p>
        </div>

        <div className="space-y-4">
          {roundDimensions.map(dim => {
            const score = dimensionScores[dim.id] || 0;
            return (
              <div key={dim.id} className="bg-white rounded-xl border border-gray-200 p-4">
                <div className="flex items-center justify-between mb-3">
                  <label className="font-medium text-gray-800">{dim.name}</label>
                  <span className="text-xs text-gray-400">{i18n.judge.scoringForm.maxScore(dim.maxScore)}</span>
                </div>
                <input
                  type="number"
                  min={0}
                  max={dim.maxScore}
                  step={1}
                  value={score || ''}
                  onChange={e => handleScoreChange(dim.id, parseInt(e.target.value) || 0)}
                  className="w-full px-4 py-3 rounded-lg border border-gray-200 text-center text-2xl font-bold text-gray-900 focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>
            );
          })}

          {allFilled && (
            <div className="text-center py-3 bg-blue-50 rounded-xl border border-blue-100">
              <div className="text-sm text-blue-600 mb-1">{i18n.judge.scoringForm.total}</div>
              <div className="text-4xl font-bold text-blue-700">{currentTotal}</div>
            </div>
          )}

          {error && (
            <div className="text-red-500 text-sm text-center">{error}</div>
          )}

          <button
            onClick={handleSubmit}
            disabled={!allFilled}
            className="w-full py-3 rounded-lg bg-blue-600 text-white font-medium text-lg hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
          >
            <Send className="w-5 h-5" />
            {i18n.judge.scoringForm.submit}
          </button>
        </div>
      </div>
    </div>
  );
}
