'use client';

import { useEffect, useState } from 'react';

import { useScoring, useCurrentPlayer, useAllRankings, useGroupRankings } from '../lib/context';
import { i18n } from '../lib/i18n';
import { Trophy, Timer, TrendingUp, User, Star } from 'lucide-react';

export default function DisplayPage() {
  const { state } = useScoring();
  const currentPlayer = useCurrentPlayer();
  const rankings = useAllRankings();
  const groupRankings = useGroupRankings(state.showingGroupId);
  const [animateKey, setAnimateKey] = useState(0);

  useEffect(() => {
    setAnimateKey(k => k + 1);
  }, [state.scores.length]);

  const playerScores = currentPlayer ? state.scores.filter(s => s.playerId === currentPlayer.id) : [];
  const votedCount = new Set(playerScores.map(s => s.judgeId)).size;
  const average = playerScores.length > 0
    ? Math.round((playerScores.reduce((sum, s) => sum + s.total, 0) / playerScores.length) * 10) / 10
    : 0;

  const currentGroup = state.showingGroupId ? state.groups.find(g => g.id === state.showingGroupId) : null;

  // 等待状态
  if (state.status === 'waiting') {
    return (
      <div className="min-h-screen bg-[#eaf4fc] relative overflow-hidden flex items-center justify-center">
        <div className="absolute inset-0" style={{
          backgroundImage: 'linear-gradient(rgba(0,100,200,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(0,100,200,0.05) 1px, transparent 1px)',
          backgroundSize: '50px 50px'
        }} />
        <div className="relative z-10 text-center">
          <Timer className="w-16 h-16 text-[#2b7de9] mx-auto mb-4 animate-pulse" />
          <h1 className="text-4xl font-bold text-[#1a5fb4] mb-2">{i18n.display.waiting.title}</h1>
          <p className="text-[#2b7de9] text-lg">{i18n.display.waiting.subtitle}</p>
          <p className="text-[#1a5fb4]/40 text-base mt-2">{state.eventName}</p>
        </div>
      </div>
    );
  }

  // 完成状态 - 最终排名
  if (state.status === 'finished') {
    return (
      <div className="min-h-screen bg-[#eaf4fc] relative overflow-hidden">
        <div className="absolute inset-0" style={{
          backgroundImage: 'linear-gradient(rgba(0,100,200,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(0,100,200,0.05) 1px, transparent 1px)',
          backgroundSize: '50px 50px'
        }} />
        <header className="relative z-10 text-center pt-10 pb-6">
          <h1 className="text-4xl font-bold text-[#1a5fb4]">{state.eventName}</h1>
          <p className="text-[#2b7de9] text-lg mt-2">{i18n.display.finished.title}</p>
        </header>
        <main className="relative z-10 px-8 py-6">
          <div className="max-w-6xl mx-auto">
            {rankings.length === 0 ? (
              <div className="text-center py-20">
                <TrendingUp className="w-16 h-16 text-[#2b7de9]/30 mx-auto mb-4" />
                <p className="text-[#1a5fb4]/50 text-lg">{i18n.display.finished.noData}</p>
              </div>
            ) : (
              <div className="max-w-4xl mx-auto grid grid-cols-2 gap-6">
                {rankings.map((result, idx) => (
                  <div
                    key={result.playerId}
                    className={`relative rounded-2xl border-2 p-6 bg-white ${
                      idx === 0 ? 'border-[#2b7de9] shadow-lg shadow-blue-200' : 'border-blue-200'
                    }`}
                  >
                    <div className={`absolute -top-3 -right-3 w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg ${
                      idx === 0 ? 'bg-[#2b7de9] text-white' : 'bg-blue-100 text-[#1a5fb4]'
                    }`}>
                      {idx + 1}
                    </div>
                    <h3 className="text-xl font-bold text-[#1a5fb4] truncate">{result.name}</h3>
                    <div className="text-5xl font-bold text-[#2b7de9] my-3">{result.average > 0 ? result.average : '-'}</div>
                    <p className="text-sm text-[#1a5fb4]/50">{i18n.display.finished.judgesCount(result.count)}</p>
                    <div className="mt-3 h-2 rounded-full bg-blue-100 overflow-hidden">
                      <div className="h-full rounded-full bg-[#2b7de9] transition-all duration-1000" style={{ width: `${Math.min((result.average / 100) * 100, 100)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
        <footer className="relative z-10 text-center py-4 text-sm text-[#1a5fb4]/40">
          <a href="/" className="hover:text-[#2b7de9] transition-colors">{i18n.display.finished.backHome}</a>
        </footer>
      </div>
    );
  }

  // 评分中状态 - 组summary展示
  if (state.status === 'scoring' && state.showingGroupId && currentGroup) {
    return (
      <div className="min-h-screen bg-[#eaf4fc] relative overflow-hidden flex flex-col">
        <div className="absolute inset-0" style={{
          backgroundImage: 'linear-gradient(rgba(0,100,200,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(0,100,200,0.06) 1px, transparent 1px)',
          backgroundSize: '50px 50px'
        }} />

        <header className="relative z-10 text-center pt-10 pb-6 shrink-0">
          <h1 className="text-4xl font-bold text-[#1a5fb4]">{state.eventName}</h1>
          <p className="text-[#2b7de9] text-lg mt-2">{i18n.display.groupSummary.title(currentGroup.name)}</p>
        </header>

        <main className="relative z-10 flex-1 flex items-center justify-center px-8 py-6">
          <div className="max-w-6xl mx-auto w-full">
            {groupRankings.length === 0 ? (
              <div className="text-center py-20">
                <TrendingUp className="w-16 h-16 text-[#2b7de9]/30 mx-auto mb-4" />
                <p className="text-[#1a5fb4]/50 text-lg">{i18n.display.groupSummary.noData}</p>
              </div>
            ) : (
              <div className="max-w-4xl mx-auto grid grid-cols-2 gap-6">
                {groupRankings.map((result, idx) => (
                  <div
                    key={result.playerId}
                    className={`relative rounded-2xl border-2 p-6 bg-white ${
                      idx === 0 ? 'border-[#2b7de9] shadow-lg shadow-blue-200' : 'border-blue-200'
                    }`}
                  >
                    <div className={`absolute -top-3 -right-3 w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg ${
                      idx === 0 ? 'bg-[#2b7de9] text-white' : 'bg-blue-100 text-[#1a5fb4]'
                    }`}>
                      {idx + 1}
                    </div>
                    <h3 className="text-xl font-bold text-[#1a5fb4] truncate">{result.name}</h3>
                    <div className="text-5xl font-bold text-[#2b7de9] my-3">{result.average > 0 ? result.average : '-'}</div>
                    <p className="text-sm text-[#1a5fb4]/50">{i18n.display.finished.judgesCount(result.count)}</p>
                    <div className="mt-3 h-2 rounded-full bg-blue-100 overflow-hidden">
                      <div className="h-full rounded-full bg-[#2b7de9] transition-all duration-1000" style={{ width: `${Math.min((result.average / 100) * 100, 100)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>

        <footer className="relative z-10 text-center py-3 text-xs text-[#1a5fb4]/30 shrink-0">
          <span>{i18n.display.scoring.liveSystem}</span>
        </footer>
      </div>
    );
  }

  // 评分中状态 - 实时评分
  return (
    <div className="min-h-screen bg-[#eaf4fc] relative overflow-hidden flex flex-col">
      {/* 网格背景 */}
      <div className="absolute inset-0" style={{
        backgroundImage: 'linear-gradient(rgba(0,100,200,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(0,100,200,0.06) 1px, transparent 1px)',
        backgroundSize: '50px 50px'
      }} />

      {/* 顶部标题 */}
      <div className="relative z-10 text-center pt-8 pb-4 shrink-0">
        <h1 className="text-3xl md:text-4xl font-bold text-[#1a5fb4] tracking-wide">
          {state.eventName}
        </h1>
        <div className="inline-flex items-center gap-2 mt-3 px-6 py-1.5 bg-[#2b7de9] text-white rounded-full text-base font-medium">
          <Star className="w-4 h-4" />
          {i18n.display.scoring.expertJudges}
        </div>
      </div>

      {/* 主内容 */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-8 py-4">
        {!currentPlayer ? (
          <div className="text-center">
            <User className="w-16 h-16 text-[#2b7de9]/30 mx-auto mb-4" />
            <p className="text-[#1a5fb4]/50 text-xl">{i18n.display.scoring.waitingPlayer}</p>
          </div>
        ) : (
          <div className="w-full flex flex-col items-center gap-6">
            {/* 总分 - 在浅蓝框上方居中 */}
            <div className="text-center">
              <div className="text-xl text-[#1a5fb4] font-medium">{i18n.display.scoring.totalScore}</div>
              <div key={animateKey} className="text-6xl md:text-8xl font-bold text-[#2b7de9] mt-1">
                {average > 0 ? average.toFixed(2) : '0.00'}
              </div>
            </div>

            {/* 浅蓝框 - 居中 */}
            <div className="w-full max-w-4xl">
              <div className="relative">
                <div 
                  className="p-8 md:p-14 flex flex-col items-center"
                  style={{
                    clipPath: 'polygon(40px 0%, calc(100% - 40px) 0%, 100% 40px, 100% calc(100% - 40px), calc(100% - 40px) 100%, 40px 100%, 0% calc(100% - 40px), 0% 40px)',
                    background: 'linear-gradient(135deg, rgba(43,125,233,0.06) 0%, rgba(135,206,250,0.03) 100%)',
                  }}
                >
                  <div 
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      clipPath: 'polygon(40px 0%, calc(100% - 40px) 0%, 100% 40px, 100% calc(100% - 40px), calc(100% - 40px) 100%, 40px 100%, 0% calc(100% - 40px), 0% 40px)',
                      border: '3px solid rgba(43,125,233,0.35)',
                    }}
                  />
                  
                  <h2 className="text-4xl md:text-6xl font-bold text-[#1a5fb4]">{currentPlayer.name}</h2>
                  {currentPlayer.description && (
                    <p className="text-lg md:text-2xl text-[#2b7de9] mt-3 font-medium">{currentPlayer.description}</p>
                  )}
                  
                  <div className="mt-4 flex items-center gap-3">
                    <span className="text-sm text-[#1a5fb4]/60">{i18n.display.scoring.scoringProgress}</span>
                    <div className="w-40 h-3 rounded-full bg-blue-100 overflow-hidden">
                      <div 
                        className="h-full rounded-full bg-[#2b7de9] transition-all duration-500"
                        style={{ width: `${state.judges.length > 0 ? (votedCount / state.judges.length) * 100 : 0}%` }}
                      />
                    </div>
                    <span className="text-sm text-[#2b7de9] font-bold">{votedCount}/{state.judges.length}</span>
                  </div>

                  <div className="mt-8 w-full">
                    <div className="flex flex-wrap justify-center gap-6 md:gap-8">
                      {state.judges.map((judge, idx) => {
                        const score = playerScores.find(s => s.judgeId === judge.id);
                        const hasScore = !!score;
                        return (
                          <div key={judge.id} className="text-center">
                            <div className={`
                              w-16 h-16 md:w-20 md:h-20 mx-auto rounded-full flex items-center justify-center
                              transition-all duration-300
                              ${hasScore 
                                ? 'border-[3px] md:border-4 border-[#2b7de9] bg-white shadow-md shadow-blue-100' 
                                : 'border-[3px] md:border-4 border-blue-200 bg-blue-50/50'
                              }
                            `}>
                              <span className={`text-xl md:text-2xl font-bold ${hasScore ? 'text-[#2b7de9]' : 'text-blue-200'}`}>
                                {score ? score.total : '—'}
                              </span>
                            </div>
                            <p className="text-xs md:text-sm text-[#1a5fb4] font-medium mt-1 truncate">{state.hideJudgeNames ? `评委${idx + 1}` : judge.name}</p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* 底部 */}
      <footer className="relative z-10 text-center py-3 text-xs text-[#1a5fb4]/30 shrink-0">
        <span>{i18n.display.scoring.liveSystem}</span>
      </footer>
    </div>
  );
}
