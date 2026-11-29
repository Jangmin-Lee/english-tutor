const { contextBridge, ipcRenderer } = require('electron');

function invoke(method, value) {
  return ipcRenderer.invoke('cadence:' + method, value).catch(error => {
    const message = error.message.replace(
      /^Error invoking remote method '[^']+': (?:Error: )?/,
      '',
    );
    throw new Error(message);
  });
}

contextBridge.exposeInMainWorld('cadence', {
  getSettings: () => invoke('getSettings'),
  openKeyPage: () => invoke('openKeyPage'),
  openRubricSource: mode => invoke('openRubricSource', mode),
  setKey: key => invoke('setKey', key),
  transcribe: recording => invoke('transcribe', recording),
  assessPronunciation: sample => invoke('assessPronunciation', sample),
  reply: turn => invoke('reply', turn),
  interview: request => invoke('interview', request),
  experienceFeedback: submission => invoke('experienceFeedback', submission),
  freeReply: turn => invoke('freeReply', turn),
  getFreeMemory: () => invoke('getFreeMemory'),
  configureFreeMemory: limits => invoke('configureFreeMemory', limits),
  getAdaptive: () => invoke('getAdaptive'),
  configureAdaptive: limits => invoke('configureAdaptive', limits),
  observeLearning: observation => invoke('observeLearning', observation),
  runAdaptive: () => invoke('runAdaptive'),
  onLearningChanged: callback => {
    const listener = () => callback();
    ipcRenderer.on('cadence:learning-changed', listener);
    return () => ipcRenderer.removeListener('cadence:learning-changed', listener);
  },
});
