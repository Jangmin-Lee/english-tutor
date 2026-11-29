const assert = require('node:assert/strict');

const primary = route => ':is(.cd-rail-nav, .cd-tabs) [data-nav="' + route + '"]';
const section = route => '.cd-section-nav [data-nav="' + route + '"]';

const groups = [
  ['home', '홈', []],
  ['explore', '대화 연습', ['explore', 'free']],
  ['workplace', '업무 영어', ['workplace', 'meeting', 'rephrase']],
  ['interview', '면접 준비', ['interview', 'experience']],
  ['learning', '내 학습', ['learning', 'notebook', 'phrase-library', 'history']],
];

// Read the live, visible navigation even when both viewport layouts exist in the DOM.
function inspectNavigation() {
  const buttons = selector =>
    [...document.querySelectorAll(selector)].filter(el => el.checkVisibility());
  const main = buttons(':is(.cd-rail-nav, .cd-tabs) [data-nav]');
  const children = buttons('.cd-section-nav [data-nav]');
  const selected = items =>
    items
      .filter(el => el.matches('[aria-current]:not([aria-current="false"])'))
      .map(el => el.dataset.nav);
  return {
    menu: main.map(el => [el.dataset.nav, el.textContent.trim()]),
    children: children.map(el => el.dataset.nav),
    selectedGroup: selected(main),
    selectedChild: selected(children),
  };
}

async function checkCurrent(web, group, child) {
  const state = await web.executeJavaScript('(' + inspectNavigation + ')()');
  assert.deepEqual(state.selectedGroup, [group], 'Selected primary menu');
  assert.deepEqual(state.selectedChild, child ? [child] : [], 'Selected section destination');
  return state;
}

// Exercise each sibling from its real menu, then leave the caller on the home screen.
async function checkGroupedMenus(web, ui) {
  const { menu } = await checkCurrent(web, 'home');
  assert.deepEqual(
    menu,
    groups.map(([route, label]) => [route, label]),
  );
  for (const [group, , children] of groups.slice(1)) {
    await ui.click(primary(group));
    const state = await checkCurrent(web, group, group);
    assert.deepEqual(state.children, children);
    for (const child of children) {
      const css = section(child);
      const reachable = await ui.run(`(() => {
        const button = document.querySelector(${JSON.stringify(css)});
        button.focus();
        const rect = button.getBoundingClientRect();
        const center = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
        return document.activeElement === button && !button.disabled && button.contains(center);
      })()`);
      assert.ok(reachable, 'Section button must accept keyboard focus and pointer input: ' + child);
      await ui.click(css);
      await checkCurrent(web, group, child);
      await ui.until(
        'document.querySelector("#page-content h1")?.checkVisibility()',
        'Open ' + child,
      );
    }
  }
  await ui.click(primary('home'));
  await checkCurrent(web, 'home');
}

module.exports = { primary, section, checkCurrent, checkGroupedMenus };
