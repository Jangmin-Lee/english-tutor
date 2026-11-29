const assert = require('node:assert/strict');

// This function runs in the Electron renderer so Chromium resolves the actual
// scroll limits, element bounds and pointer targets.
function inspectTabs() {
  const nav = document.querySelector('.cd-tabs');
  const buttons = [...nav.querySelectorAll('[data-nav]')];
  const bounds = nav.getBoundingClientRect();
  const tabs = buttons.map((button, index) => {
    const { left, right, top, bottom, width, height } = button.getBoundingClientRect();
    const label = document.createRange();
    label.selectNodeContents(button.querySelector('span'));
    const text = label.getBoundingClientRect();
    const centerX = left + width / 2;
    const centerY = top + height / 2;
    const points = [
      [centerX, centerY],
      [left + 4, centerY],
      [right - 4, centerY],
      [centerX, top + 4],
      [centerX, bottom - 4],
    ];
    return {
      route: button.dataset.nav,
      visible:
        button.checkVisibility() &&
        left >= Math.max(0, bounds.left) - 1 &&
        right <= Math.min(innerWidth, bounds.right) + 1 &&
        top >= 0 &&
        bottom <= innerHeight + 1,
      completeLabel: text.width > 0 && text.left >= left - 1 && text.right <= right + 1,
      separate: index === 0 || buttons[index - 1].getBoundingClientRect().right <= left + 1,
      usableTarget:
        width >= 44 &&
        height >= 44 &&
        points.every(([x, y]) => button.contains(document.elementFromPoint(x, y))),
    };
  });
  return {
    tabs,
    menuFits: nav.scrollWidth <= nav.clientWidth + 1,
    pageFits: document.documentElement.scrollWidth <= innerWidth + 1,
  };
}

module.exports = async function checkCompactNavigation(ui) {
  const { tabs, menuFits, pageFits } = await ui.run('(' + inspectTabs.toString() + ')()');
  assert.deepEqual(
    tabs.map(tab => tab.route),
    ['home', 'explore', 'workplace', 'interview', 'learning'],
    'All primary groups should be available in the compact navigation in menu order',
  );
  assert.ok(menuFits, 'All five primary buttons should fit the compact viewport');
  assert.ok(pageFits, 'The compact layout must not overflow the page horizontally');
  for (const tab of tabs) {
    assert.ok(tab.visible && tab.completeLabel, 'Entire button and label should fit: ' + tab.route);
    assert.ok(tab.separate, 'Neighbouring buttons should not overlap: ' + tab.route);
    assert.ok(tab.usableTarget, 'Full touch target should receive pointer input: ' + tab.route);
  }
};
