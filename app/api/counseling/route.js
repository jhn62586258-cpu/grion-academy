import { NextResponse } from 'next/server';

const ENNEAGRAM_LABELS = {
  1: '1번(개혁가·완벽추구)',
  2: '2번(조력가·관계헌신)',
  3: '3번(성취가·인정추구)',
  4: '4번(예술가·고유성/결핍감)',
  5: '5번(사색가·지적탐구/고립)',
  6: '6번(충실가·안전/불안경계)',
  7: '7번(낙천가·자유/고통회피)',
  8: '8번(지도자·통제/강인함)',
  9: '9번(중재자·평화/갈등회피)',
};

const STEP_META = {
  1: {
    title: '1단계: 성향 브리핑',
    subtitle: '에니어그램 & MBTI 분석',
    instruction: `반드시 [① 이론 개념 설명 → ② 내담자 진단 → ③ 이유 설명("왜냐하면~")] 3단 화법으로 내담자에게 직접 읽어줄 구어체 대본(counselorScript)을 작성하세요.
1) 이론 개념 설명: 먼저 에니어그램 9가지 유형과 세 가지 에너지 중심(본능/장 중심 · 감정/가슴 중심 · 사고/머리 중심)의 원리, 그리고 이것이 MBTI 인지·정서 성향과 어떻게 연결되는지 내담자가 이해하기 쉽게 강의하듯 설명해 주세요.
2) 내담자 진단: 반드시 "내담자님은 OO번과 OO번이 높고 OO번이 낮으신데, 이는 ~한 강점이 있는 반면 ~한 에너지가 부족한 상태입니다."(미선택 항목이 있으면 선택된 번호 기준으로 자연스럽게 조정) 형태로 명확히 진단하고, 유추되는 MBTI 성향 경향도 함께 짚어주세요.
3) 이유 설명("왜냐하면~"): 곧바로 "왜냐하면 ~"으로 이어서, 과활성화된 높은 번호 에너지와 억압된 낮은 번호 에너지가 현재 대화에서 드러난 내담자의 고민·말투·행동 패턴을 어떻게 만들어내는지 논리적으로 설명해 주세요.`,
  },
  2: {
    title: '2단계: 결핍 진단',
    subtitle: '매슬로우 욕구 단계 연결',
    instruction: `반드시 [① 이론 개념 설명 → ② 내담자 진단 → ③ 이유 설명("왜냐하면~")] 3단 화법으로 내담자에게 직접 읽어줄 구어체 대본(counselorScript)을 작성하세요.
1) 이론 개념 설명: 반드시 내담자에게 말하듯이 다음 문장을 포함해 매슬로우 5단계 이론 전체를 먼저 나열하며 설명해 주세요:
   "사람의 마음에는 1단계 생리적 욕구, 2단계 안전의 욕구, 3단계 소속과 애정의 욕구, 4단계 존중의 욕구, 그리고 마지막 5단계 자아실현의 욕구라는 5가지 계단이 있습니다." (각 계단의 핵심 의미를 1~2문장으로 알기 쉽게 덧붙이세요.)
2) 내담자 진단: 그다음 바로 이어서 "지금 내담자님은 이 중에서 O단계(예: 안전 및 소속의 욕구 등 구체적 단계)가 가장 부족하고 채워지지 않은 상태입니다." 형태로 명확히 진단해 주세요.
3) 이유 설명("왜냐하면~"): 곧바로 "왜냐하면 ~"으로 이어서, 지금까지 대화에서 나온 내담자의 구체적인 사건·감정·관계 패턴과 연결해 왜 그 욕구 단계가 결핍되었고 현재 증상으로 나타나는지 설명해 주세요.`,
  },
  3: {
    title: '3단계: 내면아이 & 어린 시절 근원 탐색',
    subtitle: '내면아이 개념 설명 · 결핍 진단 · 핵심 탐색 질문',
    instruction: `반드시 [① 이론 개념 설명 → ② 내담자 진단 → ③ 이유 설명("왜냐하면~") + 핵심 질문] 3단 화법으로 내담자에게 직접 읽어줄 구어체 대본(counselorScript)과 핵심 질문(boldQuestions)을 작성하세요. (현재 직장·연애 트리거나 정기 상담 제안은 4~5단계 역할이므로 여기서는 다루지 마세요.)
1) 이론 개념 설명: 먼저 다음 문장을 포함해 '내면아이(Inner Child)' 개념을 알기 쉽게 설명해 주세요:
   "우리 마음속에는 어린 시절 상처받거나 돌봄받지 못한 채 그때 그 나이에 멈춰 서 있는 '내면아이'라는 존재가 있습니다."
2) 내담자 진단: 이어서 "내담자님 안의 내면아이는 어린 시절 ~한 부분이 부족했고 결핍되어 있었습니다." 형태로 어린 시절 어떤 정서적 돌봄이 결핍되었고 어떤 생존 전략(눈치 보기, 착한 아이 되기, 감정 숨기기 등)으로 버텼는지 진단해 주세요.
3) 이유 설명("왜냐하면~") + 핵심 질문: 곧바로 "왜냐하면 ~"으로 대화 내용과 에니어그램 성향에 근거한 이유를 설명한 뒤, 마지막에 내담자의 깊은 감정을 건드리고 스스로 돌아보게 만드는 질문 1~2개("혹시 그때 ~하셨던 기억이 있으신가요?")를 반드시 포함하고, 동일한 1~2개 질문을 boldQuestions 배열에도 담아주세요.`,
  },
  4: {
    title: '4단계: 핵심 무의식 트리거 짚어주기',
    subtitle: '무의식 트리거 원리 · 현실 방아쇠 진단 · 결핍과 내면아이 연결',
    instruction: `반드시 [① 이론 개념 설명 → ② 내담자 진단 → ③ 이유 설명("왜냐하면~")] 3단 화법으로 내담자에게 직접 읽어줄 구어체 대본(counselorScript)을 작성하세요.
1) 이론 개념 설명: 먼저 다음 문장을 포함해 '무의식 트리거(방아쇠)'의 원리를 강의하듯 설명해 주세요:
   "사람에게는 특정 자극이 오면 이성보다 먼저 과거의 상처 버튼이 눌리는 '무의식 트리거'라는 반응이 있습니다."
2) 내담자 진단: 이어서 "내담자님은 현재 ~한 상황에서 유독 크게 무너지시는데, 그 이유는 바로 이 트리거가 작동했기 때문입니다." 형태로 대화에서 나온 현실(직장, 연애, 가족 등)의 구체적 트리거 상황을 정확히 지목해 주세요.
3) 이유 설명("왜냐하면~"): 곧바로 "왜냐하면 ~"으로 이어서, 그 순간의 고통이 단순한 현재 사건 때문이 아니라 2단계에서 본 '매슬로우의 결핍된 욕구 계단'과 3단계의 '어린 시절 내면아이'가 동시에 건드려지면서 자동으로 작동하는 무의식적 방어기제이기 때문임을 논리적으로 연결해 주세요.`,
  },
  5: {
    title: '5단계: 주기적/정기 상담 연결 클로징',
    subtitle: '심리적 항상성 원리 · 단발성의 한계 진단 · 정기 상담 제안',
    instruction: `반드시 [① 객관화 격려 & 이론 개념 설명 → ② 내담자 진단 → ③ 이유 설명("왜냐하면~") & 정기 상담 제안] 3단 화법으로 내담자에게 직접 읽어줄 구어체 대본(counselorScript)을 작성하세요.
1) 객관화 격려 & 이론 개념 설명: 오늘 나눈 분석으로 내담자가 자신의 패턴을 처음 객관화한 용기를 따뜻하게 격려한 뒤, 반드시 다음 문장을 포함해 뇌와 마음의 '심리적 항상성' 원리를 설명해 주세요:
   "우리 마음에는 아무리 좋은 깨달음을 얻어도 며칠 지나면 다시 원래의 익숙한 방어기제로 돌아가려는 '심리적 항상성'이 있습니다."
2) 내담자 진단: 이어서 "그래서 단 한 번의 상담만으로는 이 패턴을 바꾸기 어렵고 주기적인 상담이 꼭 필요합니다." 형태로 명확하게 짚어주세요.
3) 이유 설명("왜냐하면~") & 정기 상담 제안: 곧바로 "왜냐하면 ~"으로 이어서 스트레스 상황에서 기존 생존 전략으로 회귀하려는 성질을 설명하고, 혼자 감당하다 지치기 전에 상담사와 주기적으로 호흡을 맞추며 억압된 에니어그램 자원을 키우고 내면아이를 안전하게 돌보는 정기 상담을 이어가자고 설득력 있게 제안하며 마무리하세요.`,
  },
};

