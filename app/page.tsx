'use client';


import { useScoring } from './lib/context';
import { ClipboardList, Tv, Settings, Star, ChevronRight } from 'lucide-react';

export default function HomePage() {
  const { state } = useScoring();

  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero Section */}
      <div className="relative flex-1 flex flex-col items-center justify-center px-6 py-20 overflow-hidden">
        {/* Background effects */}
        <div className="absolute inset-0 bg-grid opacity-50" />
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-accent/20 rounded-full blur-3xl" />

        <div className="relative z-10 text-center max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm mb-8">
            <Star className="w-4 h-4" />
            <span>专业实时评分系统</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-bold mb-6 glow-text tracking-tight">
            {state.eventName || '实时打分系统'}
          </h1>
          <p className="text-lg md:text-xl text-foreground/60 mb-12">
            {state.eventDescription || '评委扫码打分 · 大屏实时展示 · 智能流程管理'}
          </p>

          {/* Navigation Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
            <a
              href="/judge/"
              className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-8 text-left transition-all hover:bg-white/10 hover:border-primary/30 hover:scale-[1.02]"
            >
              <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <ChevronRight className="w-5 h-5 text-primary" />
              </div>
              <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center mb-4">
                <ClipboardList className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">评委打分</h3>
              <p className="text-sm text-foreground/50">扫码或输入评委码进入评分界面</p>
            </a>

            <a
              href="/display/"
              className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-8 text-left transition-all hover:bg-white/10 hover:border-accent/30 hover:scale-[1.02]"
            >
              <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <ChevronRight className="w-5 h-5 text-accent" />
              </div>
              <div className="w-12 h-12 rounded-xl bg-accent/20 flex items-center justify-center mb-4">
                <Tv className="w-6 h-6 text-accent" />
              </div>
              <h3 className="text-xl font-semibold mb-2">展示大屏</h3>
              <p className="text-sm text-foreground/50">实时展示各选手得分与排名</p>
            </a>

            <a
              href="/admin/"
              className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-8 text-left transition-all hover:bg-white/10 hover:border-success/30 hover:scale-[1.02]"
            >
              <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <ChevronRight className="w-5 h-5 text-success" />
              </div>
              <div className="w-12 h-12 rounded-xl bg-success/20 flex items-center justify-center mb-4">
                <Settings className="w-6 h-6 text-success" />
              </div>
              <h3 className="text-xl font-semibold mb-2">管理后台</h3>
              <p className="text-sm text-foreground/50">配置活动信息、控制投票流程</p>
            </a>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-white/5 py-6 text-center text-sm text-foreground/30">
        实时打分系统 · 让评分更简单
      </footer>
    </div>
  );
}
