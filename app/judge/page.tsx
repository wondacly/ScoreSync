'use client';

import { Suspense } from 'react';
import JudgePageContent from './JudgePageContent';
import { i18n } from '../lib/i18n';

export default function JudgePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-foreground/50">{i18n.judge.loading}</div>
      </div>
    }>
      <JudgePageContent />
    </Suspense>
  );
}