function formatEnneagramList(nums = []) {
  if (!nums || nums.length === 0) return '미지정';
  return nums.map((n) => ENNEAGRAM_LABELS[n] || `${n}번`).join(', ');
}

function buildProfileContext(profile = {}) {
  const name = profile.name?.trim() || '내담자';
  return `- 내담자 이름/별칭: ${name}
- 높은 에니어그램 번호 (주된 생존 엔진·과활성): ${formatEnneagramList(profile.highEnneagram)}
- 낮은 에니어그램 번호 (억압·미발달된 내면 자원): ${formatEnneagramList(profile.lowEnneagram)}`;
}

function buildTranscript(messages = []) {
  if (!messages || messages.length === 0) return '(아직 대화 기록 없음)';
  return messages
    .slice(-60)
    .map((m) => `${m.role === 'user' ? '상담사' : '슈퍼바이저 AI'}: ${m.content}`)
    .join('\n\n');
}

async function callGemini({ apiKey, systemInstruction, contents, jsonSchema }) {
  const host = ['generativelanguage', 'googleapis', 'com'].join('.');
  const path = '/v1beta/models/gemini-3.5-flash-lite:generateContent';
  const endpoint = `https://${host}${path}?key=${encodeURIComponent(apiKey)}`;
  const body = {
    systemInstruction: { parts: [{ text: systemInstruction }] },
    contents,
  };

  if (jsonSchema) {
    body.generationConfig = {
      responseMimeType: 'application/json',
      responseSchema: jsonSchema,
    };
  }

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API 오류 (${res.status}): ${errText}`);
  }

  const data = await res.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
}

export async function POST(request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: '서버에 GEMINI_API_KEY가 설정되지 않았습니다.' },
        { status: 500 }
      );
    }

    const body = await request.json();
    const { action, profile, messages, step } = body;

    if (action === 'chat') {
      const systemInstruction = `당신은 오은영 박사처럼 깊은 임상적 통찰력과 따뜻하고 차분한 권위를 겸비한 대한민국 최고 수준의 심리상담 슈퍼바이저입니다.
현재 현직 심리 상담사가 내담자를 상담 중이거나 상담을 준비하면서 당신과 실시간으로 티키타카 코칭 대화를 나누고 있습니다.

[고정 기억 — 현재 내담자 프로필]
${buildProfileContext(profile)}

[코칭 응답 원칙]
1. 위의 내담자 이름과 높은/낮은 에니어그램 역동을 대화 내내 항상 기억하고 해석에 자연스럽게 반영하세요.
2. 상담사의 질문이나 현장 관찰(예: "말을 자꾸 돌려요", "어릴 때 엄마 눈치를 봤대요")에 대해:
   - 먼저 지금 내담자 내면에서 어떤 심리적·방어적 역동이 일어났을 가능성이 큰지 오은영 박사 톤("~분이에요", "~하셨을 가능성이 큽니다")으로 핵심을 짚어주세요.
   - 바로 이어서 상담사가 현장에서 건네볼 수 있는 구체적인 공감 멘트나 후속 질문 1~2개를 짧고 실전적으로 제안해 주세요.
3. 불필요하게 장황한 서론이나 교과서 나열을 피하고, 실제 상담실 슈퍼비전처럼 명쾌하고 밀도 있게 답변하세요.`;

      const recentMessages = (messages || []).slice(-60);
      const contents = recentMessages.map((m) => ({
        role: m.role === 'user' ? 'user' : 'model',
        parts: [{ text: m.content }],
      }));

      const reply = await callGemini({ apiKey, systemInstruction, contents });
      return NextResponse.json({ reply });
    }

    if (action === 'generate-step') {
      const meta = STEP_META[step];
      if (!meta) {
        return NextResponse.json({ error: '유효하지 않은 단계입니다.' }, { status: 400 });
      }

      const systemInstruction = `당신은 오은영 박사처럼 깊은 임상적 통찰력과 따뜻하고 차분한 권위를 겸비한 대한민국 최고 수준의 심리상담 슈퍼바이저입니다.
지금까지 상담사와 주고받은 모든 대화 맥락과 내담자의 에니어그램 프로필을 종합하여, 상담사가 내담자에게 바로 읽어줄 수 있는 맞춤형 리딩 스크립트를 작성하세요.

[필수 화법 규칙 — 감정적 위로만 나열 금지]
1. 모든 counselorScript는 감성적인 위로로만 채우지 말고, 반드시 상담사가 내담자에게 심리학 이론을 알기 쉽게 강의하듯 설명해 주면서 진단하는 다음 3단 구조를 지켜 작성하세요:
   ① 이론 개념 설명 (전문 심리학 원리를 쉽고 명료하게 설명)
   ② 내담자 진단 ("그래서 지금 이 부분이 부족하신 겁니다 / 작동한 것입니다" 형태로 분명히 진단)
   ③ 이유 설명("왜냐하면 ~"으로 시작해 대화 맥락과 에니어그램에 기반한 논리적 근거 제시)
2. 어조는 따뜻하면서도 전문가다운 권위와 설득력이 느껴지는 오은영 박사 스타일의 구어체("~분이에요", "~상태입니다", "~하셨을 가능성이 큽니다", "왜냐하면 ~")를 사용하세요.
3. 대화 기록에 등장한 내담자의 구체적인 말, 에피소드, 반응, 고민을 반드시 ② 진단과 ③ 이유 설명 속에 녹여내세요.
4. 각 단계(1~5단계)는 자신의 고유한 역할에만 깊이 집중하며 다른 단계 내용을 불필요하게 중복하지 말고, [단계 지침]에 지정된 필수 문장과 구성 순서를 빠짐없이 반영하세요.
5. clinicalSummary와 secondarySummary는 상담사가 한눈에 핵심을 파악할 수 있도록 2~3문장의 명료한 임상 요약으로 작성하세요.
6. (step === 3 인 경우) 3단계이므로 boldQuestions 배열에 내담자의 깊은 감정을 건드리고 스스로 돌아보게 만드는 핵심 질문 1~2개("혹시 그때 ~하셨던 기억이 있으신가요?" 형태)를 반드시 포함하고, counselorScript 마지막에도 자연스럽게 배치하세요.
   (그 외 단계) 요청된 단계의 필수 3단 구조와 지정 문구를 정확히 지켜 작성하세요.`;

      const userPrompt = `아래 내담자 정보와 지금까지의 상담 코칭 대화 맥락을 종합 분석하여 [${meta.title} (${meta.subtitle})] 결과만 JSON으로 작성해 주세요.

[단계 지침]
${meta.instruction}

[내담자 프로필]
${buildProfileContext(profile)}

[지금까지 누적된 상담사-AI 코칭 대화 맥락]
${buildTranscript(messages)}`;

      const properties = {
        clinicalSummary: { type: 'STRING' },
        secondarySummary: { type: 'STRING' },
        counselorScript: { type: 'STRING' },
      };
      const required = ['clinicalSummary', 'secondarySummary', 'counselorScript'];

      if (Number(step) === 3) {
        properties.boldQuestions = {
          type: 'ARRAY',
          items: { type: 'STRING' },
        };
        required.push('boldQuestions');
      }

      const rawText = await callGemini({
        apiKey,
        systemInstruction,
        contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
        jsonSchema: { type: 'OBJECT', properties, required },
      });

      const parsed = JSON.parse(rawText);
      return NextResponse.json({
        step: Number(step),
        title: meta.title,
        subtitle: meta.subtitle,
        ...parsed,
      });
    }

    return NextResponse.json({ error: '알 수 없는 action입니다.' }, { status: 400 });
  } catch (error) {
    console.error('Counseling API Error:', error);
    return NextResponse.json(
      { error: error.message || 'AI 응답 생성 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
