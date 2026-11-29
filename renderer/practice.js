import { publishResult } from './result-notices.js';
import { icon } from './icons.js';
import { measureBlob, wordsToRevisit } from './audio-metrics.js';
import { recordingToWav } from './audio-encode.js';
import { meetingPrompt, meetingFeedback } from './meeting-view.js';
import { modePicker, rubricScores } from './rubric-view.js';

export function mountPractice(container, scenario, options = {}) {
  const api = window.cadence;
  const free = scenario.id === 'free-chat';
  const brief = scenario.brief;
  let meetingMode = options.meetingMode === 'writing' ? 'writing' : 'speaking';
  const modeName = () => (meetingMode === 'speaking' ? 'Speaking' : 'Writing');
  let memory = null,
    memoryRead = 0,
    memoryError = '';
  const voicePlayer = options.voicePlayer;
  const started = Date.now();
  const sessionId = crypto.randomUUID();
  const history = brief
    ? []
    : [
        {
          role: 'assistant',
          label: '연습 파트너',
          content: scenario.opening || 'What would you like to discuss today?',
        },
      ];
  const view = document.createElement('div');
  const fileInput = document.createElement('input');
  fileInput.type = 'file';
  fileInput.className = 'sp-file';
  fileInput.hidden = true;
  fileInput.accept = '.wav,.mp3,.m4a,.mp4,.mpeg,.mpga,.flac,.ogg,.webm';
  container.replaceChildren(view, fileInput);
  const urls = new Set();
  const saved = new Set();
  let phase = 'idle',
    hasKey = false,
    alive = true,
    finished = false,
    persisted = false;
  let focus = null,
    lastShadow = null,
    lastReport = null,
    latestFeedback = '';
  let latestExpression = null,
    pending = null,
    inputOpen = false,
    draft = '',
    notice = '';
  let latestPronunciation = null;
  let reviewingBrief = false,
    briefHints = false,
    briefResult = null,
    initialModeReady = false;
  let attemptStarted = started,
    includeAudio = false,
    fileIncludeAudio = false;
  let captureOnline = null,
    draftOnline = null,
    settingsRead = 0;
  let fileProduction = null,
    draftProduction = false;
  const productionEnabled = () => options.getProductionEnabled?.() === true;
  let shadowCount = 0,
    endedAt = null,
    mic = null,
    timer = null,
    visual = null,
    animation = null;
  const autoVoice = () => (options.getAutoSpeak?.() ?? options.autoSpeak) !== false;
  const phrases = scenario.phrases || [];
  const guidePrompts = scenario.followups?.length
    ? scenario.followups
    : [
        'Can you give me a specific example?',
        'What would you suggest we do next?',
        'What is the most important point you would like me to remember?',
        'How would you follow up on that?',
      ];
  const esc = value =>
    String(value ?? '').replace(
      /[&<>"']/g,
      ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch],
    );
  const fmt = seconds =>
    `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
  const isBusy = () => phase !== 'idle';
  const turnCount = () => history.filter(item => item.role === 'user').length;
  const btn = (action, glyph, label, cls = '', more = '') =>
    `<button type="button" class="sp-btn ${cls}" data-act="${action}" ${more}>${icon(glyph, 16)}<span>${esc(label)}</span></button>`;
  const roundBtn = (action, glyph, label, more = '') =>
    `<button type="button" class="sp-round" data-act="${action}" title="${esc(label)}" aria-label="${esc(label)}" ${more}>${icon(glyph, 17)}</button>`;
  const turnOnline = () =>
    pending?.online ??
    captureOnline ??
    (inputOpen || (brief && meetingMode === 'writing') ? draftOnline : null) ??
    hasKey;
  const errorText = error =>
    String(error?.message || error || '다시 시도해 주세요.').replace(
      /^Error invoking remote method '[^']+': (?:Error: )?/,
      '',
    );
  const fileType = file => {
    const ext = file.name.split('.').pop().toLowerCase();
    return {
      m4a: 'audio/mp4',
      mp4: 'audio/mp4',
      mp3: 'audio/mpeg',
      mpeg: 'audio/mpeg',
      mpga: 'audio/mpeg',
      wav: 'audio/wav',
      webm: 'audio/webm',
      ogg: 'audio/ogg',
      flac: 'audio/flac',
    }[ext];
  };
  function renderMessage(item, index) {
    const learner = item.role === 'user';
    const replay = item.url
      ? roundBtn('play-recording', 'play', '내 녹음 듣기', `data-index="${index}"`)
      : '';
    return `<article class="sp-msg ${learner ? 'sp-msg-user' : ''}">
      <div class="sp-msg-avatar" aria-hidden="true">${icon(learner ? 'mic' : 'audio-lines', 18)}</div>
      <div class="sp-msg-body"><div class="sp-speaker">${learner ? '나' : esc(item.label)}${item.source ? `<small>${esc(item.source)}</small>` : ''}</div>
      <div class="sp-bubble"><p lang="${item.untranscribed ? 'ko' : 'en'}">${esc(item.content)}</p>
      ${learner ? replay : roundBtn('speak', 'volume-2', '예시 음성 듣기', `data-index="${index}"`)}</div>
      ${learner && item.feedback ? `<p class="sp-turn-note">${esc(item.feedback)}</p>` : ''}</div></article>`;
  }
  function expressionRow(p, i) {
    return `<div class="sp-phrase"><div><strong lang="en">${esc(p.text)}</strong><p>${esc(p.meaning)}</p></div>
      <div class="sp-phrase-tools">${roundBtn('hear-phrase', 'volume-2', '표현 듣기', `data-index="${i}"`)}
      ${roundBtn('save-phrase', saved.has(p.text) ? 'check' : 'bookmark', saved.has(p.text) ? '저장됨' : '표현 저장', `data-index="${i}"`)}
      </div>${btn('shadow', 'mic', '따라 말하기', 'sp-text-btn', `data-index="${i}" ${isBusy() ? 'disabled' : ''}`)}</div>`;
  }
  function memoryCard() {
    if (!free) return '';
    if (!turnOnline())
      return '<section class="sp-card sp-free-memory"><h2>자유 대화 기억</h2><p class="sp-help">가이드로 연습한 답변은 이 기기에서만 처리하며 자유 대화 기억에 추가하지 않아요. API 키를 연결하면 AI와 이전 대화를 이어갈 수 있어요.</p></section>';
    if (!memory)
      return `<section class="sp-card sp-free-memory"><h2>자유 대화 기억</h2><p class="sp-help">${esc(memoryError || '기억을 불러오는 중이에요.')}</p></section>`;
    const prior = memory.recent.filter(pair => Date.parse(pair.date) < started);
    return `<section class="sp-card sp-free-memory"><header><span class="sp-section-icon">${icon('history', 18)}</span><h2>자유 대화 기억</h2></header>
      <p class="sp-help">최근 대화 ${memory.recent.length}/${memory.recentLimit}쌍 · 주제 ${memory.topics.length}/${memory.topicLimit}개를 다음 답변에 사용해요.</p>
      ${prior.length ? `<details class="sp-word-list"><summary>이전 대화 보기</summary>${prior.map(pair => `<p><b>나</b> · <span lang="en">${esc(pair.user)}</span></p><p><b>AI</b> · <span lang="en">${esc(pair.assistant)}</span></p>`).join('')}</details>` : ''}
      ${memory.topics.length ? `<details class="sp-word-list"><summary>기억한 주제 보기</summary>${memory.topics.map(topic => `<p><b>${esc(topic.title)}</b> · ${esc(topic.summary)}</p>`).join('')}</details>` : ''}</section>`;
  }
  async function refreshMemory() {
    if (!free || !hasKey || !api?.getFreeMemory) return;
    const read = ++memoryRead;
    try {
      const result = await api.getFreeMemory();
      if (!alive || read !== memoryRead) return;
      memory = result;
      memoryError = '';
    } catch {
      if (!alive || read !== memoryRead) return;
      memoryError = '기억을 읽을 수 없어요. 설정에서 다시 확인해 주세요.';
    }
  }
  function observe(item, feedback, expression, pronunciation) {
    if (!item.online || !item.production || !productionEnabled() || !options.onObservation) return;
    const observation = {
      id: item.id,
      scenarioId: scenario.id,
      title: scenario.title,
      transcript: item.transcript,
      feedback,
      expression,
      ...(brief && item.mode ? { mode: item.mode } : {}),
    };
    if (pronunciation) observation.pronunciation = pronunciation;
    Promise.resolve()
      .then(() => {
        if (productionEnabled()) return options.onObservation(observation);
      })
      .catch(() => {
        if (alive && !finished) {
          notice = '연습은 마쳤지만 맞춤 학습 근거를 저장하지 못했어요.';
          render();
        }
      });
  }
  function reportCard() {
    if (!lastReport) return '';
    const { metrics, url, words = [] } = lastReport;
    const pitch = metrics?.lowHz ? `${metrics.lowHz}–${metrics.highHz} Hz` : '측정 어려움';
    return `<section class="sp-card sp-acoustics"><header><span class="sp-section-icon">${icon('activity', 18)}</span><h2>내 녹음 분석</h2></header>
      ${url ? `<audio controls preload="none" src="${esc(url)}" aria-label="최근 내 녹음"></audio>` : ''}
      ${
        metrics
          ? `<dl class="sp-measures"><div><dt>녹음 길이</dt><dd>${metrics.seconds.toFixed(1)}초</dd></div><div><dt>음높이 범위</dt><dd>${pitch}</dd></div><div><dt>0.5초 이상 쉼</dt><dd>${metrics.pauses}회</dd></div></dl>
      ${metrics.lowHz ? '<canvas class="sp-pitch" width="300" height="46" aria-label="시간에 따른 추정 음높이"></canvas>' : ''}
      ${metrics.ending ? `<p class="sp-ending">말끝 높낮이 · ${{ rising: '올라갔어요 ↗', falling: '내려갔어요 ↘', level: '비슷하게 유지됐어요 →' }[metrics.ending]}</p>` : ''}
      <p class="sp-help">${metrics.lowHz ? '선을 따라 음높이 변화를 확인하고, 강조할 단어를 골라 다시 말해 보세요.' : '높낮이를 확인하려면 주변 소음을 줄이고 한 문장 이상 녹음해 주세요.'}</p>`
          : '<p class="sp-help">이 파일은 녹음 재생으로 확인할 수 있어요.</p>'
      }
      ${words.length ? `<details class="sp-word-list"><summary>인식된 단어 다시 듣기</summary><div>${words.map((word, index) => `<button type="button" data-act="hear-word" data-index="${index}" lang="en">${esc(word.word)}</button>`).join('')}</div></details>` : ''}</section>`;
  }
  function pronunciationPanel(sample) {
    if (sample.advice) {
      const advice = sample.advice;
      return `<section class="sp-pron"><strong>AI 발음 피드백</strong>
        ${advice.referencePart ? `<p lang="en">“${esc(advice.referencePart)}”</p>` : ''}
        <p>${advice.clarity === 'uncertain' ? '<b>판단이 어려운 부분</b> ' : ''}${esc(advice.observation)}</p>
        <p><b>다음 연습</b> ${esc(advice.exercise)}</p></section>`;
    }
    if (!hasKey) return '';
    return `<section class="sp-pron">
      ${btn('assess-shadow', 'headphones', phase === 'assess' ? '녹음을 듣고 있어요…' : 'AI 발음 피드백 받기', 'sp-secondary', isBusy() || pending ? 'disabled' : '')}
      <small>이 녹음과 예문을 OpenAI 음성 모델에 보내며, 별도 API 사용료가 발생합니다.</small>
      ${sample.adviceError ? `<p class="sp-notice" role="status">${esc(sample.adviceError)}</p>` : ''}</section>`;
  }
  function compose() {
    const processing = ['measure', 'transcribe', 'reply', 'permission', 'assess'].includes(phase);
    const processingLabel = {
      permission: '마이크 연결 중…',
      measure: '녹음 분석 중…',
      transcribe: 'Whisper 전사 중…',
      reply: brief ? '리뷰 준비 중…' : '답변 준비 중…',
      assess: '발음 피드백 요청 중…',
    };
    const recorded = phase === 'recording';
    const feedback = notice ? `<p class="sp-notice" role="status">${esc(notice)}</p>` : '';
    const recovery =
      pending && !processing
        ? `<div class="sp-retry">
      ${btn('retry', 'rotate-ccw', '다시 시도', 'sp-primary')}
      ${brief && pending.withAudio && pending.transcript ? btn('retry-transcript', 'file', '전사문만으로 채점', 'sp-secondary') : ''}
      ${btn('discard', 'x', '취소', 'sp-secondary')}</div>`
        : '';
    if (brief && meetingMode === 'writing') {
      return `<div class="sp-composer rb-writing-composer">${feedback}${recovery}
        <form class="sp-form rb-writing-form"><label for="sp-typed">회의 상대에게 보낼 영어 메시지</label>
        <p id="writing-instructions" class="sp-help">받는 사람이 상황과 다음 행동을 알 수 있도록 작성하세요.</p>
        <textarea id="sp-typed" lang="en" rows="7" maxlength="4000" aria-describedby="writing-instructions" ${pending || processing ? 'disabled' : ''}>${esc(draft)}</textarea>
        <div class="rb-writing-actions"><span data-word-count>${wordCount(draft)}단어</span>
          <button type="submit" class="sp-btn sp-primary" ${!draft.trim() || pending || processing ? 'disabled' : ''}>
            ${esc(processing ? processingLabel[phase] : turnOnline() ? '제출하고 채점하기' : '제출하고 자기 점검하기')}</button></div></form>
        <p class="sp-help">${turnOnline() ? '작성한 글과 회의 과제를 OpenAI로 보내 채점하며 API 사용료가 발생합니다.' : '작성한 글을 이 기기에 저장하고 직접 점검합니다.'}</p>
        </div>`;
    }
    const stopLabel = brief ? '녹음 마치고 제출' : '녹음 마치기';
    return `<div class="sp-composer">
      ${focus ? `<div class="sp-focus"><div><small>따라 말할 문장</small><p lang="en">${esc(focus.text)}</p>${focus.cue ? `<p class="sp-cue">${esc(focus.cue)}</p>` : ''}</div>${roundBtn('hear-focus', 'volume-2', '예시 음성 듣기')}${roundBtn('cancel-focus', 'x', '따라 말하기 닫기', isBusy() ? 'disabled' : '')}</div>` : ''}
      ${feedback}${recovery}
      ${
        brief && turnOnline()
          ? `<label class="rb-audio-choice"><input id="rubric-audio" type="checkbox" ${includeAudio ? 'checked' : ''} ${isBusy() || pending ? 'disabled' : ''}> 원음 포함 채점</label>
        <p class="sp-help">선택하면 녹음 원음과 전사문을 OpenAI 음성 모델에 추가로 보내 유창성과 발음까지 평가합니다. 별도 API 요금이 적용됩니다.</p>`
          : ''
      }
      ${inputOpen && !focus && !pending ? `<form class="sp-form"><label for="sp-typed">영어로 답변하기</label><div><textarea id="sp-typed" rows="2" maxlength="4000" placeholder="Type your reply in English…" ${processing ? 'disabled' : ''}>${esc(draft)}</textarea><button type="submit" class="sp-round" aria-label="답변 보내기" ${processing ? 'disabled' : ''}>${icon('send', 18)}</button></div></form>` : ''}
      <div class="sp-record-row">${btn(
        recorded ? 'stop' : 'record',
        recorded ? 'square' : 'mic',
        recorded
          ? stopLabel
          : processing
            ? processingLabel[phase]
            : focus
              ? '따라 말하기 녹음'
              : '말하기 시작',
        recorded ? 'sp-primary sp-recording' : 'sp-primary',
        processing || pending ? 'disabled' : '',
      )}
        ${recorded ? '<canvas class="sp-wave" width="110" height="30" aria-hidden="true"></canvas><time class="sp-clock">0:00</time>' : ''}
        ${!recorded && !processing && !pending ? `<div class="sp-input-options">${roundBtn('upload', 'upload', brief ? '음성 파일로 제출' : '음성 파일 선택')}${!focus && !brief ? roundBtn('type', 'keyboard', '텍스트로 답하기') : ''}</div>` : ''}</div>
      <p class="sp-help">${turnOnline() ? 'AI 모드 · 이 답변은 OpenAI에 전송합니다. 녹음과 음성 파일은 Whisper로 전사해요.' : '가이드 모드 · 이 답변과 녹음은 기기 안에서만 처리해요.'}
      ${turnOnline() !== hasKey ? (hasKey ? '새 답변부터 AI 모드를 사용해요.' : '새 답변부터 가이드 모드를 사용해요.') : ''}</p></div>`;
  }
  function wordCount(value) {
    return value.trim() ? value.trim().split(/\s+/).length : 0;
  }
  function meetingWorkspace(keyAction) {
    const next = btn(
      'next-brief',
      'arrow-right',
      '다른 회의 상황',
      'sp-secondary',
      isBusy() || pending ? 'disabled' : '',
    );
    const header = `<header><span class="sp-section-icon">${icon(meetingMode === 'writing' ? 'keyboard' : 'mic', 19)}</span><h2>${meetingMode === 'writing' ? '내 글' : '내 발화'}</h2></header>`;
    if (!reviewingBrief) {
      return `${modePicker(meetingMode, isBusy() || !!pending)}<div class="sp-aside sp-meeting-workspace">${meetingPrompt(brief, briefHints, meetingMode)}
        <section class="sp-card sp-conversation">${header}${initialModeReady ? compose() : '<p class="sp-composer" role="status">연결 상태를 확인하고 있어요.</p>'}</section>
        <div>${next} ${keyAction}</div></div>`;
    }
    const learnerIndex = history.findLastIndex(turn => turn.role === 'user');
    const learner = history[learnerIndex];
    const listenButton = learner.url
      ? roundBtn('play-recording', 'play', '내 녹음 듣기', `data-index="${learnerIndex}"`)
      : '';
    const phrase = latestExpression
      ? `<section class="sp-card"><h2>추천 표현</h2>
      <div class="sp-phrase"><div><strong lang="en">${esc(latestExpression.text)}</strong><p>${esc(latestExpression.meaning)}</p></div>
      <div class="sp-phrase-tools">${roundBtn('hear-phrase', 'volume-2', '추천 표현 듣기', 'data-index="0"')}
      ${roundBtn('save-phrase', saved.has(latestExpression.text) ? 'check' : 'bookmark', saved.has(latestExpression.text) ? '표현 저장됨' : '추천 표현 저장', 'data-index="0"')}</div></div></section>`
      : '';
    return `<div class="sp-aside sp-meeting-workspace sp-meeting-review">
      ${rubricScores(meetingMode, briefResult?.rubric)}
      <section class="sp-card">${header}<div class="sp-bubble"><p lang="${learner.untranscribed ? 'ko' : 'en'}">${esc(learner.content)}</p>${listenButton}</div></section>
      ${meetingFeedback(brief, briefResult, meetingMode)}
      <div class="rb-review-actions">${btn('repeat-brief', 'repeat', '같은 모드로 다시 연습', 'sp-primary')}
        ${btn('other-mode', meetingMode === 'writing' ? 'mic' : 'keyboard', meetingMode === 'writing' ? 'Speaking으로 연습' : 'Writing으로 연습', 'sp-secondary')}
        ${next}</div>
      ${phrase}${reportCard()}</div>`;
  }
  function render() {
    if (!alive) return;
    const oldLog = container.querySelector('.sp-log');
    const previousY = oldLog?.scrollTop ?? 0;
    const nearEnd = !oldLog || oldLog.scrollHeight - previousY - oldLog.clientHeight < 70;
    const done = finished;
    const oldResult = reviewingBrief ? view.querySelector('.mt-feedback') : null;
    const selfChecks = oldResult
      ? [...oldResult.querySelectorAll('input[type="checkbox"]')].map(input => input.checked)
      : [];
    const sampleOpen = oldResult?.querySelector('details')?.open;
    const expressionList =
      latestExpression && !phrases.some(p => p.text === latestExpression.text)
        ? [latestExpression, ...phrases]
        : phrases;
    const keyAction =
      !hasKey && options.onSettings
        ? btn('settings', 'key-round', 'API 키 연결', 'sp-text-btn', isBusy() ? 'disabled' : '')
        : '';
    const checkingConnection = brief && !initialModeReady;
    const usingAI = reviewingBrief ? !!briefResult : turnOnline();
    const modeLabel = checkingConnection
      ? '연결 확인 중'
      : usingAI
        ? brief
          ? 'AI 채점 모드'
          : 'AI 대화 모드'
        : '가이드 모드';
    const modeGlyph = checkingConnection ? 'clock' : usingAI ? 'audio-lines' : 'book-open';
    view.innerHTML = `<div class="sp-page${brief ? ' sp-meeting' : ''}">
      <div class="sp-top">${btn('home', 'arrow-left', '스튜디오로', 'sp-back')}
      <div class="sp-mode">${icon(modeGlyph, 15)}${modeLabel}</div></div>
      <div class="sp-intro"><div><h1 tabindex="-1">${reviewingBrief ? modeName() + ' 리뷰' : done ? '연습을 마쳤어요' : esc(scenario.title)}</h1>
      ${done || reviewingBrief ? `<p class="sp-subtitle">${esc(scenario.title)}</p>` : brief ? '<p class="sp-subtitle">회의 즉석 설명</p>' : `<p class="sp-subtitle" lang="en">${esc(scenario.english || 'Speaking practice')}</p>`}</div>
      ${!done ? btn('end', 'check', '연습 마치기', 'sp-secondary', isBusy() || pending ? 'disabled' : '') : ''}</div>
      ${
        done
          ? `<div class="sp-finish sp-card"><span class="sp-finish-mark">${icon('check', 24)}</span>
        <h2>이번 연습 기록</h2><dl class="sp-measures"><div><dt>연습 시간</dt><dd>${fmt((endedAt - started) / 1000)}</dd></div>
        <div><dt>내 답변</dt><dd>${turnCount()}회</dd></div><div><dt>따라 말하기</dt><dd>${shadowCount}회</dd></div></dl>
        ${latestFeedback ? `<p>${esc(latestFeedback)}</p>` : ''}
        ${latestPronunciation ? pronunciationPanel({ advice: latestPronunciation }) : ''}
        ${btn('home', 'arrow-left', '스튜디오로 돌아가기', 'sp-primary')}</div>
        ${turnCount() ? `<section class="sp-card sp-review"><h2>대화 돌아보기</h2>${history.map(renderMessage).join('')}</section>` : ''}`
          : brief
            ? meetingWorkspace(keyAction)
            : `<div class="sp-layout"><section class="sp-card sp-conversation"><header><span class="sp-section-icon">${icon('messages-square', 20)}</span><h2>대화 연습</h2><small>${turnCount()}회 답변</small></header>
        <div class="sp-log" role="log" aria-live="polite">${history.map(renderMessage).join('')}
        ${
          lastShadow
            ? `<div class="sp-shadow-result"><strong>따라 말하기 결과</strong><p lang="en">${esc(lastShadow.target)}</p>
        ${lastShadow.heard ? `<p>Whisper 전사 · <span lang="en">${esc(lastShadow.heard)}</span></p><p>${lastShadow.revisit.length ? '다시 들어볼 단어 · ' + esc(lastShadow.revisit.join(', ')) : '연습 문장에 있는 단어가 모두 인식되었어요.'}</p><small>전사 차이는 주변 소음이나 인식 오류로도 생길 수 있어요.</small>` : '<p>예시와 내 녹음을 들으며 강세가 실리는 단어를 비교해 보세요.</p>'}
        ${lastShadow.cue ? `<p class="sp-cue">${esc(lastShadow.cue)}</p>` : ''}<div>${btn('hear-shadow', 'volume-2', '예시 듣기', 'sp-text-btn')}${btn('play-shadow', 'play', '내 녹음 듣기', 'sp-text-btn')}${btn('repeat-shadow', 'mic', '다시 녹음', 'sp-text-btn', isBusy() || pending ? 'disabled' : '')}</div>
        ${pronunciationPanel(lastShadow)}</div>`
            : ''
        }
        </div>${compose()}</section>
        <aside class="sp-aside"><section class="sp-card sp-goal"><header><span class="sp-section-icon">${icon('target', 18)}</span><h2>연습 목표</h2></header><p>${esc(scenario.goal)}</p>${keyAction}</section>
        ${memoryCard()}${reportCard()}
        ${expressionList.length ? `<section class="sp-card"><header><span class="sp-section-icon">${icon('book-open', 18)}</span><h2>연습 표현</h2></header>${expressionList.map(expressionRow).join('')}</section>` : ''}</aside></div>`
      }
      </div>`;
    const nextLog = container.querySelector('.sp-log');
    if (nextLog) nextLog.scrollTop = nearEnd ? nextLog.scrollHeight : previousY;
    if (oldResult) {
      const result = view.querySelector('.mt-feedback');
      result?.querySelectorAll('input[type="checkbox"]').forEach((box, i) => {
        box.checked = !!selfChecks[i];
      });
      const sample = result?.querySelector('details');
      if (sample) sample.open = !!sampleOpen;
    }
    const canvas = container.querySelector('.sp-pitch');
    if (canvas)
      drawContour(
        canvas,
        lastReport.metrics.contour,
        lastReport.metrics.lowHz,
        lastReport.metrics.highHz,
      );
    if (recordingNow()) drawWave();
  }
  function drawContour(canvas, contour, low, high) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.strokeStyle = getComputedStyle(canvas).color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    let connected = false;
    contour.forEach((hz, i) => {
      if (!hz) {
        connected = false;
        return;
      }
      const x = 2 + (i * (canvas.width - 4)) / Math.max(1, contour.length - 1);
      const range = Math.max(high - low, 20);
      const y = Math.max(
        2,
        Math.min(
          canvas.height - 2,
          canvas.height / 2 - ((hz - (low + high) / 2) / range) * (canvas.height - 9),
        ),
      );
      if (connected) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
      connected = true;
    });
    ctx.stroke();
  }
  let player = null;
  function stopPlayback() {
    voicePlayer.stop();
    if (player) {
      player.pause();
      player = null;
    }
    container.querySelectorAll('audio').forEach(audio => audio.pause());
  }
  function speak(content, automatic = false) {
    if (!content || recordingNow() || (automatic && document.querySelector('dialog[open]'))) return;
    stopPlayback();
    voicePlayer.play(content, options.getNarrator(), {
      kind: automatic ? 'automatic' : 'example',
      onError: message => {
        if (alive) {
          notice = message;
          render();
        }
      },
    });
  }
  async function listen(url, segment) {
    if (!url || recordingNow()) return;
    stopPlayback();
    const audio = new Audio(url);
    player = audio;
    if (segment) {
      audio.currentTime = Math.max(0, segment.start - 0.1);
      audio.ontimeupdate = () => {
        if (audio.currentTime >= segment.end + 0.15) audio.pause();
      };
    }
    try {
      await audio.play();
    } catch {
      if (alive && player === audio) {
        notice = '녹음을 재생할 수 없어요.';
        render();
      }
    }
  }
  function recordingNow() {
    return phase === 'recording' && !!mic;
  }
  function drawWave() {
    if (animation) cancelAnimationFrame(animation);
    const canvas = container.querySelector('.sp-wave');
    const clock = container.querySelector('.sp-clock');
    if (!canvas || !mic) return;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.strokeStyle = getComputedStyle(canvas).color;
      ctx.lineWidth = 2;
    }
    const data = visual ? new Uint8Array(visual.analyser.fftSize) : null;
    const refresh = () => {
      if (!recordingNow() || !alive) return;
      if (clock) clock.textContent = fmt((Date.now() - mic.started) / 1000);
      if (ctx && data && visual) {
        visual.analyser.getByteTimeDomainData(data);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.beginPath();
        for (let i = 0; i < data.length; i++) {
          const x = (i * canvas.width) / (data.length - 1),
            y = (data[i] / 128 - 1) * 42 + canvas.height / 2;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      animation = requestAnimationFrame(refresh);
    };
    refresh();
  }
  function releaseMic() {
    voicePlayer.setCaptureActive(false);
    clearTimeout(timer);
    if (animation) cancelAnimationFrame(animation);
    animation = null;
    mic?.stream.getTracks().forEach(track => track.stop());
    if (visual) {
      visual.context.close().catch(() => {});
      visual = null;
    }
    mic = null;
  }
  async function startMic() {
    if (isBusy() || pending) return;
    const online = turnOnline();
    const production = productionEnabled();
    const withAudio = !!brief && online && includeAudio;
    captureOnline = online;
    phase = 'permission';
    notice = '';
    stopPlayback();
    voicePlayer.setCaptureActive(true);
    render();
    let stream;
    try {
      if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined')
        throw new Error('이 기기에서 마이크 녹음을 지원하지 않아요. 음성 파일을 선택해 주세요.');
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!alive || finished) {
        stream.getTracks().forEach(t => t.stop());
        return;
      }
      const preferred = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'].find(type =>
        MediaRecorder.isTypeSupported(type),
      );
      const recorder = new MediaRecorder(stream, preferred ? { mimeType: preferred } : undefined);
      const chunks = [];
      mic = { stream, recorder, started: Date.now() };
      try {
        const context = new AudioContext(),
          analyser = context.createAnalyser();
        analyser.fftSize = 256;
        visual = { context, analyser };
        context.createMediaStreamSource(stream).connect(analyser);
      } catch {
        /* The recording can still proceed without a live waveform. */
      }
      recorder.ondataavailable = e => {
        if (e.data.size) chunks.push(e.data);
      };
      recorder.onerror = () => {
        recorder.onstop = null;
        releaseMic();
        captureOnline = null;
        phase = 'idle';
        notice = '녹음이 중단됐어요. 마이크 연결을 확인하고 다시 녹음해 주세요.';
        render();
      };
      recorder.onstop = () => {
        releaseMic();
        if (alive && !finished)
          acceptAudio(
            new Blob(chunks, { type: recorder.mimeType || preferred || 'audio/webm' }),
            online,
            production,
            withAudio,
          );
      };
      recorder.start(250);
      phase = 'recording';
      render();
      timer = setTimeout(() => {
        if (recorder.state === 'recording') recorder.stop();
      }, 120000);
    } catch (error) {
      stream?.getTracks().forEach(t => t.stop());
      if (!alive || finished) return;
      releaseMic();
      phase = 'idle';
      captureOnline = null;
      notice = ['NotAllowedError', 'SecurityError'].includes(error.name)
        ? '마이크 권한이 필요해요. 시스템 설정에서 마이크를 허용하거나 음성 파일을 선택해 주세요.'
        : error.name === 'NotFoundError'
          ? '연결된 마이크를 찾지 못했어요. 마이크를 연결하거나 음성 파일을 선택해 주세요.'
          : errorText(error);
      render();
    }
  }
  async function refreshKey(strict = false) {
    const read = ++settingsRead;
    try {
      const settings = await api?.getSettings?.();
      if (alive && read === settingsRead) hasKey = !!settings?.hasKey;
    } catch (error) {
      if (strict) throw error;
    }
  }
  async function acceptAudio(blob, online, production, withAudio, mimeType = blob.type) {
    if (!alive || finished) return;
    captureOnline = online;
    phase = 'measure';
    notice = '';
    render();
    if (!blob.size || blob.size > 24_000_000) {
      phase = 'idle';
      captureOnline = null;
      notice = '24MB 이하의 비어 있지 않은 음성 파일을 선택해 주세요.';
      render();
      return;
    }
    let metrics = null;
    try {
      metrics = await measureBlob(blob);
    } catch (error) {
      if (error.message?.includes('5분')) {
        phase = 'idle';
        captureOnline = null;
        notice = error.message;
        render();
        return;
      }
    }
    if (!alive || finished) return;
    if (metrics && !metrics.hasSignal) {
      phase = 'idle';
      captureOnline = null;
      notice = '녹음에서 소리가 거의 들리지 않아요. 마이크를 확인하고 다시 녹음해 주세요.';
      render();
      return;
    }
    const url = URL.createObjectURL(blob);
    urls.add(url);
    pending = {
      id: crypto.randomUUID(),
      blob,
      mimeType,
      metrics,
      url,
      focus,
      online,
      production,
      withAudio,
      ...(brief ? { mode: 'speaking' } : {}),
    };
    captureOnline = null;
    await sendPending();
  }
  function storeMeetingReview(item, learner, result) {
    const now = Date.now();
    const { url, ...savedTurn } = learner;
    options.onComplete?.({
      id: item.id,
      scenarioId: scenario.id,
      title: scenario.title,
      mode: item.mode,
      date: new Date(now).toISOString(),
      durationSec: Math.max(1, Math.round((now - attemptStarted) / 1000)),
      turns: 1,
      shadowCount: 0,
      history: [savedTurn],
      feedback: learner.feedback,
      meetingReview: {
        mode: item.mode,
        brief,
        result,
        answer: item.transcript || '',
        source: learner.source,
      },
    });
  }
  function announce(kind, item, text) {
    if (!text?.trim()) return;
    publishResult(
      kind,
      item.id,
      free ? 'window' : 'session:' + (brief ? item.id : sessionId),
      {
        title: scenario.title,
        text,
      },
      !free,
    );
  }
  async function sendPending() {
    const item = pending;
    if (!item || !alive || finished) return;
    phase = 'reply';
    notice = '';
    render();
    try {
      if (item.online) await refreshKey(true);
      if (!alive || finished) return;
      if (item.online && !hasKey)
        throw new Error('이 요청을 보내려면 설정에서 API 키를 연결해 주세요.');
      if (item.online && item.blob && !item.transcript) {
        phase = 'transcribe';
        render();
        const bytes = await item.blob.arrayBuffer();
        if (!alive || finished) return;
        const result = await api.transcribe({ bytes, mimeType: item.mimeType });
        item.transcript = result?.text?.trim();
        announce('transcript', item, item.transcript);
        if (!alive || finished) return;
        item.words = Array.isArray(result?.words) ? result.words : [];
        if (!item.transcript)
          throw new Error(
            '영어 음성을 인식하지 못했어요. 녹음 상태를 확인한 후 다시 시도해 주세요.',
          );
      }
      if (item.focus) {
        lastShadow = {
          id: item.id,
          online: item.online,
          production: item.production,
          target: item.focus.text,
          cue: item.focus.cue,
          heard: item.transcript || '',
          url: item.url,
          blob: item.blob,
          revisit: item.transcript ? wordsToRevisit(item.focus.text, item.transcript) : [],
        };
        shadowCount++;
        focus = null;
      } else {
        phase = 'reply';
        render();
        let response;
        if (!item.online)
          response = brief ? {} : { reply: guidePrompts[turnCount() % guidePrompts.length] };
        else if (free)
          response = await api.freeReply({ requestId: item.id, transcript: item.transcript });
        else if (brief) {
          const { paragraph, terms, points } = brief;
          if (item.withAudio && !item.wav) item.wav = await recordingToWav(item.blob);
          if (!alive || finished || pending !== item) return;
          response = await api.reply({
            scenario: {
              title: scenario.title,
              goal: scenario.goal,
              role: scenario.role,
              brief: { paragraph, terms, points },
            },
            history: [],
            transcript: item.transcript,
            mode: item.mode,
            ...(item.withAudio ? { audio: item.wav } : {}),
          });
        } else
          response = await api.reply({
            scenario: { title: scenario.title, goal: scenario.goal, role: scenario.role },
            history: history
              .filter(h => h.online !== false && !h.untranscribed)
              .map(({ role, content }) => ({ role, content }))
              .slice(-16),
            transcript: item.transcript,
          });
        if ((!brief || item.online) && !response?.reply?.trim())
          throw new Error('튜터의 답변을 가져오지 못했어요. 다시 시도해 주세요.');
        observe(item, response.feedback || '', response.expression || '');
        if (free && item.online) {
          Promise.resolve()
            .then(() => options.onMemoryChanged?.())
            .catch(() => {});
          refreshMemory().then(() => {
            if (alive && !finished) render();
          });
        }
        const learner = {
          role: 'user',
          content: item.transcript || '음성 답변을 녹음했어요.',
          url: item.url,
          untranscribed: !item.transcript,
          ...(!free && item.online ? { observationId: item.id } : {}),
          ...(brief && item.online
            ? {
                meeting: {
                  points: brief.points,
                  coverage: response.coverage,
                  revision: response.revision,
                  rubric: response.rubric,
                },
              }
            : {}),
          source: item.blob ? (item.transcript ? 'Whisper 전사' : '로컬 녹음') : '텍스트',
          feedback: response.feedback || '',
          online: item.online,
        };
        // A grading request already submitted can finish while the learner is on another page.
        if (brief) storeMeetingReview(item, learner, item.online ? response : null);
        if (item.online) announce('feedback', item, response.feedback);
        if (!alive || finished) return;
        latestFeedback = learner.feedback;
        if (brief) {
          reviewingBrief = true;
          briefResult = item.online ? response : null;
          latestExpression = null;
        }
        if (response.expression && response.meaning)
          latestExpression = { text: response.expression, meaning: response.meaning };
        history.push(learner);
        if (response.reply)
          history.push({
            role: 'assistant',
            content: response.reply,
            label: item.online ? 'AI 튜터' : '연습 가이드',
            online: item.online,
          });
        lastShadow = null;
        inputOpen = false;
        draft = '';
        draftOnline = null;
      }
      if (item.blob) lastReport = { metrics: item.metrics, url: item.url, words: item.words };
      pending = null;
      phase = 'idle';
      render();
      if (autoVoice() && !item.focus && !brief) speak(history[history.length - 1].content, true);
      if (brief && reviewingBrief) {
        container.querySelector('h1')?.focus({ preventScroll: true });
        window.scrollTo(0, 0);
      }
    } catch (error) {
      if (!alive || finished) return;
      phase = 'idle';
      notice = errorText(error);
      render();
    }
  }
  async function assessShadow() {
    const sample = lastShadow;
    if (!sample?.blob || !hasKey || isBusy() || pending || sample.advice) return;
    phase = 'assess';
    sample.adviceError = '';
    stopPlayback();
    render();
    try {
      const bytes = await recordingToWav(sample.blob);
      if (!alive || finished) return;
      const advice = await api.assessPronunciation({ bytes, reference: sample.target });
      announce(
        'feedback',
        sample,
        [advice.observation, advice.exercise].filter(Boolean).join('\n'),
      );
      if (advice.clarity === 'clear' && advice.observation && sample.heard) {
        observe(
          { ...sample, transcript: sample.heard },
          advice.observation + ' ' + advice.exercise,
          advice.referencePart || sample.target,
          {
            source: 'recording',
            target: sample.target,
            observation: advice.observation,
            exercise: advice.exercise,
          },
        );
      }
      if (!alive || finished) return;
      sample.advice = advice;
      latestPronunciation = { target: sample.target, ...advice };
    } catch (error) {
      sample.adviceError = errorText(error);
    } finally {
      if (alive && !finished) {
        phase = 'idle';
        render();
      }
    }
  }
  function persist() {
    if (brief || persisted || (!turnCount() && !shadowCount)) return;
    const saved = options.onComplete?.({
      id: sessionId,
      scenarioId: scenario.id,
      title: scenario.title,
      date: new Date(endedAt || Date.now()).toISOString(),
      durationSec: Math.max(1, Math.round(((endedAt || Date.now()) - started) / 1000)),
      turns: turnCount(),
      shadowCount,
      ...(!free
        ? {
            history: history.map(({ role, content, feedback, observationId, meeting }) => ({
              role,
              content,
              ...(feedback ? { feedback } : {}),
              ...(observationId ? { observationId } : {}),
              ...(meeting ? { meeting } : {}),
            })),
            feedback: latestFeedback || latestPronunciation?.exercise || '',
            ...(latestPronunciation ? { pronunciation: latestPronunciation } : {}),
          }
        : {}),
    });
    persisted = saved !== false;
  }
  function stopCapture() {
    if (mic) {
      mic.recorder.onstop = null;
      mic.recorder.onerror = null;
      if (mic.recorder.state !== 'inactive') mic.recorder.stop();
    }
    releaseMic();
  }
  function resetMeetingAttempt(mode) {
    stopPlayback();
    urls.forEach(url => URL.revokeObjectURL(url));
    urls.clear();
    history.length = 0;
    meetingMode = mode;
    attemptStarted = Date.now();
    reviewingBrief = false;
    briefResult = null;
    briefHints = false;
    lastReport = null;
    latestExpression = null;
    latestFeedback = '';
    draft = '';
    draftOnline = null;
    draftProduction = false;
    includeAudio = false;
    fileIncludeAudio = false;
    notice = '';
    options.onMeetingMode?.(mode);
    render();
    container.querySelector(mode === 'writing' ? '#sp-typed' : '[data-act="record"]')?.focus();
  }
  function finish() {
    if (finished) return;
    if (brief) {
      options.onExit?.();
      return;
    }
    finished = true;
    endedAt = Date.now();
    stopCapture();
    stopPlayback();
    phase = 'idle';
    persist();
    if (!turnCount() && !shadowCount) {
      options.onExit?.();
      return;
    }
    render();
  }
  async function click(event) {
    const target = event.target.closest('button[data-act]');
    if (!target || !container.contains(target) || target.disabled) return;
    const action = target.dataset.act,
      index = Number(target.dataset.index);
    const list =
      latestExpression && !phrases.some(p => p.text === latestExpression.text)
        ? [latestExpression, ...phrases]
        : phrases;
    const p = brief ? latestExpression : list[index];
    if (action === 'end') return finish();
    if (action === 'home') return options.onExit?.();
    if (action === 'speak') return speak(history[index]?.content);
    if (action === 'play-recording') return listen(history[index]?.url);
    if (action === 'hear-phrase') return speak(p?.text);
    if (action === 'hear-focus') return speak(focus?.text);
    if (action === 'hear-shadow') return speak(lastShadow?.target);
    if (action === 'hear-word') return listen(lastReport?.url, lastReport?.words?.[index]);
    if (action === 'play-shadow') return listen(lastShadow?.url);
    if (action === 'save-phrase' && p && !saved.has(p.text)) {
      options.onSaveExpression?.(p);
      saved.add(p.text);
      render();
      return;
    }
    if (action === 'stop' && recordingNow()) {
      phase = 'measure';
      if (mic.recorder.state === 'recording') mic.recorder.stop();
      render();
      return;
    }
    if (action === 'brief-hints') {
      briefHints = !briefHints;
      render();
      container.querySelector('[data-act="brief-hints"]')?.focus({ preventScroll: true });
      return;
    }
    if (isBusy()) return;
    if (action === 'assess-shadow') return assessShadow();
    if (action === 'settings') {
      await options.onSettings?.();
      await refreshKey();
      render();
      return;
    }
    if (action === 'retry') return sendPending();
    if (action === 'retry-transcript' && pending?.withAudio && pending.transcript) {
      pending.withAudio = false;
      delete pending.wav;
      includeAudio = false;
      return sendPending();
    }
    if (action === 'discard') {
      if (pending?.url) {
        URL.revokeObjectURL(pending.url);
        urls.delete(pending.url);
      }
      pending = null;
      notice = '';
      render();
      return;
    }
    if (pending) return;
    if (brief && (action === 'mode-speaking' || action === 'mode-writing')) {
      const mode = action === 'mode-speaking' ? 'speaking' : 'writing';
      if (mode === meetingMode || reviewingBrief) return;
      if (draft.trim() && !window.confirm('작성 중인 글을 지우고 Speaking으로 전환할까요?')) return;
      resetMeetingAttempt(mode);
      return;
    }
    if (action === 'next-brief' && brief) {
      if (draft.trim() && !window.confirm('작성 중인 답변을 지우고 다른 회의 상황을 열까요?'))
        return;
      options.onNextBrief?.();
      return;
    }
    if (brief && reviewingBrief && (action === 'repeat-brief' || action === 'other-mode')) {
      resetMeetingAttempt(
        action === 'repeat-brief'
          ? meetingMode
          : meetingMode === 'writing'
            ? 'speaking'
            : 'writing',
      );
      return;
    }
    if (action === 'repeat-shadow' && lastShadow) {
      focus = { text: lastShadow.target, cue: lastShadow.cue };
      inputOpen = false;
      return startMic();
    }
    if (action === 'record' && (!brief || meetingMode === 'speaking')) return startMic();
    if (action === 'upload' && (!brief || meetingMode === 'speaking')) {
      captureOnline = turnOnline();
      fileProduction = productionEnabled();
      fileIncludeAudio = !!brief && captureOnline && includeAudio;
      fileInput.value = '';
      fileInput.click();
      return;
    }
    if (action === 'type' && !brief) {
      if (!inputOpen && (!draft.trim() || draftOnline === null)) {
        draftOnline = turnOnline();
        draftProduction = productionEnabled();
      }
      inputOpen = !inputOpen;
      notice = '';
      render();
      container.querySelector('#sp-typed')?.focus();
      return;
    }
    if (action === 'shadow' && p) {
      focus = { text: p.example || p.text, cue: p.cue };
      notice = '';
      inputOpen = false;
      render();
      speak(focus.text);
    }
    if (action === 'cancel-focus') {
      focus = null;
      notice = '';
      stopPlayback();
      render();
    }
  }
  function submit(event) {
    if (!event.target.matches('.sp-form')) return;
    event.preventDefault();
    const transcript = draft.trim();
    if (
      !transcript ||
      isBusy() ||
      pending ||
      (brief && (meetingMode !== 'writing' || reviewingBrief))
    )
      return;
    pending = {
      id: crypto.randomUUID(),
      transcript,
      online: draftOnline ?? turnOnline(),
      production: draftProduction,
      ...(brief ? { mode: 'writing' } : {}),
    };
    sendPending();
  }
  function change(event) {
    if (event.target.id === 'rubric-audio' && meetingMode === 'speaking' && !isBusy() && !pending) {
      includeAudio = event.target.checked;
      return;
    }
    if (!event.target.matches('.sp-file') || isBusy() || pending) return;
    if (brief && (meetingMode !== 'speaking' || reviewingBrief)) return;
    const file = event.target.files?.[0];
    if (!file) {
      captureOnline = null;
      render();
      return;
    }
    const mimeType = fileType(file);
    if (!mimeType) {
      captureOnline = null;
      notice = 'WAV, MP3, M4A 또는 WebM 등 지원하는 음성 파일을 선택해 주세요.';
      render();
      return;
    }
    const production = fileProduction ?? productionEnabled();
    fileProduction = null;
    stopPlayback();
    acceptAudio(file, turnOnline(), production, fileIncludeAudio, mimeType);
  }
  function input(event) {
    if (event.target.id !== 'sp-typed') return;
    draft = event.target.value;
    if (!brief || meetingMode !== 'writing') return;
    if (draftOnline === null && draft.trim()) {
      draftOnline = hasKey;
      draftProduction = productionEnabled();
    }
    if (!draft.trim()) {
      draftOnline = null;
      draftProduction = false;
    }
    container.querySelector('[data-word-count]').textContent = wordCount(draft) + '단어';
    event.target.form.querySelector('button[type="submit"]').disabled = !draft.trim();
  }
  async function onFocus() {
    if (!autoVoice()) voicePlayer.stop('automatic');
    const previous = hasKey;
    await refreshKey();
    if (free && hasKey) await refreshMemory();
    if (alive && (free || previous !== hasKey)) render();
  }
  fileInput.oncancel = () => {
    captureOnline = null;
    fileProduction = null;
    render();
  };
  container.addEventListener('click', click);
  container.addEventListener('submit', submit);
  container.addEventListener('input', input);
  container.addEventListener('change', change);
  window.addEventListener('cadence:settings-opening', stopPlayback);
  window.addEventListener('focus', onFocus);
  window.addEventListener('cadence:settings-changed', onFocus);
  render();
  refreshKey().then(async () => {
    initialModeReady = true;
    await refreshMemory();
    if (!alive || finished) return;
    if (
      free &&
      hasKey &&
      history.length === 1 &&
      !isBusy() &&
      (memory?.recent.length || memory?.topics.length)
    ) {
      history[0].content =
        'Welcome back! Would you like to pick up where we left off or start a new topic?';
    }
    render();
    if (autoVoice() && !brief && !isBusy() && history.length === 1) speak(history[0].content, true);
  });
  return function cleanup() {
    if (!alive) return;
    alive = false;
    stopCapture();
    stopPlayback();
    persist();
    urls.forEach(url => URL.revokeObjectURL(url));
    container.removeEventListener('click', click);
    container.removeEventListener('submit', submit);
    container.removeEventListener('input', input);
    container.removeEventListener('change', change);
    window.removeEventListener('cadence:settings-opening', stopPlayback);
    window.removeEventListener('focus', onFocus);
    window.removeEventListener('cadence:settings-changed', onFocus);
    fileInput.oncancel = null;
  };
}
