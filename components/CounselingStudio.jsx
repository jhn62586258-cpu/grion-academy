'use client';

import { useState, useRef, useEffect } from 'react';
import {
  Radio,
  RotateCcw,
  Sparkles,
  Copy,
  Check,
  Trash2,
  ChevronDown,
  ChevronUp,
  ArrowLeft,
  UserCheck,
  Loader2,
  PhoneCall,
  BookOpen,
} from 'lucide-react';

const ENNEAGRAM_NUMS = Array.from({ length: 9 }, (_, i) => i + 1);
const ENNEAGRAM_SHORT = {
  1: '1 개혁',
  2: '2 조력',
  3: '3 성취',
  4: '4 예술',
  5: '5 사색',
  6: '6 충실',
  7: '7 낙천',
  8: '8 지도',
  9: '9 중재',
};

const ENNEAGRAM_GUIDE = [
  { num: 1, name: '1번 개혁가', desc: '원칙·완벽추구 · 옳고 그름이 분명하며 스스로에게 엄격함' },
  { num: 2, name: '2번 조력가', desc: '관계헌신·타인배려 · 사랑받기 위해 남을 돕고 눈치를 많이 봄' },
  { num: 3, name: '3번 성취가', desc: '인정추구·목표지향 · 성과와 유능함으로 자신의 가치를 증명하려 함' },
  { num: 4, name: '4번 예술가', desc: '고유성·감성/결핍감 · 특별함을 추구하며 내면의 결핍과 감정에 민감함' },
  { num: 5, name: '5번 사색가', desc: '지적탐구·관찰/고립 · 에너지를 아끼며 분석하고 거리를 두려 함' },
  { num: 6, name: '6번 충실가', desc: '안전·불안경계 · 최악의 상황을 대비하며 소속과 안전을 확인하려 함' },
  { num: 7, name: '7번 낙천가', desc: '자유·고통회피 · 즐거움과 가능성을 쫓으며 무거운 감정을 피하려 함' },
  { num: 8, name: '8번 지도자', desc: '통제·강인함 · 약해 보이지 않으려 주도권을 쥐고 스스로를 보호함' },
  { num: 9, name: '9번 중재자', desc: '평화·갈등회피 · 좋은 게 좋은 거라며 갈등을 피하고 자기 욕구를 억누름' },
];

const STEP_BUTTONS = [
  { step: 1, label: '1단계: 에니어그램 & MBTI 브리핑 멘트 짜기' },
  { step: 2, label: '2단계: 매슬로우 욕구 단계 연결 멘트 짜기' },
  { step: 3, label: '3단계: 내면아이 & 어린 시절 질문 멘트 짜기' },
  { step: 4, label: '4단계: 핵심 무의식 트리거 짚어주기' },
  { step: 5, label: '5단계: 주기적/정기 상담 연결 클로징 멘트 짜기' },
];

const STARTER_PROMPTS = [
  '내담자가 직장 상사 눈치를 너무 많이 보고, 거절을 못 해서 혼자 속앓이를 해요.',
  '연애할 때마다 상대가 조금만 연락이 늦어져도 버림받을까 봐 불안해서 매달린대요.',
  '겉으로는 완벽하고 밝은 척하는데, 상담실에 오자마자 이유 없이 눈물부터 흘려요.',
];

