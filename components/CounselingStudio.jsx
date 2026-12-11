'use client';

import { useState, useRef, useEffect } from 'react';
import {
  Send,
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
  const [profile, setProfile] = useState({
    name: '',
    highEnneagram: [],
    lowEnneagram: [],
  });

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
        body: JSON.stringify({
          action: 'chat',
          profile,
          messages: nextMessages,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || '응답 생성 실패');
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
        body: JSON.stringify({
          action: 'generate-step',
          profile,
          messages,
          step,
        }),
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
    if (!window.confirm('현재 내담자 프로필과 대화, 생성된 리딩 카드를 모두 초기화할까요?')) return;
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
    const ordered = [1, 2, 3, 4, 5]
      .filter((s) => stepCards[s])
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

  return (
    <div className="min-h-dvh bg-[#F9FAFB] text-[#111827]">
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-[#E5E7EB] bg-white px-4 py-3">
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              onClick={onBack}
              className="flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              사관학교로 돌아가기
            </button>
          )}
          <div>
            <h1 className="text-base font-bold tracking-tight text-[#111827]">
              마음결 상담 코칭 스튜디오
            </h1>
            <p className="text-[11px] text-gray-500">실시간 슈퍼비전 & 5단계 리딩 멘트 생성기</p>
          </div>
        </div>

        <button
          onClick={handleResetAll}
          className="flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-100"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          새 내담자 (초기화)
        </button>
      </header>

      {errorMsg && (
        <div className="mx-auto mt-3 max-w-7xl px-4">
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
            ⚠️ {errorMsg}
          </div>
        </div>
      )}

      <main className="mx-auto grid max-w-7xl grid-cols-1 gap-4 p-4 lg:grid-cols-12">
        <section className="flex flex-col rounded-xl border border-[#E5E7EB] bg-white lg:col-span-6">
          <div className="border-b border-[#E5E7EB] bg-[#F9FAFB] p-3.5">
            <button
              type="button"
              onClick={() => setProfileOpen((v) => !v)}
              className="flex w-full items-center justify-between text-left"
            >
              <div className="flex items-center gap-2">
                <UserCheck className="h-4 w-4 text-[#111827]" />
                <span className="text-xs font-bold text-[#111827]">
                  내담자 고정 프로필 {profile.name ? `(${profile.name})` : ''}
                </span>
              </div>
              {profileOpen ? (
                <ChevronUp className="h-4 w-4 text-gray-500" />
              ) : (
                <ChevronDown className="h-4 w-4 text-gray-500" />
              )}
            </button>

            {profileOpen && (
              <div className="mt-3 space-y-3">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-gray-600">
                    내담자 이름 / 별칭
                  </label>
                  <input
                    type="text"
                    value={profile.name}
                    onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
                    placeholder="예: 김지민 내담자 (입력 즉시 AI 기억에 반영)"
                    className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs outline-none focus:border-[#111827]"
                  />
                </div>

                <div>
                  <span className="mb-1 block text-[11px] font-semibold text-gray-600">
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
                          className={`rounded-md border px-2 py-1 text-[11px] font-medium tabular-nums transition ${
                            active
                              ? 'border-[#111827] bg-[#111827] text-white'
                              : 'border-[#E5E7EB] bg-white text-gray-700 hover:bg-gray-100'
                          }`}
                        >
                          {ENNEAGRAM_SHORT[num]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <span className="mb-1 block text-[11px] font-semibold text-gray-600">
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
                          className={`rounded-md border px-2 py-1 text-[11px] font-medium tabular-nums transition ${
                            active
                              ? 'border-gray-700 bg-gray-700 text-white'
                              : 'border-[#E5E7EB] bg-white text-gray-700 hover:bg-gray-100'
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
          <div className="flex-1 space-y-3 overflow-y-auto p-4" style={{ minHeight: '360px', maxHeight: '520px' }}>
            {messages.length === 0 ? (
              <div className="space-y-3 py-4">
                <p className="text-center text-xs text-gray-500">
                  내담자의 말이나 행동 관찰을 입력하면 오은영 박사 톤의 실시간 슈퍼비전 코칭을 제공합니다.
                </p>
                <div className="space-y-2">
                  {STARTER_PROMPTS.map((sp, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => sendMessage(sp)}
                      className="block w-full rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] p-2.5 text-left text-xs text-gray-700 hover:border-gray-400 hover:bg-white"
                    >
                      “{sp}”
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
                    className={`max-w-[85%] whitespace-pre-wrap rounded-xl px-3.5 py-2.5 text-xs leading-relaxed ${
                      m.role === 'user'
                        ? 'bg-[#111827] text-white'
                        : 'border border-[#E5E7EB] bg-[#F9FAFB] text-[#111827]'
                    }`}
                  >
                    {m.content}
                  </div>
                </div>
              ))
            )}

            {chatLoading && (
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                슈퍼바이저 AI가 심리 역동을 분석 중입니다...
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          <div className="border-t border-[#E5E7EB] p-3">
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
                placeholder="내담자의 반응이나 고민을 입력하세요... (Enter 전송 / Shift+Enter 줄바꿈)"
                className="flex-1 resize-none rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] p-2.5 text-xs outline-none focus:border-[#111827] focus:bg-white"
              />
              <button
                type="button"
                onClick={() => sendMessage()}
                disabled={!input.trim() || chatLoading}
                className="flex h-10 items-center gap-1 rounded-lg bg-[#111827] px-3.5 text-xs font-semibold text-white disabled:opacity-40"
              >
                <Send className="h-3.5 w-3.5" />
                전송
              </button>
            </div>
          </div>
        </section>

        <section className="flex flex-col rounded-xl border border-[#E5E7EB] bg-white p-4 lg:col-span-6">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-[#111827]">1~5단계 리딩 멘트 생성기</h2>
              <p className="text-[11px] text-gray-500">
                이론 설명 → 내담자 진단 → 이유(“왜냐하면~”) 3단 화법 스크립트
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={copyAllScripts}
                disabled={Object.keys(stepCards).length === 0}
                className="flex items-center gap-1 rounded-lg border border-[#E5E7EB] px-2.5 py-1.5 text-[11px] font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40"
              >
                {copiedKey === 'ALL' ? (
                  <Check className="h-3 w-3 text-green-600" />
                ) : (
                  <Copy className="h-3 w-3" />
                )}
                전체 복사
              </button>
              <button
                type="button"
                onClick={() => setStepCards({})}
                disabled={Object.keys(stepCards).length === 0}
                className="flex items-center gap-1 rounded-lg border border-[#E5E7EB] px-2.5 py-1.5 text-[11px] font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40"
              >
                <Trash2 className="h-3 w-3" />
                카드 비우기
              </button>
            </div>
          </div>

          <div className="mb-4 grid grid-cols-1 gap-1.5">
            {STEP_BUTTONS.map(({ step, label }) => {
              const isDone = Boolean(stepCards[step]);
              const isBusy = loadingStep === step;
              return (
                <button
                  key={step}
                  type="button"
                  onClick={() => generateStep(step)}
                  disabled={loadingStep !== null}
                  className={`flex items-center justify-between rounded-lg border px-3 py-2 text-left text-xs font-medium transition ${
                    isDone
                      ? 'border-[#111827] bg-[#F9FAFB] text-[#111827]'
                      : 'border-[#E5E7EB] bg-white text-gray-800 hover:bg-gray-50'
                  } disabled:opacity-50`}
                >
                  <span className="flex items-center gap-2">
                    <Sparkles className="h-3.5 w-3.5 text-gray-600" />
                    {label}
                  </span>
                  <span className="text-[11px] text-gray-500">
                    {isBusy ? '생성 중...' : isDone ? '재생성 ↻' : '생성'}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto" style={{ maxHeight: '560px' }}>
            {[1, 2, 3, 4, 5]
              .filter((s) => stepCards[s])
              .map((s) => {
                const card = stepCards[s];
                return (
                  <div
                    key={s}
                    className="rounded-xl border border-[#E5E7EB] bg-[#F9FAFB] p-3.5 space-y-2.5"
                  >
                    <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-2">
                      <div>
                        <h3 className="text-xs font-bold text-[#111827]">{card.title}</h3>
                        <p className="text-[11px] text-gray-500">{card.subtitle}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyText(`STEP-${s}`, card.counselorScript)}
                        className="flex items-center gap-1 rounded-md border border-[#E5E7EB] bg-white px-2.5 py-1 text-[11px] font-medium text-gray-700 hover:bg-gray-100"
                      >
                        {copiedKey === `STEP-${s}` ? (
                          <>
                            <Check className="h-3 w-3 text-green-600" /> 복사됨
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" /> 멘트 복사
                          </>
                        )}
                      </button>
                    </div>

                    <div className="space-y-1 text-[11px] text-gray-600">
                      <p>
                        <strong className="text-gray-800">핵심 진단:</strong> {card.clinicalSummary}
                      </p>
                      <p>
                        <strong className="text-gray-800">심층 분석:</strong> {card.secondarySummary}
                      </p>
                    </div>

                    <div className="whitespace-pre-wrap rounded-lg bg-white p-3 text-xs leading-relaxed text-[#111827] border border-[#E5E7EB]">
                      {card.counselorScript}
                    </div>

                    {card.boldQuestions && card.boldQuestions.length > 0 && (
                      <div className="rounded-lg border border-amber-200 bg-amber-50 p-2.5 space-y-1">
                        <p className="text-[11px] font-bold text-amber-900">
                          💡 핵심 탐색 질문 (내담자 전달용)
                        </p>
                        {card.boldQuestions.map((q, qi) => (
                          <p key={qi} className="text-xs font-bold text-amber-950">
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
