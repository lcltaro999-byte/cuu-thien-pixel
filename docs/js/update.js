// ============================================================================
// CỬU THIÊN PIXEL - TỰ ĐỘNG CẬP NHẬT TRONG GAME (CHUẨN HỆ SINH THÁI ZELDA PHONE)
//  - Bản nhỏ (giao diện, quái, thẻ cơ duyên, cân bằng): tải gói web .zip ngầm kèm SHA-256 checksum, áp dụng không cần cài lại.
//  - Bản lớn (nâng cấp lõi Android): tải trực tiếp APK ngay trong nền game (có % MB và nút Chạy ngầm), xong mở hộp thoại cài đè giữ dữ liệu.
// ============================================================================

import { WEB_VERSION, NOTES } from './version.js';

export const UPDATE_URL = 'https://raw.githubusercontent.com/lcltaro999-byte/cuu-thien-pixel/main/version.json';
const SEEN_VER_KEY = 'cuuthien_pixel_seen_ver';

// Tương thích cả môi trường Web/localhost (chưa bundle npm) lẫn môi trường Android Capacitor 9 thực tế
const Cap = typeof window !== 'undefined' ? window.Capacitor : null;
const isNative = Boolean(Cap && typeof Cap.isNativePlatform === 'function' && Cap.isNativePlatform());
const CapPlugins = (Cap && Cap.Plugins) ? Cap.Plugins : {};
const CapacitorUpdater = CapPlugins.CapacitorUpdater || null;
const CapApp = CapPlugins.App || null;
const ApkUpdater = CapPlugins.ApkUpdater || null;

export const appInfo = {
  build: 1,
  name: '1.0',
  webVersion: WEB_VERSION,
  isNative,
  lastCheckText: 'Chưa kiểm tra'
};

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const mbStr = (b) => (b / 1048576).toFixed(1).replace('.', ',');

function cmpSemver(a, b) {
  const pa = String(a).split('.').map(Number);
  const pb = String(b).split('.').map(Number);
  for (let i = 0; i < 3; i++) {
    const d = (pa[i] || 0) - (pb[i] || 0);
    if (d !== 0) return d;
  }
  return 0;
}

let uiHooks = {
  toast: (msg) => console.log(msg),
  openUpdateDialog: () => {}
};

let busy = false;
let readyBundle = null;
let apkDownloading = null;
let apkReady = null;
let dismissedApkCode = 0;
let pendingInstallPerm = null;

export async function initAutoUpdater(hooks) {
  uiHooks = { ...uiHooks, ...hooks };

  if (isNative) {
    try { if (CapacitorUpdater) await CapacitorUpdater.notifyAppReady(); } catch { /* bỏ qua */ }
    try {
      if (CapApp && CapApp.getInfo) {
        const info = await CapApp.getInfo();
        appInfo.build = Number(info.build) || 1;
        appInfo.name = info.version || '1.0';
      }
    } catch { /* bỏ qua */ }
  }

  // Hiện bảng "Có gì mới" ngay sau khi vừa nâng cấp thành công lên phiên bản mới
  const seen = localStorage.getItem(SEEN_VER_KEY);
  if (seen && seen !== WEB_VERSION) {
    setTimeout(() => showWhatsNewDialog(WEB_VERSION, NOTES), 600);
  }
  localStorage.setItem(SEEN_VER_KEY, WEB_VERSION);

  // Tự động kiểm tra bản mới ngầm sau 4 giây mở game và định kỳ mỗi 30 phút
  setTimeout(() => checkForUpdates(false), 4000);
  setInterval(() => checkForUpdates(false), 30 * 60 * 1000);

  if (isNative && CapApp && CapApp.addListener) {
    CapApp.addListener('resume', async () => {
      if (pendingInstallPerm && ApkUpdater) {
        try {
          const { allowed } = await ApkUpdater.canInstall();
          if (allowed) {
            const info = pendingInstallPerm;
            pendingInstallPerm = null;
            await promptInstallApk(info);
            return;
          }
        } catch { /* bỏ qua */ }
      }
      if (!apkDownloading) checkForUpdates(false);
    });
  }
}