export default function CounselingStudio({ onBack }) {
  const [profileOpen, setProfileOpen] = useState(true);
  const [guideOpen, setGuideOpen] = useState(false);
  const [guideSearch, setGuideSearch] = useState('');
  const [profile, setProfile] = useState({ name: '', highEnneagram: [], lowEnneagram: [] });
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isComposing, setIsComposing] = useState(false);
  const [chatLoading, setChatLoading] = useState(false);
  const [stepCards, setStepCards] = useState({});
  const [loadingStep, setLoadingStep] = useState(null);
  const [copiedKey, setCopiedKey] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, chatLoading]);

  function toggleEnneagram(field, num) {
    setProfile((prev) => {
      const list = prev[field];
      const exists = list.includes(num);
      return {
        ...prev,
        [field]: exists ? list.filter((n) => n !== num) : [...list, num].sort((a, b) => a - b),
      };
    });
  }
  async function sendMessage(textToSend) {
    const trimmed = (textToSend ?? input).trim();
    if (!trimmed || chatLoading) return;
    const nextMessages = [...messages, { role: 'user', content: trimmed }];
    setMessages(nextMessages);
    if (!textToSend) setInput('');
    setChatLoading(true);
    setErrorMsg('');

    try {
      const res = await fetch('/api/counseling', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'chat', profile, messages: nextMessages }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || '교신 응답 생성 실패');
      setMessages((prev) => [...prev, { role: 'model', content: data.reply }]);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setChatLoading(false);
    }
  }

  async function generateStep(step) {
    if (loadingStep !== null) return;
    setLoadingStep(step);
    setErrorMsg('');

    try {
      const res = await fetch('/api/counseling', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'generate-step', profile, messages, step }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || '멘트 생성 실패');
      setStepCards((prev) => ({ ...prev, [step]: data }));
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoadingStep(null);
    }
  }

  function handleResetAll() {
    if (!window.confirm('현재 내담자 프로필과 무전 기록, 생성된 리딩 카드를 모두 초기화할까요?')) return;
    setProfile({ name: '', highEnneagram: [], lowEnneagram: [] });
    setMessages([]);
    setStepCards({});
    setErrorMsg('');
  }

  function copyText(key, text) {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  }

  function copyAllScripts() {
    const ordered = ENNEAGRAM_NUMS.filter((s) => s <= 5 && stepCards[s])
      .map((s) => {
        const c = stepCards[s];
        const qText =
          c.boldQuestions && c.boldQuestions.length > 0
            ? `\n[핵심 탐색 질문]\n${c.boldQuestions.map((q) => `• ${q}`).join('\n')}`
            : '';
        return `=== ${c.title} (${c.subtitle}) ===\n${c.counselorScript}${qText}`;
      })
      .join('\n\n----------------------------------------\n\n');
    if (!ordered) return;
    copyText('ALL', ordered);
  }

  const filteredGuide = ENNEAGRAM_GUIDE.filter(
    (g) => g.name.includes(guideSearch.trim()) || g.desc.includes(guideSearch.trim())
  );
  return (
    <div className="min-h-dvh bg-gradient-to-b from-[#f4fbe8] via-[#f7fced] to-[#eaf7d5] text-[#1f3a20]">
      <header className="sticky top-0 z-20 flex items-center justify-between border-b-2 border-[#bfe49a] bg-white/95 px-4 py-3 backdrop-blur">
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              onClick={onBack}
              className="flex items-center gap-1.5 rounded-xl border-2 border-[#bfe49a] bg-[#f4fbe8] px-3 py-1.5 text-xs font-bold text-[#254e27] transition hover:bg-[#e4f5ca]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              사관학교 복귀
            </button>
          )}
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#4fa83b] text-white shadow-sm">
              <Radio className="h-4 w-4" />
            </div>
            <div>
              <h1 className="text-base font-extrabold tracking-tight text-[#1f3a20]">
                그리온 무전 상담실
              </h1>
              <p className="text-[11px] font-medium text-[#527954]">
                1:1 마음 교신 & 5단계 멘탈 리딩 코칭
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={handleResetAll}
          className="flex items-center gap-1.5 rounded-xl border-2 border-[#bfe49a] bg-white px-3 py-1.5 text-xs font-bold text-[#254e27] transition hover:bg-[#f4fbe8]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          새 주파수 (초기화)
        </button>
      </header>

      {errorMsg && (
        <div className="mx-auto mt-3 max-w-7xl px-4">
          <div className="rounded-2xl border-2 border-red-200 bg-red-50 px-4 py-2.5 text-xs font-bold text-red-700">
            ⚠️ {errorMsg}
          </div>
        </div>
      )}

      <main className="mx-auto grid max-w-7xl grid-cols-1 gap-4 p-4 lg:grid-cols-12">
        <section className="flex flex-col overflow-hidden rounded-2xl border-2 border-[#bfe49a] bg-white shadow-sm lg:col-span-6">
          <div className="border-b-2 border-[#d8efc0] bg-[#f4fbe8] p-3.5">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setProfileOpen((v) => !v)}
                className="flex items-center gap-2 text-left"
              >
                <UserCheck className="h-4 w-4 text-[#3b8a2a]" />
                <span className="text-xs font-extrabold text-[#1f3a20]">
                  내담자 교신 프로필 {profile.name ? `· ${profile.name}` : ''}
                </span>
                {profileOpen ? (
                  <ChevronUp className="h-4 w-4 text-[#4a704c]" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-[#4a704c]" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setGuideOpen((v) => !v)}
                className="flex items-center gap-1 rounded-lg border border-[#bfe49a] bg-white px-2.5 py-1 text-[11px] font-bold text-[#2f6632] hover:bg-[#eef9de]"
              >
                <BookOpen className="h-3 w-3" />
                {guideOpen ? '유형 도감 닫기' : '1~9 유형 검색'}
              </button>
            </div>

            {guideOpen && (
              <div className="mt-2.5 rounded-xl border-2 border-[#bfe49a] bg-white p-2.5">
                <input
                  type="text"
                  value={guideSearch}
                  onChange={(e) => setGuideSearch(e.target.value)}
                  placeholder="번호나 키워드 검색 (예: 2, 개혁, 완벽, 눈치, 불안)..."
                  className="mb-2 w-full rounded-lg border border-[#d3eec0] bg-[#f7fced] px-2.5 py-1 text-[11px] outline-none focus:border-[#4fa83b]"
                />
                <div className="max-h-36 space-y-1 overflow-y-auto text-[11px]">
                  {filteredGuide.map((g) => (
                    <div key={g.num} className="rounded-md bg-[#f4fbe8] px-2 py-1">
                      <strong className="text-[#1f3a20]">{g.name}:</strong>{' '}
                      <span className="text-[#385e3a]">{g.desc}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {profileOpen && (
              <div className="mt-3 space-y-3">
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[#385e3a]">
                    내담자 이름 / 호출부호(별칭)
                  </label>
                  <input
                    type="text"
                    value={profile.name}
                    onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
                    placeholder="예: 김지민 내담자 (입력 즉시 슈퍼바이저 기억에 반영)"
                    className="w-full rounded-xl border-2 border-[#bfe49a] bg-white px-3 py-1.5 text-xs font-medium text-[#1f3a20] outline-none focus:border-[#4fa83b]"
                  />
                </div>

                <div>
                  <span className="mb-1 block text-[11px] font-bold text-[#385e3a]">
                    높은 에니어그램 (주된 생존 엔진 · 다중 선택)
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {ENNEAGRAM_NUMS.map((num) => {
                      const active = profile.highEnneagram.includes(num);
                      return (
                        <button
                          key={`high-${num}`}
                          type="button"
                          onClick={() => toggleEnneagram('highEnneagram', num)}
                          className={`rounded-lg border-2 px-2.5 py-1 text-[11px] font-bold tabular-nums transition ${
                            active
                              ? 'border-[#3b8a2a] bg-[#4fa83b] text-white shadow-sm'
                              : 'border-[#d3eec0] bg-white text-[#2f5231] hover:bg-[#eef9de]'
                          }`}
                        >
                          {ENNEAGRAM_SHORT[num]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <span className="mb-1 block text-[11px] font-bold text-[#385e3a]">
                    낮은 에니어그램 (억압·미발달 자원 · 다중 선택)
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {ENNEAGRAM_NUMS.map((num) => {
                      const active = profile.lowEnneagram.includes(num);
                      return (
                        <button
                          key={`low-${num}`}
                          type="button"
                          onClick={() => toggleEnneagram('lowEnneagram', num)}
                          className={`rounded-lg border-2 px-2.5 py-1 text-[11px] font-bold tabular-nums transition ${
                            active
                              ? 'border-[#254e27] bg-[#2f6632] text-white shadow-sm'
                              : 'border-[#d3eec0] bg-white text-[#2f5231] hover:bg-[#eef9de]'
                          }`}
                        >
                          {ENNEAGRAM_SHORT[num]}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto bg-[#fbfef6] p-4" style={{ minHeight: '360px', maxHeight: '520px' }}>
            {messages.length === 0 ? (
              <div className="space-y-3 py-4">
                <div className="mx-auto flex w-fit items-center gap-1.5 rounded-full border border-[#bfe49a] bg-[#eef9de] px-3 py-1 text-[11px] font-bold text-[#2f6632]">
                  <PhoneCall className="h-3.5 w-3.5" />
                  무전 채널 개방됨 · 충진!
                </div>
                <p className="text-center text-xs font-medium text-[#4a704c]">
                  내담자의 말이나 행동 신호를 송신하면 오은영 박사 톤의 실시간 슈퍼비전 코칭이 수신됩니다.
                </p>
                <div className="space-y-2">
                  {STARTER_PROMPTS.map((sp, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => sendMessage(sp)}
                      className="block w-full rounded-xl border-2 border-[#d3eec0] bg-white p-3 text-left text-xs font-medium text-[#254e27] transition hover:border-[#4fa83b] hover:bg-[#f4fbe8]"
                    >
                      📡 “{sp}”
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-xs leading-relaxed shadow-sm ${
                      m.role === 'user'
                        ? 'bg-[#4fa83b] font-medium text-white'
                        : 'border-2 border-[#d3eec0] bg-white text-[#1f3a20]'
                    }`}
                  >
                    {m.content}
                  </div>
                </div>
              ))
            )}

            {chatLoading && (
              <div className="flex items-center gap-2 text-xs font-bold text-[#3b8a2a]">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                슈퍼바이저 본부에서 마음 신호를 해독 중입니다...
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          <div className="border-t-2 border-[#d8efc0] bg-white p-3">
            <div className="flex items-end gap-2">
              <textarea
                rows={2}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onCompositionStart={() => setIsComposing(true)}
                onCompositionEnd={() => setIsComposing(false)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey && !isComposing) {
                    e.preventDefault();
                    sendMessage();
                  }
                }}
                placeholder="내담자의 반응이나 고민 신호를 입력하세요... (Enter 송신 / Shift+Enter 줄바꿈)"
                className="flex-1 resize-none rounded-xl border-2 border-[#bfe49a] bg-[#f7fced] p-2.5 text-xs text-[#1f3a20] outline-none focus:border-[#4fa83b] focus:bg-white"
              />
              <button
                type="button"
                onClick={() => sendMessage()}
                disabled={!input.trim() || chatLoading}
                className="flex h-10 items-center gap-1.5 rounded-xl bg-[#4fa83b] px-4 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#3f8e2e] disabled:opacity-40"
              >
                <Radio className="h-3.5 w-3.5" />
                송신
              </button>
            </div>
          </div>
        </section>

        <section className="flex flex-col rounded-2xl border-2 border-[#bfe49a] bg-white p-4 shadow-sm lg:col-span-6">
          <div className="mb-3 flex items-center justify-between border-b-2 border-[#eef9de] pb-2.5">
            <div>
              <h2 className="text-sm font-extrabold text-[#1f3a20]">1~5단계 작전 리딩 멘트 생성기</h2>
              <p className="text-[11px] font-medium text-[#527954]">
                이론 설명 → 내담자 진단 → 이유(“왜냐하면~”) 3단 화법 대본
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={copyAllScripts}
                disabled={Object.keys(stepCards).length === 0}
                className="flex items-center gap-1 rounded-xl border-2 border-[#bfe49a] bg-[#f4fbe8] px-2.5 py-1.5 text-[11px] font-bold text-[#254e27] hover:bg-[#e4f5ca] disabled:opacity-40"
              >
                {copiedKey === 'ALL' ? (
                  <Check className="h-3 w-3 text-[#3b8a2a]" />
                ) : (
                  <Copy className="h-3 w-3" />
                )}
                전체 복사
              </button>
              <button
                type="button"
                onClick={() => setStepCards({})}
                disabled={Object.keys(stepCards).length === 0}
                className="flex items-center gap-1 rounded-xl border-2 border-[#bfe49a] bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#254e27] hover:bg-[#f4fbe8] disabled:opacity-40"
              >
                <Trash2 className="h-3 w-3" />
                비우기
              </button>
            </div>
          </div>

          <div className="mb-4 grid grid-cols-1 gap-2">
            {STEP_BUTTONS.map(({ step, label }) => {
              const isDone = Boolean(stepCards[step]);
              const isBusy = loadingStep === step;
              return (
                <button
                  key={step}
                  type="button"
                  onClick={() => generateStep(step)}
                  disabled={loadingStep !== null}
                  className={`flex items-center justify-between rounded-xl border-2 px-3.5 py-2.5 text-left text-xs font-bold transition ${
                    isDone
                      ? 'border-[#4fa83b] bg-[#eef9de] text-[#1f3a20]'
                      : 'border-[#d3eec0] bg-[#fbfef6] text-[#254e27] hover:border-[#4fa83b] hover:bg-[#f4fbe8]'
                  } disabled:opacity-50`}
                >
                  <span className="flex items-center gap-2">
                    <Sparkles className="h-3.5 w-3.5 text-[#4fa83b]" />
                    {label}
                  </span>
                  <span className="rounded-md border border-[#bfe49a] bg-white px-2 py-0.5 text-[11px] font-extrabold text-[#3b8a2a]">
                    {isBusy ? '수신 중...' : isDone ? '재생성 ↻' : '멘트 뽑기'}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto" style={{ maxHeight: '560px' }}>
            {ENNEAGRAM_NUMS.filter((s) => s <= 5 && stepCards[s]).map((s) => {
              const card = stepCards[s];
              return (
                <div
                  key={s}
                  className="space-y-2.5 rounded-2xl border-2 border-[#bfe49a] bg-[#f7fced] p-3.5"
                >
                  <div className="flex items-center justify-between border-b border-[#d8efc0] pb-2">
                    <div>
                      <h3 className="text-xs font-extrabold text-[#1f3a20]">{card.title}</h3>
                      <p className="text-[11px] font-medium text-[#527954]">{card.subtitle}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyText(`STEP-${s}`, card.counselorScript)}
                      className="flex items-center gap-1 rounded-lg border-2 border-[#bfe49a] bg-white px-2.5 py-1 text-[11px] font-bold text-[#254e27] hover:bg-[#eef9de]"
                    >
                      {copiedKey === `STEP-${s}` ? (
                        <>
                          <Check className="h-3 w-3 text-[#3b8a2a]" /> 복사됨
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" /> 대본 복사
                        </>
                      )}
                    </button>
                  </div>

                  <div className="space-y-1 text-[11px] text-[#385e3a]">
                    <p>
                      <strong className="text-[#1f3a20]">핵심 진단:</strong> {card.clinicalSummary}
                    </p>
                    <p>
                      <strong className="text-[#1f3a20]">심층 분석:</strong> {card.secondarySummary}
                    </p>
                  </div>

                  <div className="whitespace-pre-wrap rounded-xl border-2 border-[#d3eec0] bg-white p-3 text-xs leading-relaxed text-[#1f3a20]">
                    {card.counselorScript}
                  </div>

                  {card.boldQuestions && card.boldQuestions.length > 0 && (
                    <div className="space-y-1 rounded-xl border-2 border-amber-300 bg-amber-50 p-2.5">
                      <p className="text-[11px] font-extrabold text-amber-900">
                        💡 핵심 탐색 질문 (무전 전달용)
                      </p>
                      {card.boldQuestions.map((q, qi) => (
                        <p key={qi} className="text-xs font-extrabold text-amber-950">
                          “{q}”
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
