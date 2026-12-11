'use client';

import { useEffect, useState } from 'react';
import { useApp } from '@/lib/AppContext';
import { ADMIN_NICK } from '@/lib/db';
import BottomNav from './BottomNav';
import Grion from './Grion';
import { Header } from './Header';
import Login from './Login';
import SetupNeeded from './SetupNeeded';
import { Toast } from './ui';
import TrainingTab from './TrainingTab';
import RankingTab from './RankingTab';
import ShopTab from './ShopTab';
import LettersTab from './LettersTab';
import LessonRunner from './quiz/LessonRunner';
import CounselingStudio from './CounselingStudio';

function Splash() {
  return (
    <main className="app-frame flex min-h-dvh flex-col items-center justify-center bg-gradient-to-b from-[#bfe8ff] to-[#d4f0b4]">
      <Grion rank={0} size={140} anim="talk" />
      <p className="mt-2 font-display text-2xl text-forest">입소 준비 중… 충진!</p>
    </main>
  );
}

const SUBTITLES = {
  train: '말씀 훈련장',
  hq: '상황실 · 랭킹 보드',
  px: 'PX · 보급소',
  letter: '마음의 편지',
};

export default function Shell() {
  const { status, user, logout, toastMsg } = useApp();
  const [tab, setTab] = useState('train');
  const [activeLesson, setActiveLesson] = useState(null);
  const [openCounseling, setOpenCounseling] = useState(false);

  useEffect(() => {
    if (status === 'ready' && user === null) logout();
  }, [status, user, logout]);

  if (status === 'loading') return <Splash />;
  if (status === 'nofirebase') return <SetupNeeded />;
  if (status === 'loggedOut') return (
    <>
      <Login />
      <Toast message={toastMsg} />
    </>
  );
  if (!user) return <Splash />;

  if (openCounseling) {
    return (
      <>
        <CounselingStudio onBack={() => setOpenCounseling(false)} />
        <Toast message={toastMsg} />
      </>
    );
  }

  if (activeLesson) {
    return (
      <>
        <LessonRunner lesson={activeLesson} onExit={() => setActiveLesson(null)} />
        <Toast message={toastMsg} />
      </>
    );
  }

  const isAdmin = user?.nickname === ADMIN_NICK || user?.classId === '관리자';

  return (
    <div className="app-frame bg-gradient-to-b from-[#bfe8ff] via-[#e6f6ff] to-[#e9f7d6]">
      <Header subtitle={SUBTITLES[tab]} />

      {isAdmin && (
        <div className="px-4 pt-3">
          <button
            type="button"
            onClick={() => setOpenCounseling(true)}
            style={{ backgroundColor: '#4fa83b', borderColor: '#3b8a2a', color: '#ffffff' }}
            className="w-full rounded-2xl border-[3px] px-4 py-3 text-sm font-extrabold shadow-sm transition hover:opacity-90"
          >
            📡 그리온 무전 상담실 입장하기 (교신 코칭)
          </button>
        </div>
      )}

      <div className="pb-32">
        {tab === 'train' && <TrainingTab onStart={setActiveLesson} onGoShop={() => setTab('px')} />}
        {tab === 'hq' && <RankingTab />}
        {tab === 'px' && <ShopTab />}
        {tab === 'letter' && <LettersTab />}
      </div>
      <BottomNav tab={tab} onChange={setTab} />
      <Toast message={toastMsg} />
    </div>
  );
}
