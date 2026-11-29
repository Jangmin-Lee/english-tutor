const path = require('node:path');
const { createHash } = require('node:crypto');

const copy = {
  reminder: ['영어 연습 시간이에요', '오늘의 학습과 도착한 결과를 확인하세요.'],
  transcript: ['대화록이 도착했어요', 'Cadence에서 이번 연습의 대화록을 확인하세요.'],
  feedback: ['피드백이 도착했어요', 'Cadence에서 이번 연습의 피드백을 확인하세요.'],
  lesson: ['맞춤 수업이 준비됐어요', 'Cadence에서 수업과 품질 검토 결과를 확인하세요.'],
};

function createNoticeDelivery({ app, Notification, directory, onOpen }) {
  const prefix =
    'cadence.' + createHash('sha256').update(directory).digest('hex').slice(0, 16) + '.';
  let native;
  if (process.platform === 'darwin' && app.isPackaged) {
    try {
      native = require(path.join(process.resourcesPath, 'daily-notifications.node'));
      native.initialize(prefix, onOpen);
    } catch {
      native = null;
      console.warn('Cadence: macOS 예약 알림을 시작하지 못해 앱 실행 중 알림을 사용합니다.');
    }
  }
  if (native) {
    function submit(id, kind, hour, minute, interactive) {
      return new Promise((resolve, reject) => {
        native.submit(id, ...copy[kind], hour, minute, interactive, code => {
          if (code === 'denied')
            reject(
              new Error(
                'macOS 시스템 설정의 알림에서 Cadence의 알림을 허용한 뒤 다시 저장해 주세요.',
              ),
            );
          else if (code)
            reject(
              new Error(
                'macOS에 알림을 등록하지 못했어요. 알림 설정을 확인하고 다시 시도해 주세요.',
              ),
            );
          else resolve();
        });
      });
    }
    return {
      prefix,
      systemSchedule({ enabled, time }, restoring = false) {
        const [hour, minute] = time.split(':').map(Number);
        return submit('daily', 'reminder', enabled ? hour : -2, minute, !restoring);
      },
      showNotice(notice) {
        // The durable in-app inbox is available even if the OS suppresses a banner.
        return submit(notice.id, notice.kind, -1, 0, true);
      },
    };
  }

  const live = new Set();
  return {
    prefix,
    showNotice(notice) {
      try {
        if (!Notification.isSupported()) return;
        const [title, body] = copy[notice.kind];
        const banner = new Notification({ id: prefix + notice.id, title, body });
        live.add(banner);
        banner.once('click', () => {
          live.delete(banner);
          onOpen();
        });
        banner.once('close', () => live.delete(banner));
        banner.once('failed', () => live.delete(banner));
        if (live.size > 250) live.delete(live.values().next().value);
        banner.show();
      } catch {
        /* Platform notifications are optional. */
      }
    },
  };
}

module.exports = { createNoticeDelivery };