export function showWhatsNewDialog(ver = WEB_VERSION, notes = NOTES) {
  const listHtml = (notes || []).map((n) => `<li class="flex items-start gap-2"><span class="text-[#fde047]">✦</span><span>${esc(n)}</span></li>`).join('');
  uiHooks.openUpdateDialog(
    `✨ CÓ GÌ MỚI • BẢN ${esc(ver)}`,
    `<div class="space-y-3">
      <div class="pixel-slot p-3 space-y-2">
        <div class="text-xs font-extrabold text-[#6ee7b7]">Cập nhật tính năng & tối ưu trải nghiệm:</div>
        <ul class="space-y-1.5 text-xs text-[#f2efe6]">${listHtml}</ul>
      </div>
      <div class="text-[11px] text-[#a1a1aa] text-center">🛡 Toàn bộ Cảnh giới, Pháp bảo, Đạo lữ, Linh thú và Linh thạch của bạn luôn được giữ nguyên 100%.</div>
      <div class="flex justify-end">
        <button id="upd-close-notes" class="pixel-btn-gold px-4 py-1.5 text-xs">Vào Tu Tiên Ngay</button>
      </div>
    </div>`,
    (body, closeFn) => {
      body.querySelector('#upd-close-notes')?.addEventListener('click', closeFn);
    }
  );
}

