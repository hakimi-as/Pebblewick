'use strict';
// The few Windows calls Electron lacks: put a window behind the desktop icons, and tell when nobody can see it.
const koffi = require('koffi'), u = koffi.load('user32.dll');
koffi.pointer('HWND', koffi.opaque());
const RECT = koffi.struct('RECT', { left: 'long', top: 'long', right: 'long', bottom: 'long' });
const f = (s) => u.func(s);
const FindWindowExW = f('HWND __stdcall FindWindowExW(HWND parent, HWND after, str16 cls, str16 title)'),
  SendMessageTimeoutW = f('intptr_t __stdcall SendMessageTimeoutW(HWND h, uint32_t msg, uintptr_t w, intptr_t l, uint32_t flags, uint32_t ms, _Out_ uintptr_t *result)'),
  SetParent = f('HWND __stdcall SetParent(HWND child, HWND parent)'), GetParent = f('HWND __stdcall GetAncestor(HWND h, uint32_t flags)'),
  GetStyle = f('intptr_t __stdcall GetWindowLongPtrW(HWND h, int index)'), SetStyle = f('intptr_t __stdcall SetWindowLongPtrW(HWND h, int index, intptr_t value)'),
  SetWindowPos = f('bool __stdcall SetWindowPos(HWND h, HWND after, int x, int y, int w, int h2, uint32_t flags)'),
  GetWindowRect = f('bool __stdcall GetWindowRect(HWND h, _Out_ RECT *r)'), IsWindow = f('bool __stdcall IsWindow(HWND h)'), IsZoomed = f('bool __stdcall IsZoomed(HWND h)'),
  GetForegroundWindow = f('HWND __stdcall GetForegroundWindow()'), GetClassNameW = f('int __stdcall GetClassNameW(HWND h, _Out_ uint16_t *buf, int max)'),
  RedrawWindow = f('bool __stdcall RedrawWindow(HWND h, void *rect, void *region, uint32_t flags)');
const GWL_STYLE = -16, WS_POPUP = 0x80000000, WS_CHILD = 0x40000000, WS_BORDERS = 0x00cf0000, GA_PARENT = 1;
const rect = (h) => { const r = {}; return GetWindowRect(h, r) ? r : null; };
const cls = (h) => { const b = new Uint16Array(64); return String.fromCharCode(...b.subarray(0, GetClassNameW(h, b, 64))); };

/** Explorer's layer between the wallpaper and the icons. Null if this Windows has none. */
function layer() {
  const progman = FindWindowExW(null, null, 'Progman', null);
  if (!progman) return null;
  SendMessageTimeoutW(progman, 0x052c, 0xd, 1, 0, 1000, [0]);              // asks Explorer to create the layer; harmless when it exists
  for (let w = FindWindowExW(null, null, 'WorkerW', null); w; w = FindWindowExW(null, w, 'WorkerW', null))
    if (FindWindowExW(w, null, 'SHELLDLL_DefView', null)) return FindWindowExW(null, w, 'WorkerW', null);      // Windows 10, 11 up to 23H2
  return FindWindowExW(progman, null, 'WorkerW', null);                    // 24H2 and later
}
const handle = (buf) => koffi.decode(buf, 'HWND');
/** bounds: physical screen pixels. */
function attach(buf, parent, b) {
  const h = handle(buf), p = rect(parent);
  if (!p) return false;
  SetStyle(h, GWL_STYLE, Number((BigInt(GetStyle(h, GWL_STYLE)) & ~BigInt(WS_POPUP + WS_BORDERS)) | BigInt(WS_CHILD)));
  SetParent(h, parent);
  SetWindowPos(h, null, b.x - p.left, b.y - p.top, b.width, b.height, 0x0030);   // no activation, frame changed
  return attached(buf, parent);
}
const same = (a, b) => !!a && !!b && koffi.address(a) === koffi.address(b);
const attached = (buf, parent) => IsWindow(parent) && same(GetParent(handle(buf), GA_PARENT), parent);
/** True when the window in front fills the screen, so the wallpaper cannot be seen. */
function covered(b) {
  const h = GetForegroundWindow();
  if (!h || ['Progman', 'WorkerW', 'Shell_TrayWnd'].includes(cls(h))) return false;
  const r = rect(h);
  if (!r || r.left >= b.x + b.width || r.right <= b.x || r.top >= b.y + b.height || r.bottom <= b.y) return false;
  return IsZoomed(h) || (r.left <= b.x && r.top <= b.y && r.right >= b.x + b.width && r.bottom >= b.y + b.height);
}
/** Paint the normal wallpaper again after the town has left. */
const repaint = (parent) => { if (IsWindow(parent)) RedrawWindow(parent, null, null, 0x0185); };
module.exports = { layer, attach, attached, covered, repaint, IsWindow, where: (buf) => rect(handle(buf)) };
