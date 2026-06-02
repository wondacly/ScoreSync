'use client';

import { Suspense } from 'react';
import JudgePageContent from './JudgePageContent';

export default function JudgePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-foreground/50">加载中...</div>
      </div>
    }>
      <JudgePageContent />
    </Suspense>
  );
}