export async function checkForUpdates(manual = false) {
  if (apkDownloading) {
    if (manual && apkDownloading.reopen) apkDownloading.reopen();
    return;
  }
  if (apkReady) {
    await promptInstallApk(apkReady);
    return;
  }
  if (readyBundle) {
    promptRestartBundle(readyBundle);
    return;
  }
  if (busy) return;

  busy = true;
  if (manual) uiHooks.toast('🔄 Đang kiểm tra bản cập nhật từ máy chủ ZELDA PHONE...');

  try {
    const res = await fetch(`${UPDATE_URL}?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) {
      // Khi kho GitHub mới chưa đẩy lần đầu tiên hoặc đang chạy offline
      appInfo.lastCheckText = `Đang dùng bản mới nhất (${WEB_VERSION})`;
      if (manual) {
        uiHooks.toast(`✅ Bạn đang dùng bản mới nhất (v${WEB_VERSION}).`);
      }
      return;
    }

    const v = await res.json();
    const nowStr = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    appInfo.lastCheckText = `Đã kiểm tra lúc ${nowStr}`;

    // 1. Kiểm tra bản lớn APK
    if (v.apk && Number(v.apk.code) > appInfo.build) {
      if (!manual && !v.apk.force && dismissedApkCode === Number(v.apk.code)) return;
      promptApkUpdate(v.apk);
      return;
    }

    // 2. Kiểm tra gói cập nhật nóng Web OTA
    if (v.web && cmpSemver(v.web.version, WEB_VERSION) > 0 && (Number(v.web.minApk) || 0) <= appInfo.build) {
      if (isNative && CapacitorUpdater) {
        await downloadWebBundle(v.web);
      } else {
        promptWebRefreshUpdate(v.web);
      }
      return;
    }

    if (manual) {
      uiHooks.toast(`✅ Bạn đang dùng phiên bản mới nhất (v${WEB_VERSION}).`);
    }
  } catch {
    appInfo.lastCheckText = isNative ? 'Chưa kết nối được máy chủ' : `Bản cục bộ v${WEB_VERSION}`;
    if (manual) {
      uiHooks.toast(
        isNative
          ? '⚠️ Chưa kiểm tra được bản mới, bạn kiểm tra lại Wi-Fi / 4G nhé.'
          : `✅ Đang chạy bản mới nhất v${WEB_VERSION} (Kênh tự cập nhật đã sẵn sàng cho APK).`
      );
    }
  } finally {
    busy = false;
  }
}

// Xem thử trực quan Popup "Có phiên bản mới + Thanh tiến độ tải ngầm" ngay trên localhost
export function previewUpdatePopupDemo() {
  const demoApk = {
    code: appInfo.build + 1,
    name: '1.1.0',
    size: '14 MB',
    force: false,
    url: 'https://raw.githubusercontent.com/lcltaro999-byte/cuu-thien-pixel/main/Cuu-Thien-Pixel.apk',
    notes: [
      'Mở bản đồ Cửu Trọng Thiên Giới & Boss Chu Tước Thần Thú.',
      'Thêm 3 Pháp Bảo Thần Khí Hoàng Kim [Z] mới và Tọa Kỵ Phi Kiếm.',
      'Tối ưu độ mượt 60fps trên mọi dòng máy Android.'
    ]
  };
  promptApkUpdate(demoApk, true);
}

function promptWebRefreshUpdate(webInfo) {
  const notesHtml = (webInfo.notes || []).map((n) => `<li>✦ ${esc(n)}</li>`).join('');
  uiHooks.openUpdateDialog(
    `🚀 ĐÃ CÓ BẢN CẬP NHẬT MỚI v${esc(webInfo.version)}`,
    `<div class="space-y-3">
      <div class="pixel-slot p-3 space-y-1.5">
        <div class="text-xs font-bold text-[#f7e2a4]">Nội dung nâng cấp mới:</div>
        <ul class="text-xs text-[#f2efe6] space-y-1">${notesHtml || '<li>✦ Cải thiện hiệu năng và bổ sung nội dung mới.</li>'}</ul>
      </div>
      <div class="text-[11px] text-[#6ee7b7]">🛡 Dữ liệu nhân vật tu tiên của bạn được giữ nguyên hoàn toàn.</div>
      <div class="flex justify-end gap-2">
        <button id="btn-web-later" class="pixel-btn px-3 py-1.5 text-xs">Để sau</button>
        <button id="btn-web-reload" class="pixel-btn-gold px-4 py-1.5 text-xs">Cập nhật ngay</button>
      </div>
    </div>`,
    (body, closeFn) => {
      body.querySelector('#btn-web-later')?.addEventListener('click', closeFn);
      body.querySelector('#btn-web-reload')?.addEventListener('click', () => window.location.reload());
    }
  );
}

async function downloadWebBundle(w) {
  if (!CapacitorUpdater) return;
  uiHooks.toast(`⬇️ Đang tải gói cập nhật nóng v${w.version}...`);
  try {
    const list = await CapacitorUpdater.list().catch(() => ({ bundles: [] }));
    let bundle = (list.bundles || []).find((x) => x.version === w.version && x.status !== 'error');
    if (!bundle) {
      // Luôn truyền SHA-256 checksum theo quy chuẩn bảo mật ZELDA PHONE
      bundle = await CapacitorUpdater.download({
        url: w.url,
        version: w.version,
        checksum: w.checksum
      });
    }
    readyBundle = bundle;
    promptRestartBundle(bundle, w.notes);
  } catch (err) {
    uiHooks.toast('⚠️ Tải gói cập nhật chưa thành công: ' + (err?.message || 'lỗi mạng'));
  }
}

function promptRestartBundle(bundle, notes = []) {
  const notesHtml = (notes || []).map((n) => `<li>✦ ${esc(n)}</li>`).join('');
  uiHooks.openUpdateDialog(
    `✨ BẢN ${esc(bundle.version)} ĐÃ SẴN SÀNG`,
    `<div class="space-y-3">
      <div class="pixel-slot p-3 space-y-1.5">
        <div class="text-xs text-[#f2efe6]">Gói cập nhật đã tải xong ngầm! Khởi động lại game để áp dụng ngay mà không cần cài đặt lại APK.</div>
        ${notesHtml ? `<ul class="text-xs text-[#f7e2a4] space-y-1 mt-1">${notesHtml}</ul>` : ''}
      </div>
      <div class="flex justify-end gap-2">
        <button id="ota-next" class="pixel-btn px-3 py-1.5 text-xs">Để lần sau</button>
        <button id="ota-now" class="pixel-btn-gold px-4 py-1.5 text-xs">Khởi động lại ngay</button>
      </div>
    </div>`,
    (body, closeFn) => {
      body.querySelector('#ota-next')?.addEventListener('click', () => {
        CapacitorUpdater?.next({ id: bundle.id }).catch(() => {});
        closeFn();
      });
      body.querySelector('#ota-now')?.addEventListener('click', () => {
        CapacitorUpdater?.set({ id: bundle.id });
      });
    }
  );
}

function promptApkUpdate(apkInfo, isDemo = false) {
  const notesHtml = (apkInfo.notes || []).map((n) => `<li class="flex items-start gap-1.5"><span class="text-[#fde047]">✦</span><span>${esc(n)}</span></li>`).join('');
  uiHooks.openUpdateDialog(
    `🚀 CÓ PHIÊN BẢN MỚI v${esc(apkInfo.name)}${isDemo ? ' (BẢN XEM THỬ)' : ''}`,
    `<div class="space-y-3">
      <div class="pixel-slot p-3 space-y-2">
        <div class="text-xs text-[#f2efe6]">
          ${apkInfo.force
            ? 'Bản cập nhật quan trọng này cần được cài đặt để tiếp tục hành trình tu tiên.'
            : 'Bản cập nhật mới sẽ tải trực tiếp ngay trong nền game, không cần mở trình duyệt ngoài.'}
        </div>
        ${notesHtml ? `<ul class="text-xs text-[#f7e2a4] space-y-1">${notesHtml}</ul>` : ''}
      </div>
      <div class="text-[11px] text-[#6ee7b7]">🛡 Cài đè cùng chữ ký ZELDA PHONE: Giữ nguyên 100% Cảnh giới, Pháp bảo, Đạo lữ và Linh thạch.</div>
      <div class="flex justify-end gap-2">
        ${!apkInfo.force ? `<button id="apk-later" class="pixel-btn px-3 py-1.5 text-xs">Để sau</button>` : ''}
        <button id="apk-start" class="pixel-btn-gold px-4 py-1.5 text-xs">
          Cập nhật ngay${apkInfo.size ? ` (${esc(apkInfo.size)})` : ''}
        </button>
      </div>
    </div>`,
    (body, closeFn) => {
      body.querySelector('#apk-later')?.addEventListener('click', () => {
        dismissedApkCode = Number(apkInfo.code);
        closeFn();
      });
      body.querySelector('#apk-start')?.addEventListener('click', () => {
        if (isDemo || !ApkUpdater) {
          simulateOrBrowserApkDownload(apkInfo, isDemo, closeFn);
        } else {
          startNativeApkDownload(apkInfo);
        }
      });
    }
  );
}

// Mô phỏng thanh tải % + Chạy ngầm trên localhost (hoặc tải trực tiếp file APK nếu không có native plugin)
function simulateOrBrowserApkDownload(apkInfo, isDemo, closeFn) {
  let pct = 0;
  let runningInBg = false;
  let timer = null;

  const renderProgress = () => {
    uiHooks.openUpdateDialog(
      `⬇️ ĐANG TẢI BẢN ${esc(apkInfo.name)}`,
      `<div class="space-y-3">
        <div class="pixel-slot p-3 space-y-2">
          <div class="flex items-center justify-between text-xs">
            <b id="demo-upd-pct" class="text-[#fde047]">${pct}%</b>
            <span id="demo-upd-mb" class="text-[#d4d4d8]">${(pct * 0.14).toFixed(1)} / 14,0 MB</span>
          </div>
          <div class="w-full h-3.5 bg-[#14141c] border border-[#8a682d] overflow-hidden">
            <div id="demo-upd-fill" class="h-full bg-gradient-to-r from-[#d4b06a] to-[#6ee7b7] transition-all duration-150" style="width:${pct}%"></div>
          </div>
          <div class="text-[11px] text-[#a1a1aa]">Bạn có thể bấm <b>"Chạy ngầm"</b> để vừa đi săn quái vừa tải bản mới!</div>
        </div>
        <div class="flex justify-end gap-2">
          <button id="demo-upd-cancel" class="pixel-btn px-3 py-1.5 text-xs text-[#fda4af]">Hủy tải</button>
          <button id="demo-upd-bg" class="pixel-btn-gold px-3.5 py-1.5 text-xs">Chạy ngầm</button>
        </div>
      </div>`,
      (body, closeDlg) => {
        body.querySelector('#demo-upd-cancel')?.addEventListener('click', () => {
          clearInterval(timer);
          uiHooks.toast('Đã hủy tải bản cập nhật.');
          closeDlg();
        });
        body.querySelector('#demo-upd-bg')?.addEventListener('click', () => {
          runningInBg = true;
          uiHooks.toast(`⬇️ Đang tải ngầm bản ${apkInfo.name} (${pct}%)...`);
          closeDlg();
        });
      }
    );
  };

  renderProgress();
  timer = setInterval(() => {
    pct = Math.min(100, pct + 14);
    if (!runningInBg) {
      const pEl = document.getElementById('demo-upd-pct');
      const mEl = document.getElementById('demo-upd-mb');
      const fEl = document.getElementById('demo-upd-fill');
      if (pEl) pEl.textContent = pct + '%';
      if (mEl) mEl.textContent = `${(pct * 0.14).toFixed(1).replace('.', ',')} / 14,0 MB`;
      if (fEl) fEl.style.width = pct + '%';
    }
    if (pct >= 100) {
      clearInterval(timer);
      if (isDemo) {
        uiHooks.toast(`✅ [Xem thử hoàn tất] Trên máy Android sẽ tự bật hộp thoại Cài đặt đè ${apkInfo.name}!`);
        closeFn();
      } else {
        window.open(apkInfo.url, '_blank');
        closeFn();
      }
    }
  }, 260);
}

async function startNativeApkDownload(a) {
  if (!ApkUpdater || apkDownloading) return;
  const st = { pct: 0, loaded: 0, total: 0, inBg: false, reopen: null };
  apkDownloading = st;

  const openProg = () => {
    st.inBg = false;
    uiHooks.openUpdateDialog(
      `⬇️ ĐANG TẢI BẢN ${esc(a.name)}`,
      `<div class="space-y-3">
        <div class="pixel-slot p-3 space-y-2">
          <div class="flex items-center justify-between text-xs">
            <b id="nat-upd-pct" class="text-[#fde047]">${st.pct}%</b>
            <span id="nat-upd-mb" class="text-[#d4d4d8]">${st.total > 0 ? `${mbStr(st.loaded)} / ${mbStr(st.total)} MB` : 'Đang kết nối...'}</span>
          </div>
          <div class="w-full h-3.5 bg-[#14141c] border border-[#8a682d] overflow-hidden">
            <div id="nat-upd-fill" class="h-full bg-gradient-to-r from-[#d4b06a] to-[#6ee7b7]" style="width:${Math.max(0, st.pct)}%"></div>
          </div>
        </div>
        <div class="flex justify-end gap-2">
          ${!a.force ? `<button id="nat-cancel" class="pixel-btn px-3 py-1.5 text-xs text-[#fda4af]">Hủy tải</button>
          <button id="nat-bg" class="pixel-btn-gold px-3.5 py-1.5 text-xs">Chạy ngầm</button>` : ''}
        </div>
      </div>`,
      (body, closeDlg) => {
        body.querySelector('#nat-cancel')?.addEventListener('click', () => {
          ApkUpdater.cancel().catch(() => {});
          closeDlg();
        });
        body.querySelector('#nat-bg')?.addEventListener('click', () => {
          st.inBg = true;
          uiHooks.toast(`⬇️ Đang tải ngầm bản ${a.name}...`);
          closeDlg();
        });
      }
    );
  };

  st.reopen = openProg;
  openProg();

  let sub = null;
  try {
    sub = await ApkUpdater.addListener('progress', (e) => {
      st.pct = typeof e.percent === 'number' ? e.percent : 0;
      st.loaded = e.loaded || 0;
      st.total = e.total || 0;
      if (!st.inBg) {
        const pEl = document.getElementById('nat-upd-pct');
        const mEl = document.getElementById('nat-upd-mb');
        const fEl = document.getElementById('nat-upd-fill');
        if (pEl) pEl.textContent = st.pct + '%';
        if (mEl && st.total > 0) mEl.textContent = `${mbStr(st.loaded)} / ${mbStr(st.total)} MB`;
        if (fEl) fEl.style.width = st.pct + '%';
      }
    });
    const sep = a.url.includes('?') ? '&' : '?';
    await ApkUpdater.download({ url: `${a.url}${sep}v=${a.code}`, tag: String(a.code) });
  } catch (err) {
    sub?.remove();
    apkDownloading = null;
    uiHooks.toast('⚠️ Chưa tải được bản mới: ' + (err?.message || 'lỗi mạng'));
    return;
  }

  sub?.remove();
  apkDownloading = null;
  apkReady = a;
  await promptInstallApk(a);
}

async function promptInstallApk(a) {
  if (!ApkUpdater) return;
  let allowed = true;
  try { allowed = (await ApkUpdater.canInstall()).allowed; } catch { /* bỏ qua */ }

  if (!allowed) {
    pendingInstallPerm = a;
    uiHooks.openUpdateDialog(
      '🔐 CHO PHÉP CÀI ĐẶT BẢN NÂNG CẤP',
      `<div class="space-y-3">
        <div class="pixel-slot p-3 text-xs text-[#f2efe6] space-y-1.5">
          <p>Đã tải xong bản <b>${esc(a.name)}</b> ngay trong game!</p>
          <p>Lần đầu tiên, Android cần bạn gạt bật <b>"Cho phép từ nguồn này"</b> cho <b>Cửu Thiên Pixel</b> rồi quay lại game để tự cài đặt.</p>
        </div>
        <div class="flex justify-end gap-2">
          <button id="perm-open" class="pixel-btn-gold px-4 py-1.5 text-xs">Mở cài đặt quyền</button>
        </div>
      </div>`,
      (body) => {
        body.querySelector('#perm-open')?.addEventListener('click', () => {
          ApkUpdater.openInstallSettings().catch(() => {});
        });
      }
    );
    return;
  }

  try {
    await ApkUpdater.install();
  } catch (e) {
    uiHooks.toast('Không mở được trình cài đặt: ' + (e?.message || e));
  }
}
