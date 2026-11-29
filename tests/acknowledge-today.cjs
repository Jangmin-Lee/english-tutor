// Existing flows use the same daily acknowledgement control as a learner.
// These harnesses run Electron with temporary profiles and deliver no OS banners.
const { Notification } = require('electron');
Notification.isSupported = () => false;

module.exports = async function acknowledgeToday(web) {
  await web.executeJavaScript(
    `(async () => {
    if ((await window.cadence.getDailyReview()).acknowledged) return;
    const deadline = performance.now() + 8000;
    while (performance.now() < deadline) {
      const button = document.querySelector('dialog[open] [data-daily-ack]:enabled');
      if (button) {
        button.click();
        while (performance.now() < deadline) {
          if (!document.querySelector('.daily-review-dialog[open]') &&
              (await window.cadence.getDailyReview()).acknowledged) return;
          await new Promise(resolve => setTimeout(resolve, 20));
        }
        break;
      }
      await new Promise(resolve => setTimeout(resolve, 20));
    }
    throw new Error('Daily acknowledgement did not finish');
  })()`,
    true,
  );
};
