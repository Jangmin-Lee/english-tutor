// Cadence · 초급 홈 연습 카드 (CAD-020-D)
// 순수 마크업 함수입니다. 이벤트, 저장, 녹음기, 음성 재생은 컨트롤러가 맡습니다.

import { icon } from './icons.js';

const SOURCE = 'Could I get a small iced latte, please?';
const STAGES = ['first', 'waiting', 'recall', 'overdue', 'complete'];

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

function esc(value) {
  return String(value).replace(/[&<>"']/g, ch => ESCAPES[ch]);
}

function sourceOf(example) {
  return typeof example === 'string' && example.trim() ? example.trim() : SOURCE;
}

// 원문에서 바꿀 단어 자리만 비운 틀. 바꿀 단어가 없으면 틀을 내지 않습니다.
function frameOf(source) {
  const match = /\blatte\b/i.exec(source);
  if (!match) return '';
  const before = esc(source.slice(0, match.index));
  const after = esc(source.slice(match.index + match[0].length));
  return `${before}<span class="beginner-blank"><span class="beginner-sr" lang="ko">빈칸</span></span>${after}`;
}

function answerArea({ sub, title, typeLabel, finishLabel, typing }) {
  return `
    <div class="beginner-answer" role="group" aria-labelledby="beginner-answer-title">
      <${sub} class="beginner-subtitle" id="beginner-answer-title">${title}</${sub}>
      <div class="beginner-mic" data-beginner-mic></div>
      <button type="button" class="beginner-button" data-beginner-action="type" aria-expanded="${!!typing}" aria-controls="beginner-type-panel">${icon('keyboard', 17)}글로 답하기</button>
      <div class="beginner-type" id="beginner-type-panel" data-beginner-type-panel ${typing ? '' : 'hidden'}>
        <label class="beginner-label" for="beginner-answer">${typeLabel}</label>
        <textarea class="beginner-textarea" id="beginner-answer" data-beginner-answer lang="en" maxlength="280" rows="3"></textarea>
      </div>
      <div class="beginner-finish">
        <button type="button" class="beginner-button beginner-button--primary" data-beginner-action="finish" aria-describedby="beginner-finish-note" disabled>${finishLabel}</button>
        <p class="beginner-note" id="beginner-finish-note">녹음을 마치거나 문장을 쓰면 저장할 수 있어요.</p>
      </div>
      <p class="beginner-status" data-beginner-status role="status"></p>
    </div>`;
}

function compact({ stage, head, title, text, action }) {
  return `
<section class="beginner-card" data-beginner-stage="${stage}" data-beginner-expanded="false" aria-labelledby="beginner-title">
  <div class="beginner-compact">
    <div class="beginner-compact-text">
      <${head} class="beginner-title" id="beginner-title" data-beginner-title tabindex="-1">${title}</${head}>
      <p class="beginner-lead">${text}</p>
    </div>
    <button type="button" class="beginner-button" data-beginner-action="expand" aria-expanded="false">${action}</button>
  </div>
</section>`;
}

function hintContent({ stage, source }) {
  const when = stage === 'overdue' ? '지난번에' : '어제';
  const frame = frameOf(source);
  return `
        <p class="beginner-hint-lead">${when} 연습한 문장이에요.</p>
        <p class="beginner-source" lang="en">${esc(source)}</p>
        <button type="button" class="beginner-button" data-beginner-action="listen">${icon('volume-2', 17)}이 문장 다시 듣기</button>${
          frame
            ? `
        <p class="beginner-hint-lead">오늘은 빈칸에 들어갈 말만 바꾸면 돼요.</p>
        <p class="beginner-frame" lang="en">${frame}</p>`
            : ''
        }`;
}

function hintMarkup({ stage, hint, source }) {
  const content = hintContent({ stage, source });
  const template = `<template data-beginner-hint-template>${content}
      </template>`;
  const closed = '<div class="beginner-hint" id="beginner-hint" data-beginner-hint hidden></div>';
  const open = `<div class="beginner-hint" id="beginner-hint" data-beginner-hint>${content}
      </div>`;
  return `${template}\n      ${hint ? open : closed}`;
}

function firstCard({ head, sub, source, typing }) {
  const marked = esc(source).replace(/\blatte\b/i, '<span class="beginner-word">$&</span>');
  return `
<section class="beginner-card" data-beginner-stage="first" data-beginner-expanded="true" aria-labelledby="beginner-title">
  <${head} class="beginner-title" id="beginner-title" data-beginner-title tabindex="-1">카페에서 한 문장 말하기</${head}>
  <p class="beginner-lead">먼저 듣고, 단어 하나만 바꿔서 말해 보세요.</p>
  <div class="beginner-body">
    <div class="beginner-model">
      <p class="beginner-sentence" lang="en">${marked}</p>
      <p class="beginner-meaning">작은 아이스 라테 한 잔 주시겠어요?</p>
      <button type="button" class="beginner-button beginner-button--primary" data-beginner-action="listen">${icon('volume-2', 17)}예문 듣기</button>
      <div class="beginner-swap">
        <p class="beginner-swap-words"><span lang="en">latte</span> <span>대신</span> <strong lang="en">tea</strong></p>
        <p class="beginner-swap-task">이번에는 라테 대신 아이스티 한 잔을 주문해 보세요.</p>
      </div>
    </div>
    ${answerArea({
      sub,
      title: '바꾼 문장 말하기',
      typing,
      typeLabel: '바꾼 문장 전체를 영어로 써 보세요',
      finishLabel: '오늘 연습 저장',
    })}
  </div>
</section>`;
}

function recallCard({ stage, head, sub, hint, source, typing }) {
  const overdue = stage === 'overdue';
  const title = overdue ? '지난번 문장 떠올리기' : '어제 문장 떠올리기';
  const lead = overdue
    ? '지난번에 연습한 주문 표현을 다시 써 보세요.'
    : '어제 연습한 주문 표현을 다시 써 보세요.';
  return `
<section class="beginner-card" data-beginner-stage="${stage}" data-beginner-expanded="true" aria-labelledby="beginner-title">
  <${head} class="beginner-title" id="beginner-title" data-beginner-title tabindex="-1">${title}</${head}>
  <p class="beginner-lead">${lead}</p>
  <div class="beginner-body">
    <div class="beginner-model">
      <p class="beginner-situation">작은 아이스커피 한 잔 주세요.</p>
      <button type="button" class="beginner-button" data-beginner-action="hint" aria-expanded="${hint ? 'true' : 'false'}" aria-controls="beginner-hint">${overdue ? '지난번' : '어제'} 문장 힌트</button>
      ${hintMarkup({ stage, hint, source })}
    </div>
    ${answerArea({
      sub,
      title: '영어로 주문하기',
      typing,
      typeLabel: '떠올린 문장을 영어로 써 보세요',
      finishLabel: '복습 저장',
    })}
  </div>
</section>`;
}

function waitingCard({ head }) {
  return `
<section class="beginner-card" data-beginner-stage="waiting" aria-labelledby="beginner-title">
  <${head} class="beginner-title" id="beginner-title" data-beginner-title tabindex="-1">오늘 연습을 저장했어요</${head}>
  <p class="beginner-lead">내일 홈에서 오늘 배운 표현으로 다른 음료를 주문해 보세요.</p>
</section>`;
}

function completeCard({ head }) {
  return `
<section class="beginner-card" data-beginner-stage="complete" aria-labelledby="beginner-title">
  <${head} class="beginner-title" id="beginner-title" data-beginner-title tabindex="-1">카페 주문 복습을 마쳤어요</${head}>
  <p class="beginner-lead">같은 표현으로 두 가지 음료를 주문해 봤어요.</p>
  <button type="button" class="beginner-button" data-start="cafe-order">카페에서 대화하기</button>
</section>`;
}

export function beginnerView({
  stage,
  expanded = true,
  hint = false,
  typing = false,
  example,
  primary = false,
} = {}) {
  const current = STAGES.includes(stage) ? stage : 'first';
  const head = primary ? 'h1' : 'h2';
  const sub = primary ? 'h2' : 'h3';
  const source = sourceOf(example);

  if (current === 'waiting') return waitingCard({ head });
  if (current === 'complete') return completeCard({ head });

  if (!expanded) {
    if (current === 'first') {
      return compact({
        stage: current,
        head,
        title: '카페에서 한 문장 말하기',
        text: '듣고, 단어 하나만 바꿔 말하는 짧은 연습이에요.',
        action: '연습 열기',
      });
    }
    return compact({
      stage: current,
      head,
      title: current === 'overdue' ? '지난번 문장 떠올리기' : '어제 문장 떠올리기',
      text: `${current === 'overdue' ? '지난번에' : '어제'} 연습한 카페 주문 표현을 떠올려 보는 복습이 남아 있어요.`,
      action: '복습 열기',
    });
  }

  if (current === 'first') return firstCard({ head, sub, source, typing });
  return recallCard({ stage: current, head, sub, hint, source, typing });
}
