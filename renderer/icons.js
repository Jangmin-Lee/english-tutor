// All icons share a 24-unit grid so controls align at every size.
const paths = {
  bell: '<path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21a2.5 2.5 0 0 0 4 0"/>',
  wave: '<path d="M2 11v2m4-6v10m4-14v18m4-16v14m4-11v8m4-5v2"/>',
  house: '<path d="m3 10 9-7 9 7v10H15v-6H9v6H3z"/>',
  'layout-dashboard':
    '<rect x="3" y="3" width="7" height="8" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="15" width="7" height="6" rx="1.5"/>',
  layers: '<path d="m12 3 10 5-10 5L2 8zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m16 8-2.5 5.5L8 16l2.5-5.5z"/>',
  'book-open':
    '<path d="M12 5v15m0-15C9 3 5 3 2 4v14c3-1 7-1 10 1 3-2 7-2 10-1V4c-3-1-7-1-10 1Z"/>',
  'chart-no-axes-column-increasing': '<path d="M4 20V13m7 7V8m7 12V3"/>',
  history: '<path d="M3 11a9 9 0 1 1 2 7M3 4v7h7m2-4v6l4 2"/>',
  settings:
    '<path d="m9 3 1-1h4l1 3 2 1 3-.3 2 3-2 2v3l1.5 2-2 3-3-.3-2 1L14 22h-4l-1-3-2-1-3 .3-2-3 2-2v-3L2.5 8l2-3 3 .3 2-1z" transform="translate(1 1) scale(.92)"/><circle cx="12" cy="12" r="3"/>',
  headphones:
    '<path d="M3 15v-3a9 9 0 0 1 18 0v3"/><rect x="3" y="12" width="4" height="8" rx="2"/><rect x="17" y="12" width="4" height="8" rx="2"/>',
  'calendar-days':
    '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v5m10-5v5M3 10h18m-14 4h1m4 0h1m4 0h1"/>',
  'arrow-right': '<path d="M4 12h16m-6-6 6 6-6 6"/>',
  'arrow-left': '<path d="M20 12H4m6 6-6-6 6-6"/>',
  'arrow-up-right': '<path d="M6 18 18 6M6 6h12v12"/>',
  'chevron-right': '<path d="m9 18 6-6-6-6"/>',
  'chevron-left': '<path d="m15 18-6-6 6-6"/>',
  'chevron-down': '<path d="m6 9 6 6 6-6"/>',
  sparkles:
    '<path d="m9 3 2 5 5 2-5 2-2 5-2-5-5-2 5-2zM18 13l1.4 3.5L23 18l-3.6 1.4L18 23l-1.4-3.6L13 18l3.6-1.5z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  signal: '<path d="M4 20v-4m5 4v-8m5 8V8m5 12V4"/>',
  bookmark: '<path d="M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4z"/>',
  mic: '<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2m-7 9v3m-4 0h8"/>',
  play: '<path fill="currentColor" stroke="none" d="M7 4.8c0-.8.9-1.2 1.5-.8l12 7.1a1 1 0 0 1 0 1.8L8.5 20c-.6.4-1.5 0-1.5-.8Z"/>',
  'volume-2': '<path d="M3 9h4l5-4v14l-5-4H3zm13-1a5 5 0 0 1 0 8m3-11a9 9 0 0 1 0 14"/>',
  'audio-lines': '<path d="M3 10v4m4-8v12m5-16v20m5-16v12m4-8v4"/>',
  target:
    '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  briefcase:
    '<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12a24 24 0 0 0 18 0m-9-1v3"/>',
  'message-circle': '<path d="M21 11a9 9 0 0 1-13 8l-5 2 1.5-5A9 9 0 1 1 21 11z"/>',
  'messages-square': '<path d="M3 3h14v11H8l-5 4zm17 4h1v14l-5-3h-6"/>',
  coffee:
    '<path d="M3 8h13v6a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6zm13 1h2a3 3 0 0 1 0 6h-2M6 3v2m4-2v2m4-2v2M2 22h18"/>',
  users:
    '<circle cx="9" cy="8" r="3"/><path d="M2 20v-2a6 6 0 0 1 12 0v2m2-15a3 3 0 0 1 0 6m1 3a5 5 0 0 1 5 5v1"/>',
  'book-marked': '<path d="M5 4a2 2 0 0 1 2-2h13v19H6a2 2 0 0 1-2-2V5m1 13h15M10 2v8l3-2 3 2V2"/>',
  flame:
    '<path d="M13 2c2 6-3 7-1 11 2 0 4-3 4-5 6 5 6 14-4 14-9 0-11-9-6-14 0 3 2 4 3 4 0-4 1-7 4-10Z"/>',
  x: '<path d="m6 6 12 12M6 18 18 6"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  search: '<circle cx="10" cy="10" r="6.5"/><path d="m15 15 5 5"/>',
  'sliders-horizontal':
    '<path d="M3 6h8m4 0h6M3 18h3m4 0h11"/><circle cx="13" cy="6" r="2"/><circle cx="8" cy="18" r="2"/>',
  menu: '<path d="M3 5h18M3 12h18M3 19h18"/>',
  repeat: '<path d="m17 2 4 4-4 4M3 10V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4m14 0v1a3 3 0 0 1-3 3H3"/>',
  activity: '<path d="M2 12h5l3-9 4 18 3-9h5"/>',
  send: '<path d="m22 2-7 20-4-9-9-4 20-7Zm-11 11L22 2"/>',
  stop: '<rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor"/>',
  keyboard:
    '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M5 9h1m3 0h1m3 0h1m3 0h1M5 12h1m3 0h1m3 0h1m3 0h1m-10 3h8"/>',
  upload: '<path d="M12 17V3m-5 5 5-5 5 5M3 16v5h18v-5"/>',
  headset:
    '<path d="M3 13v-1a9 9 0 0 1 18 0v5a4 4 0 0 1-4 4h-4"/><rect x="3" y="11" width="4" height="7" rx="2"/><rect x="17" y="11" width="4" height="7" rx="2"/>',
  'rotate-ccw': '<path d="M3 11a9 9 0 1 1 2 7M3 4v7h7"/>',
  'key-round': '<circle cx="8" cy="9" r="5"/><path d="m12 13 8 8 2-2-2-2 1-1-2-2-1 1"/>',
  quote:
    '<path d="M4 17c2-2 3-4 3-6H3V5h7v6c0 4-2 7-4 9zm11 0c2-2 3-4 3-6h-4V5h7v6c0 4-2 7-4 9z"/>',
};
const aliases = {
  square: 'stop',
  'circle-stop': 'stop',
  'upload-cloud': 'upload',
  'file-audio': 'upload',
  'refresh-cw': 'repeat',
  'rotate-cw': 'repeat',
  'square-pen': 'keyboard',
  crosshair: 'target',
  headset: 'headphones',
  'bar-chart-3': 'chart-no-axes-column-increasing',
  'circle-check': 'check',
  'chevrons-up': 'signal',
  library: 'book-open',
};
export function icon(name, size = 20) {
  return (
    '<svg aria-hidden="true" width="' +
    size +
    '" height="' +
    size +
    '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
    (paths[name] || paths[aliases[name]] || paths.wave) +
    '</svg>'
  );
}
