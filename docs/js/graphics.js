// ============================================================================
// CỬU THIÊN PIXEL - ENGINE ĐỒ HỌA HI-BIT 32-BIT PIXEL ART & HD-2D ENVIRONMENT
// Nâng cấp toàn diện: Sprite đa sắc độ (5 tầng bóng), 1px pixel outline,
// Hit-flash trắng, Kiến trúc Tiên Giới, Cây Đào Tiên, Đèn Lồng & 7 Quần Xứ!
// ============================================================================

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const cx = c.getContext('2d');
  cx.imageSmoothingEnabled = false;
  return { c, cx };
}

// Bộ công cụ vẽ Pixel nguyên khối sắc cạnh (100% không nhòe anti-alias)
function createPainter(w, h) {
  const { c, cx } = makeCanvas(w, h);

  const p = (x, y, pw = 1, ph = 1, col = '#ffffff') => {
    cx.fillStyle = col;
    cx.fillRect(Math.round(x), Math.round(y), Math.round(pw), Math.round(ph));
  };

  const ditherRect = (x, y, pw, ph, colA, colB) => {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let dy = 0; dy < ph; dy++) {
      for (let dx = 0; dx < pw; dx++) {
        cx.fillStyle = ((x0 + dx + y0 + dy) % 2 === 0) ? colA : colB;
        cx.fillRect(x0 + dx, y0 + dy, 1, 1);
      }
    }
  };

  const line = (x0, y0, x1, y1, col, thick = 1) => {
    let ax = Math.round(x0), ay = Math.round(y0);
    const bx = Math.round(x1), by = Math.round(y1);
    const dx = Math.abs(bx - ax), sx = ax < bx ? 1 : -1;
    const dy = -Math.abs(by - ay), sy = ay < by ? 1 : -1;
    let err = dx + dy;
    while (true) {
      p(ax, ay, thick, thick, col);
      if (ax === bx && ay === by) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; ax += sx; }
      if (e2 <= dx) { err += dx; ay += sy; }
    }
  };

  const ellipse = (cx0, cy0, rx, ry, fillCol, outlineCol = null) => {
    const x0 = Math.round(cx0), y0 = Math.round(cy0);
    const rX = Math.round(rx), rY = Math.round(ry);
    for (let dy = -rY - 1; dy <= rY + 1; dy++) {
      for (let dx = -rX - 1; dx <= rX + 1; dx++) {
        const d = (dx * dx) / Math.max(1, rX * rX) + (dy * dy) / Math.max(1, rY * rY);
        if (d <= 1.0) {
          p(x0 + dx, y0 + dy, 1, 1, fillCol);
        } else if (outlineCol && d <= 1.38) {
          p(x0 + dx, y0 + dy, 1, 1, outlineCol);
        }
      }
    }
  };

  // Tự động bo viền 1px đen tuyền (#06060a) quanh mọi pixel đã vẽ để nổi khối 32-bit!
  const applyPixelOutline = (outlineHex = '#06060a') => {
    const img = cx.getImageData(0, 0, w, h);
    const d = img.data;
    const toOutline = [];
    const hasAlpha = (x, y) => {
      if (x < 0 || y < 0 || x >= w || y >= h) return false;
      return d[(y * w + x) * 4 + 3] > 20;
    };
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (hasAlpha(x, y)) continue;
        if (hasAlpha(x - 1, y) || hasAlpha(x + 1, y) || hasAlpha(x, y - 1) || hasAlpha(x, y + 1)) {
          toOutline.push([x, y]);
        }
      }
    }
    cx.fillStyle = outlineHex;
    for (const [ox, oy] of toOutline) {
      cx.fillRect(ox, oy, 1, 1);
    }
  };

  return { c, cx, p, ditherRect, line, ellipse, applyPixelOutline };
}

// Tạo bản Hit-Flash trắng tinh cho mọi Sprite khi bị chém trúng
function makeWhiteFlashCanvas(srcCanvas) {
  const { c, cx } = makeCanvas(srcCanvas.width, srcCanvas.height);
  cx.drawImage(srcCanvas, 0, 0);
  cx.globalCompositeOperation = 'source-in';
  cx.fillStyle = '#fff9e6';
  cx.fillRect(0, 0, c.width, c.height);
  return c;
}

// Tạo bản lật ngang (FlipX) chuẩn pixel
function makeFlippedCanvas(srcCanvas) {
  const { c, cx } = makeCanvas(srcCanvas.width, srcCanvas.height);
  cx.translate(c.width, 0);
  cx.scale(-1, 1);
  cx.drawImage(srcCanvas, 0, 0);
  return c;
}

function packSprite(canvasEl, logicalW = null, logicalH = null, extra = {}) {
  const flipped = makeFlippedCanvas(canvasEl);
  return {
    w: logicalW || canvasEl.width,
    h: logicalH || canvasEl.height,
    yOffset: extra.yOffset || 0,
    right: canvasEl,
    left: flipped,
    flashRight: makeWhiteFlashCanvas(canvasEl),
    flashLeft: makeWhiteFlashCanvas(flipped)
  };
}

// ============================================================================
// 1. VẼ NHÂN VẬT CHÍNH HI-BIT 32-BIT (3 CẤP TIẾN HÓA x IDLE/RUN + ÁO CHOÀNG BAY)
// ============================================================================
function bakeHeroStage(stage, frame = 0) {
  // Kích thước 40 x 48 pixel chi tiết cao
  const pt = createPainter(40, 48);
  const { p, ditherRect, line, applyPixelOutline } = pt;

  const isRun = frame % 2 === 1;
  const legSpread = isRun ? 4 : 0;
  const capeWave = frame === 1 ? 2 : (frame === 2 ? -1 : 0);

  // Bảng màu theo Cảnh Giới
  const palettes = {
    1: { // Thanh Vân Kiếm Đệ Tử (Lam Trắng Bạc)
      robeDark: '#1c2536', robeMid: '#2d3b54', robeLight: '#495e82',
      trim: '#d4b06a', trimBright: '#f7e2a4', inner: '#e8e4da',
      hair: '#17161f', hairHi: '#323042', cape: '#233047'
    },
    2: { // Kim Đan Kiếm Tiên (Hắc Kim ZELDA Hoàng Gia)
      robeDark: '#0e0e14', robeMid: '#181822', robeLight: '#282838',
      trim: '#d4b06a', trimBright: '#fff3c4', inner: '#9e7632',
      hair: '#14131a', hairHi: '#2e2b3b', cape: '#5c1422'
    },
    3: { // Hóa Thần Chân Tiên [Z] (Bạch Kim Hoàng Bào)
      robeDark: '#cfc7b8', robeMid: '#ebe5d8', robeLight: '#ffffff',
      trim: '#d4b06a', trimBright: '#fff7d6', inner: '#17161f',
      hair: '#e2e8f0', hairHi: '#ffffff', cape: '#b8862d'
    }
  };
  const pal = palettes[stage] || palettes[1];

  // 1. Áo choàng / Dải lụa Phi Thiên bay phía sau lưng
  if (stage >= 2) {
    p(7 - capeWave, 19, 10, 18, pal.cape);
    p(5 - capeWave, 24, 9, 14, pal.cape);
    line(6 - capeWave, 37, 15, 37, pal.trim);
  }
  if (stage >= 3) {
    // Dải lụa Tiên Khí Hoàng Kim uốn vòng qua vai
    line(6, 16 + capeWave, 11, 12, '#f7e2a4', 2);
    line(28, 12, 34, 16 - capeWave, '#f7e2a4', 2);
    p(4, 17 + capeWave, 2, 7, '#d4b06a');
    p(34, 17 - capeWave, 2, 7, '#d4b06a');
  }

  // 2. Thanh Cổ Kiếm đeo chéo sau lưng (Stage 1)
  if (stage === 1) {
    line(27, 8, 11, 34, '#94a3b8', 2);
    line(28, 8, 25, 11, '#e2e8f0', 1);
    line(24, 9, 29, 14, '#d4b06a', 1);
    p(29, 7, 2, 2, '#f7e2a4');
    // Tua kiếm đỏ bay
    p(31, 9, 2, 4, '#e11d48');
  }

  // 3. Đôi chân & Hài Cổ Trang (có bước chạy rõ ràng)
  const leftFootX = 14 - legSpread;
  const rightFootX = 22 + legSpread;
  const leftFootY = isRun ? 41 : 42;
  const rightFootY = isRun ? 40 : 42;

  p(leftFootX, 35, 5, 7, pal.robeDark);
  p(rightFootX, 35, 5, 7, pal.robeDark);
  // Hài thêu viền vàng
  p(leftFootX - 1, leftFootY, 6, 4, '#111118');
  p(leftFootX, leftFootY, 5, 1, pal.trim);
  p(rightFootX, rightFootY, 6, 4, '#111118');
  p(rightFootX + 1, rightFootY, 5, 1, pal.trim);

  // 4. Hạ Y (Vạt áo dài Đạo Bào xẻ tà nhiều lớp)
  p(13 - Math.floor(legSpread * 0.5), 27, 15 + legSpread, 11, pal.robeDark);
  ditherRect(14, 27, 13, 10, pal.robeMid, pal.robeDark);
  p(15, 27, 4, 10, pal.robeLight);
  // Vạt tiền sảnh thêu chỉ Hoàng Kim ở giữa
  p(19, 26, 4, 12, pal.inner);
  p(18, 26, 1, 12, pal.trim);
  p(23, 26, 1, 12, pal.trim);

  // 5. Thân trên & Vạt áo chữ Y Tiên Hiệp + Giáp Vai
  p(13, 17, 15, 10, pal.robeMid);
  p(14, 17, 5, 9, pal.robeLight);
  // Cổ áo chữ Y giao lĩnh
  line(16, 17, 20, 23, pal.trimBright, 1);
  line(24, 17, 20, 23, pal.trim, 1);

  // Đai lưng Ngọc Đái & Ngọc Bội lục bích
  p(13, 24, 15, 3, pal.trim);
  p(19, 24, 3, 3, pal.trimBright);
  p(20, 27, 2, 3, '#34d399');

  // Tay áo rộng Đạo Bào + Bàn tay
  p(9, 18, 4, 8, pal.robeMid);
  p(10, 18, 2, 6, pal.robeLight);
  p(9, 24, 3, 2, '#f5dec3'); // Tay trái
  p(28, 18, 4, 8, pal.robeDark);
  p(28, 18, 2, 6, pal.robeMid);
  p(29, 24, 3, 2, '#f5dec3'); // Tay phải

  if (stage >= 2) {
    // Giáp vai Hoàng Kim Kim Đan / Hóa Thần
    p(9, 16, 5, 3, pal.trim);
    p(10, 16, 3, 1, pal.trimBright);
    p(27, 16, 5, 3, pal.trim);
    p(28, 16, 3, 1, pal.trimBright);
  }

  // 6. Đầu, Khuôn Mặt Thanh Tú & Mái Tóc Bay Trong Gió
  // Đuôi tóc dài bay sau lưng
  p(10 - capeWave, 10, 6, 9, pal.hair);
  p(8 - capeWave, 14, 5, 6, pal.hair);

  // Khuôn mặt có đổ bóng cằm
  p(16, 8, 9, 9, '#dfbfa0');
  p(16, 8, 8, 8, '#fae8d4');
  p(17, 9, 6, 6, '#fff3e6');

  // Đôi mắt kiếm khách có thần (nhìn về bên phải)
  p(18, 12, 2, 2, '#111118');
  p(18, 12, 1, 1, stage >= 3 ? '#fde047' : '#ffffff');
  p(23, 12, 2, 2, '#111118');
  p(23, 12, 1, 1, stage >= 3 ? '#fde047' : '#ffffff');

  // Mái tóc trước & Búi tóc Tiên Hiệp
  p(15, 6, 11, 4, pal.hair);
  p(16, 6, 7, 2, pal.hairHi);
  p(14, 8, 2, 6, pal.hair); // Tóc mai

  // Búi tóc & Mão Kim Quan trên đỉnh đầu
  p(18, 3, 5, 3, pal.hair);
  if (stage === 1) {
    p(17, 5, 7, 1, '#38bdf8');
    p(11 - capeWave, 5, 6, 2, '#38bdf8'); // Dải băng trán bay
  } else if (stage === 2) {
    p(17, 2, 7, 3, '#d4b06a');
    p(19, 1, 3, 3, '#fff7d6');
  } else {
    // Vương miện Chân Tiên Hoàng Kim [Z]
    p(16, 2, 9, 3, '#d4b06a');
    p(18, 0, 5, 3, '#fff7d6');
    p(20, 1, 1, 2, '#f97316');
  }

  applyPixelOutline('#07070c');
  return pt.c;
}

// ============================================================================
// 2. VẼ 3 ĐẠO LỮ HI-BIT (34 x 44 px)
// ============================================================================
function bakeCompanion(compId, frame = 0) {
  const pt = createPainter(34, 44);
  const { p, ditherRect, line, applyPixelOutline } = pt;
  const bob = frame % 2;

  if (compId === 'ice_fairy') {
    // Bạch Tuyết Kiếm Tiên: Tóc suối đen dài, váy lụa băng tuyết chuyển sắc, cầm Hàn Băng Kiếm
    p(8, 9, 7, 18, '#141824'); // Suối tóc dài sau lưng
    // Chân váy băng lam 4 sắc độ
    p(10, 26, 15, 13, '#bae6fd');
    ditherRect(11, 28, 13, 10, '#e0f2fe', '#7dd3fc');
    p(12, 26, 5, 11, '#ffffff');
    p(16, 25, 3, 13, '#0284c7');
    // Thân áo tiên nữ
    p(12, 16, 11, 10, '#f0f9ff');
    p(13, 23, 9, 2, '#38bdf8');
    // Tay áo lụa trắng rộng
    p(8, 17 + bob, 4, 8, '#e0f2fe');
    p(23, 17 - bob, 4, 8, '#bae6fd');
    // Khuôn mặt mỹ nhân
    p(14, 7, 8, 8, '#fff1e6');
    p(16, 11, 1, 2, '#0c4a6e');
    p(20, 11, 1, 2, '#0c4a6e');
    p(19, 13, 2, 1, '#fb7185'); // Môi hồng
    // Tóc & Trâm Băng Tinh
    p(13, 5, 10, 4, '#141824');
    p(13, 8, 2, 7, '#141824');
    p(16, 2, 4, 3, '#7dd3fc');
    p(17, 1, 2, 2, '#ffffff');
    // Thanh Hàn Băng Kiếm cầm tay phải
    line(27, 23, 31, 8, '#7dd3fc', 2);
    line(28, 22, 31, 9, '#ffffff', 1);
    p(25, 22, 5, 2, '#f7e2a4');
  } else if (compId === 'alchemist_girl') {
    // Tiểu Đan Sư Linh Nhi: Tóc búi song hoàn, váy Lục Ngọc, nâng Hồ Lô Tiên Đan
    p(11, 26, 13, 12, '#065f46');
    ditherRect(12, 26, 11, 11, '#10b981', '#047857');
    p(15, 26, 5, 11, '#ecfdf5');
    p(12, 17, 11, 9, '#34d399');
    p(13, 23, 9, 2, '#f7e2a4');
    p(9, 18, 3, 7, '#6ee7b7');
    p(23, 17, 3, 7, '#6ee7b7');
    // Khuôn mặt bầu bĩnh dễ thương
    p(14, 8, 8, 8, '#fff1e6');
    p(16, 11, 2, 2, '#064e3b');
    p(20, 11, 2, 2, '#064e3b');
    p(13, 6, 10, 3, '#271c19');
    // 2 Búi tóc tròn cài nơ vàng
    p(10, 4, 4, 4, '#271c19');
    p(22, 4, 4, 4, '#271c19');
    p(11, 3, 2, 2, '#fde047');
    p(23, 3, 2, 2, '#fde047');
    // Hồ Lô Chu Sa Đan Dược phát sáng trên tay
    p(27, 15 - bob, 5, 5, '#ea580c');
    p(28, 11 - bob, 3, 4, '#f97316');
    p(28, 14 - bob, 3, 1, '#fde047');
  } else {
    // Kim Cương Hộ Pháp [Z]: Võ Tăng Kim Giáp khôi ngô + Vòng Kim Luân sau lưng
    line(8, 8, 26, 8, '#fde047', 2);
    line(7, 9, 7, 24, '#d4b06a', 2);
    line(27, 9, 27, 24, '#d4b06a', 2);
    p(11, 34, 5, 7, '#18181f');
    p(19, 34, 5, 7, '#18181f');
    p(10, 25, 15, 10, '#78350f');
    ditherRect(11, 25, 13, 9, '#b45309', '#92400e');
    // Giáp ngực Hoàng Kim khắc chữ Z
    p(9, 15, 17, 11, '#d4b06a');
    p(11, 16, 13, 9, '#1c1917');
    p(15, 17, 5, 1, '#fff7d6');
    line(19, 18, 15, 22, '#fff7d6', 1);
    p(15, 23, 5, 1, '#fff7d6');
    // Đầu Hộ Pháp & Ấn Chu Sa trên trán
    p(13, 7, 9, 8, '#f5d0a9');
    p(17, 9, 2, 1, '#ef4444');
    p(15, 11, 2, 2, '#111118');
    p(19, 11, 2, 2, '#111118');
  }

  applyPixelOutline('#07070c');
  return pt.c;
}

// ============================================================================
// 3. VẼ 6 LOÀI YÊU THÚ, 3 CAO THỦ LÔI ĐÀI & ĐẠI BOSS HẮC LONG MA TÔN HI-BIT
// ============================================================================
function bakeWolf(frame = 0) {
  // Hắc Phong Yêu Lang (46 x 32 px) - Sói yêu bờm xám lam sắc lẹm, mắt đỏ rực
  const pt = createPainter(46, 32);
  const { p, ditherRect, line, applyPixelOutline } = pt;
  const stride = frame % 2 === 1 ? 3 : 0;

  // Đuôi sói xù phía sau (hướng mặt mặc định sang PHẢI để chuẩn packSprite)
  p(3, 12, 8, 5, '#1e293b');
  p(1, 10, 6, 4, '#334155');

  // 4 Chân cơ bắp + Móng vuốt bạc
  p(11 - stride, 21, 4, 8, '#1e293b');
  p(12 - stride, 28, 4, 2, '#e2e8f0');
  p(17 + stride, 22, 4, 7, '#0f172a');
  p(28 - stride, 22, 4, 7, '#0f172a');
  p(33 + stride, 21, 4, 8, '#1e293b');
  p(35 + stride, 28, 4, 2, '#e2e8f0');

  // Thân sói & Bờm gai bạc-lam
  p(10, 12, 25, 11, '#1e293b');
  ditherRect(12, 13, 21, 8, '#334155', '#1e293b');
  // Bờm vai dựng ngược
  p(24, 8, 11, 12, '#334155');
  p(26, 6, 4, 4, '#64748b');
  p(30, 7, 4, 4, '#64748b');
  p(21, 8, 4, 4, '#475569');

  // Đầu Sói Yêu, Nanh trắng & Mắt Huyết Tinh kéo vệt đỏ
  p(32, 9, 10, 9, '#334155');
  p(33, 5, 3, 5, '#475569'); // Tai nhọn
  p(37, 5, 3, 5, '#1e293b');
  p(39, 12, 6, 5, '#1e293b'); // Mõm
  p(39, 17, 5, 2, '#0f172a');
  // Răng nanh sắc
  p(40, 16, 1, 2, '#ffffff');
  p(43, 16, 1, 2, '#ffffff');
  // Mắt đỏ phát sáng
  p(36, 11, 3, 2, '#ef4444');
  p(37, 11, 1, 1, '#fef08a');
  line(32, 10, 36, 11, '#fb7185', 1);

  applyPixelOutline('#050508');
  return pt.c;
}

function bakeBat(frame = 0) {
  const pt = createPainter(42, 30);
  const { p, ditherRect, line, applyPixelOutline } = pt;
  const wingUp = frame % 2 === 0;

  // Đôi cánh dơi màng tím huyết
  if (wingUp) {
    ditherRect(2, 3, 13, 13, '#6b21a8', '#3b0764');
    ditherRect(27, 3, 13, 13, '#6b21a8', '#3b0764');
    line(2, 3, 15, 12, '#c084fc', 2);
    line(40, 3, 27, 12, '#c084fc', 2);
  } else {
    ditherRect(3, 12, 12, 13, '#581c87', '#3b0764');
    ditherRect(27, 12, 12, 13, '#581c87', '#3b0764');
    line(3, 23, 15, 14, '#c084fc', 2);
    line(39, 23, 27, 14, '#c084fc', 2);
  }

  // Thân dơi yêu & Đôi mắt đỏ rực
  p(15, 9, 12, 13, '#2e1065');
  p(16, 6, 3, 4, '#7e22ce');
  p(23, 6, 3, 4, '#7e22ce');
  p(17, 13, 2, 2, '#fb7185');
  p(23, 13, 2, 2, '#fb7185');
  p(18, 18, 1, 2, '#ffffff');
  p(23, 18, 1, 2, '#ffffff');

  applyPixelOutline('#050508');
  return pt.c;
}

function bakeSnake(frame = 0) {
  // Huyết Nhãn Xà Tinh (44 x 46 px) - Mãng xà hổ mang vảy ngọc lục óng ánh
  const pt = createPainter(44, 46);
  const { p, ditherRect, ellipse, line, applyPixelOutline } = pt;
  const sway = frame % 2 === 0 ? 0 : 2;

  // Cuộn thân dưới đất
  ellipse(20, 38, 15, 5, '#064e3b');
  ditherRect(9, 35, 22, 6, '#047857', '#065f46');
  ellipse(21, 32, 11, 4, '#059669');

  // Cổ mang bành Hổ Mang Yêu
  ellipse(22 + sway, 17, 13, 11, '#065f46');
  ditherRect(12 + sway, 10, 20, 14, '#10b981', '#047857');
  // Hoa văn vảy bụng vàng kim
  p(19 + sway, 14, 7, 18, '#d4b06a');
  for (let ry = 15; ry < 31; ry += 3) {
    p(19 + sway, ry, 7, 1, '#92400e');
  }

  // Đầu rắn dữ tợn & Lưỡi đỏ chẻ đôi
  ellipse(24 + sway, 10, 7, 5, '#34d399');
  p(22 + sway, 9, 3, 2, '#e11d48');
  p(27 + sway, 9, 3, 2, '#e11d48');
  line(31 + sway, 11, 38 + sway, 11, '#fb7185', 1);
  p(38 + sway, 10, 2, 1, '#fb7185');
  p(38 + sway, 12, 2, 1, '#fb7185');

  applyPixelOutline('#050508');
  return pt.c;
}

function bakeGolem(frame = 0) {
  // Kim Giáp Khôi Lỗi (52 x 52 px) - Cự nhân đá cổ khảm mạch Hoàng Kim phát sáng
  const pt = createPainter(52, 52);
  const { p, ditherRect, line, applyPixelOutline } = pt;
  const step = frame % 2 === 0 ? 0 : 2;

  // Chân trụ đá khổng lồ
  p(14, 36 + step, 9, 13, '#27272a');
  p(29, 36 - step, 9, 13, '#27272a');
  p(13, 45, 11, 4, '#d4b06a');
  p(28, 45, 11, 4, '#d4b06a');

  // Thân đá cổ đại & Giáp vai cự thạch
  p(12, 14, 28, 23, '#27272a');
  ditherRect(14, 15, 24, 20, '#3f3f46', '#27272a');
  p(4, 12, 10, 18, '#3f3f46');
  p(38, 12, 10, 18, '#3f3f46');
  p(3, 10, 11, 4, '#d4b06a');
  p(38, 10, 11, 4, '#d4b06a');

  // Hai nắm đấm cự thạch rực lửa vàng
  p(3, 28 - step, 9, 10, '#18181b');
  p(40, 28 + step, 9, 10, '#18181b');
  p(4, 34 - step, 7, 3, '#f7e2a4');
  p(41, 34 + step, 7, 3, '#f7e2a4');

  // Lõi Kim Đan Cổ & Mạch Phù Văn phát sáng giữa ngực
  p(22, 20, 8, 8, '#d4b06a');
  p(24, 22, 4, 4, '#fff9db');
  line(16, 17, 22, 22, '#fde047', 1);
  line(36, 17, 30, 22, '#fde047', 1);
  line(26, 28, 26, 35, '#fde047', 2);

  // Đầu Khôi Lỗi khe mắt rực sáng
  p(18, 5, 16, 9, '#3f3f46');
  p(20, 3, 12, 3, '#d4b06a');
  p(20, 9, 12, 2, '#fde047');

  applyPixelOutline('#050508');
  return pt.c;
}

function bakeFireBeast(frame = 0) {
  // Xích Viêm Ma Thú (56 x 44 px) - Kỳ lân địa ngục bờm lửa cháy rực
  const pt = createPainter(56, 44);
  const { p, ditherRect, line, applyPixelOutline } = pt;
  const st = frame % 2 === 0 ? 0 : 3;

  // Đuôi lửa & Bờm lửa vàng cam
  p(3, 13, 10, 8, '#ea580c');
  p(5, 11, 7, 5, '#fde047');

  // 4 Chân móng lửa
  p(14 - st, 28, 5, 12, '#7f1d1d');
  p(14 - st, 38, 6, 3, '#fde047');
  p(22 + st, 29, 5, 11, '#450a0a');
  p(35 - st, 29, 5, 11, '#450a0a');
  p(41 + st, 28, 5, 12, '#7f1d1d');
  p(41 + st, 38, 6, 3, '#fde047');

  // Thân giáp vảy đỏ thẫm
  p(13, 15, 31, 15, '#7f1d1d');
  ditherRect(15, 16, 27, 12, '#b91c1c', '#7f1d1d');
  // Bờm lửa cháy dọc sống lưng
  for (let fx = 16; fx <= 38; fx += 5) {
    p(fx, 10 - (fx % 2) * 2, 5, 6, '#f97316');
    p(fx + 1, 12, 3, 4, '#fef08a');
  }

  // Đầu Kỳ Lân Ma & Sừng Hoàng Kim
  p(38, 10, 13, 12, '#991b1b');
  line(42, 10, 49, 2, '#f7e2a4', 2);
  p(45, 13, 3, 2, '#fef08a');
  p(46, 19, 7, 3, '#fb923c');

  applyPixelOutline('#050508');
  return pt.c;
}

function bakeDragonBoss(frame = 0) {
  // ĐẠI BOSS HẮC LONG MA TÔN (96 x 76 px) - Siêu Boss Rồng Hắc Kim vỗ cánh rực lửa!
  const pt = createPainter(96, 76);
  const { p, ditherRect, ellipse, line, applyPixelOutline } = pt;
  const wingFlap = frame % 2 === 0 ? 0 : 7;

  // 1. Đôi Cánh Rồng Khổng Lồ Sải Rộng
  ditherRect(6, 8 + wingFlap, 34, 28, '#881337', '#4c0519');
  line(6, 8 + wingFlap, 40, 24, '#d4b06a', 3);
  line(6, 8 + wingFlap, 18, 36 + wingFlap, '#fb7185', 2);
  line(20, 14 + wingFlap, 28, 36 + wingFlap, '#fb7185', 2);

  // Cánh phụ phía xa
  ditherRect(52, 6 + wingFlap, 26, 24, '#4c0519', '#27030d');
  line(52, 22, 78, 6 + wingFlap, '#b45309', 2);

  // 2. Đuôi Rồng Quất Phía Sau & Gai Vàng
  ellipse(22, 56, 16, 8, '#181824');
  ditherRect(10, 52, 24, 9, '#27273a', '#14141f');
  for (let gx = 10; gx <= 28; gx += 6) {
    p(gx, 48, 3, 4, '#d4b06a');
  }

  // 3. Thân Rồng Uốn Lượn Giáp Vảy Hắc Kim
  ellipse(46, 48, 19, 16, '#14141f');
  ditherRect(31, 35, 30, 24, '#27273a', '#161622');
  // Giáp ngực Vàng Ròng của Hắc Long
  for (let by = 34; by <= 58; by += 4) {
    p(46, by, 13, 3, '#d4b06a');
    p(48, by, 9, 1, '#fff7d6');
  }

  // Hai Chân Rồng & Móng Vuốt Hoàng Kim
  p(34, 58, 9, 12, '#1e1e2c');
  p(36, 68, 9, 4, '#f7e2a4');
  p(54, 58, 9, 12, '#1e1e2c');
  p(57, 68, 9, 4, '#f7e2a4');

  // Hai Tay Vuốt Rồng Phía Trước
  p(60, 38, 12, 7, '#27273a');
  p(70, 37, 6, 8, '#f7e2a4');

  // 4. Cổ & Đầu Rồng Bá Vương + Cặp Sừng Hoàng Kim Phân Nhánh
  ellipse(58, 24, 14, 11, '#1e1e2c');
  ditherRect(48, 16, 24, 15, '#312e42', '#1a1926');

  // Cặp Sừng Rồng Hoàng Kim
  line(52, 16, 38, 3, '#d4b06a', 3);
  line(38, 3, 45, 4, '#fff7d6', 2);
  line(58, 15, 48, 2, '#f7e2a4', 2);

  // Hàm Rồng Há Rộng Phun Lửa Ma Đạo
  p(64, 17, 20, 9, '#27273a');
  p(65, 27, 17, 6, '#181824');
  // Lửa rực trong hàm rồng
  ditherRect(68, 23, 14, 5, '#fde047', '#f97316');
  // Răng nanh rồng
  p(70, 22, 2, 3, '#ffffff');
  p(76, 22, 2, 3, '#ffffff');
  p(81, 22, 2, 3, '#ffffff');

  // Mắt Rồng Hoàng Kim Sáng Quắc
  p(66, 18, 5, 3, '#ef4444');
  p(68, 18, 2, 2, '#fef08a');

  applyPixelOutline('#050508');
  return pt.c;
}

function bakeRivalMaster(theme = 'crimson', frame = 0) {
  // Cao Thủ Đối Thủ Lôi Đài 1v1 (40 x 48 px)
  const pt = createPainter(40, 48);
  const { p, ditherRect, line, applyPixelOutline } = pt;
  const step = frame % 2 === 1 ? 3 : 0;
  const cols = theme === 'thunder'
    ? { dark: '#2e1065', mid: '#581c87', hi: '#a855f7', trim: '#e9d5ff', blade: '#c084fc' }
    : (theme === 'sovereign'
      ? { dark: '#1c1917', mid: '#292524', hi: '#d4b06a', trim: '#fff7d6', blade: '#fde047' }
      : { dark: '#450a0a', mid: '#7f1d1d', hi: '#e11d48', trim: '#fda4af', blade: '#fb7185' });

  p(8, 18, 10, 19, cols.dark); // Áo choàng bay
  p(14 - step, 35, 5, 9, '#111118');
  p(22 + step, 35, 5, 9, '#111118');
  ditherRect(13, 25, 15, 12, cols.mid, cols.dark);
  p(13, 16, 15, 10, cols.mid);
  p(13, 23, 15, 2, cols.trim);
  p(9, 15, 5, 3, cols.hi);
  p(27, 15, 5, 3, cols.hi);
  // Đầu & Mão Cao Thủ
  p(16, 8, 8, 8, '#f5dec3');
  p(18, 11, 2, 2, cols.hi);
  p(22, 11, 2, 2, cols.hi);
  p(15, 5, 10, 4, '#18181f');
  p(18, 2, 5, 3, cols.trim);
  // Trường Kiếm cầm tay chỉ về phía trước
  line(29, 23, 38, 14, cols.blade, 2);
  p(28, 22, 3, 3, '#f7e2a4');

  applyPixelOutline('#050508');
  return pt.c;
}

// ============================================================================
// 4. VẼ 5 LINH THÚ BAY HI-BIT (24 x 22 px)
// ============================================================================
function bakePet(petId) {
  const pt = createPainter(24, 22);
  const { p, ellipse, line, applyPixelOutline } = pt;

  if (petId === 'turtle') {
    ellipse(12, 12, 8, 5, '#047857');
    ellipse(12, 11, 6, 4, '#34d399');
    p(10, 9, 4, 4, '#d4b06a');
    p(19, 10, 4, 3, '#6ee7b7');
  } else if (petId === 'tiger') {
    ellipse(12, 12, 7, 4, '#f8fafc');
    p(10, 9, 1, 5, '#334155');
    p(14, 9, 1, 5, '#334155');
    ellipse(18, 9, 4, 4, '#ffffff');
    p(19, 8, 2, 2, '#38bdf8');
  } else if (petId === 'phoenix') {
    line(4, 6, 12, 12, '#f97316', 3);
    line(12, 12, 20, 5, '#fb923c', 3);
    ellipse(13, 12, 5, 3, '#fde047');
    line(3, 15, 9, 13, '#ef4444', 2);
  } else if (petId === 'fox') {
    ellipse(7, 11, 5, 5, '#fda4af');
    ellipse(13, 13, 5, 3, '#fff1f2');
    ellipse(18, 10, 4, 3, '#ffffff');
    p(17, 5, 2, 3, '#fb7185');
    p(20, 5, 2, 3, '#fb7185');
  } else {
    // Hoàng Kim Kỳ Lân [Z]
    ellipse(12, 13, 7, 4, '#d4b06a');
    p(9, 10, 7, 3, '#fff7d6');
    ellipse(18, 9, 4, 4, '#f7e2a4');
    line(19, 6, 22, 2, '#fff9db', 2);
    p(5, 10, 4, 4, '#f97316');
  }

  applyPixelOutline('#050508');
  return pt.c;
}

// ============================================================================
// 5. KIẾN TRÚC ĐỘNG PHỦ, CÂY ĐÀO TIÊN & ĐÈN LỒNG ĐÁ CỔ HI-BIT
// ============================================================================
function bakePeachTree() {
  // Cây Đào Tiên Cổ Thụ (76 x 82 px)
  const pt = createPainter(76, 82);
  const { p, ellipse, line, applyPixelOutline } = pt;

  // Gốc rễ & Thân gỗ cổ thụ uốn lượn
  p(30, 52, 13, 26, '#3f271e');
  p(33, 54, 5, 22, '#5c3a2d');
  p(24, 74, 24, 4, '#291811');
  line(34, 54, 20, 36, '#4a2e23', 5);
  line(38, 52, 54, 34, '#4a2e23', 5);
  line(36, 50, 36, 26, '#5c3a2d', 5);

  // Tán Hoa Đào Tiên 4 Lớp Sắc Độ Hồng Phấn
  const clusters = [
    [20, 32, 15, 11], [54, 30, 16, 11], [37, 20, 19, 13],
    [25, 22, 14, 10], [48, 22, 14, 10], [37, 32, 16, 10]
  ];
  clusters.forEach(([cx, cy, rx, ry]) => ellipse(cx, cy, rx, ry, '#9f1239'));
  clusters.forEach(([cx, cy, rx, ry]) => ellipse(cx, cy - 2, rx - 2, ry - 2, '#e11d48'));
  clusters.forEach(([cx, cy, rx, ry]) => ellipse(cx - 1, cy - 3, rx - 4, ry - 3, '#fb7185'));
  clusters.forEach(([cx, cy]) => {
    p(cx - 4, cy - 5, 3, 2, '#ffe4e6');
    p(cx + 3, cy - 3, 2, 2, '#fff1f2');
  });

  applyPixelOutline('#09070a');
  return pt.c;
}

function bakeStoneLantern() {
  // Đèn Lồng Đá Cổ Tỏa Sáng (22 x 42 px)
  const pt = createPainter(22, 42);
  const { p, applyPixelOutline } = pt;

  p(5, 36, 12, 4, '#3f3f46');
  p(8, 22, 6, 14, '#52525b');
  p(5, 19, 12, 3, '#71717a');
  // Buồng lửa đèn lồng rực sáng
  p(6, 11, 10, 8, '#78350f');
  p(8, 12, 6, 6, '#fde047');
  p(9, 13, 4, 4, '#fffbeb');
  // Mái chóp đá cong
  p(3, 8, 16, 3, '#52525b');
  p(6, 5, 10, 3, '#71717a');
  p(9, 2, 4, 3, '#d4b06a');

  applyPixelOutline('#07070b');
  return pt.c;
}

function bakeHubStructure(kind) {
  if (kind === 'trib_altar') {
    // Đài Độ Kiếp Lôi Ấn (56 x 64 px)
    const pt = createPainter(56, 64);
    const { p, ditherRect, line, applyPixelOutline } = pt;
    p(4, 54, 48, 7, '#272736');
    p(9, 48, 38, 6, '#3f3f52');
    p(8, 47, 40, 2, '#d4b06a');
    // Bia đá Lôi Thần khảm mạch vàng
    ditherRect(18, 14, 20, 34, '#1e1b2e', '#13111c');
    p(17, 13, 22, 2, '#d4b06a');
    p(21, 9, 14, 4, '#f7e2a4');
    // Ấn tia sét vàng kim chính giữa bia
    line(29, 17, 24, 27, '#fde047', 2);
    line(24, 27, 30, 28, '#fff9db', 2);
    line(30, 28, 25, 40, '#fde047', 2);
    // 2 Cột trụ dẫn lôi 2 bên
    p(10, 26, 4, 22, '#3f3f52'); p(9, 23, 6, 3, '#f7e2a4');
    p(42, 26, 4, 22, '#3f3f52'); p(41, 23, 6, 3, '#f7e2a4');
    applyPixelOutline('#06060a');
    return pt.c;
  }

  if (kind === 'furnace_big') {
    // Cửu Long Bát Quái Đan Đỉnh (58 x 62 px)
    const pt = createPainter(58, 62);
    const { p, ditherRect, ellipse, applyPixelOutline } = pt;
    p(6, 54, 46, 6, '#27241d');
    // 3 Chân đỉnh đồng
    p(13, 44, 6, 11, '#92400e');
    p(26, 45, 6, 10, '#78350f');
    p(39, 44, 6, 11, '#92400e');
    // Bụng Đan Đỉnh tròn rực lửa
    ellipse(29, 32, 18, 14, '#9a3412');
    ditherRect(14, 22, 30, 19, '#c2410c', '#7c2d12');
    // Tai đỉnh Hoàng Kim 2 bên
    p(6, 22, 6, 12, '#d4b06a'); p(8, 25, 3, 6, '#121218');
    p(46, 22, 6, 12, '#d4b06a'); p(47, 25, 3, 6, '#121218');
    // Ô cửa lửa Đan Tâm phát sáng ở giữa
    ellipse(29, 32, 8, 6, '#451a03');
    ellipse(29, 32, 6, 4, '#f97316');
    ellipse(29, 32, 3, 2, '#fef08a');
    // Nắp đỉnh Hoàng Kim & Khói linh đan
    p(14, 17, 30, 4, '#d4b06a');
    p(20, 13, 18, 4, '#f7e2a4');
    p(26, 8, 6, 5, '#fb923c');
    p(28, 9, 2, 3, '#fff9db');
    applyPixelOutline('#06060a');
    return pt.c;
  }

  if (kind === 'elder_npc') {
    // Thanh Vân Tiên Các & Trưởng Lão Râu Bạc (68 x 68 px)
    const pt = createPainter(68, 68);
    const { p, ditherRect, line, applyPixelOutline } = pt;
    // Thềm đá cẩm thạch
    p(4, 58, 60, 7, '#3f3f4e');
    p(10, 54, 48, 4, '#cbd5e1');
    // Cột trụ son thếp vàng
    p(12, 28, 5, 26, '#991b1b'); p(13, 28, 2, 26, '#dc2626');
    p(51, 28, 5, 26, '#991b1b'); p(52, 28, 2, 26, '#dc2626');
    ditherRect(17, 30, 34, 24, '#181824', '#101018');
    // Bức hoành phi chữ Z vàng giữa điện
    p(26, 27, 16, 6, '#1c1917');
    p(25, 26, 18, 1, '#f7e2a4');
    p(31, 29, 6, 3, '#fde047');
    // Mái ngói lưu ly Hoàng Kim 2 tầng cong vút!
    ditherRect(6, 20, 56, 7, '#b45309', '#d97706');
    line(3, 25, 10, 19, '#fde047', 2);
    line(65, 25, 58, 19, '#fde047', 2);
    ditherRect(14, 9, 40, 8, '#d97706', '#f59e0b');
    line(11, 15, 18, 9, '#fff7d6', 2);
    line(57, 15, 50, 9, '#fff7d6', 2);
    p(32, 4, 4, 5, '#fff9db');
    // Trưởng lão Tiên Ông đứng trước điện
    p(30, 42, 8, 13, '#f8fafc');
    p(31, 42, 6, 12, '#e2e8f0');
    p(31, 35, 6, 6, '#fde8d0');
    p(32, 39, 4, 6, '#ffffff'); // Chòm râu bạc dài
    p(31, 33, 6, 2, '#f7e2a4');
    applyPixelOutline('#06060a');
    return pt.c;
  }

  if (kind === 'duel_arena_statue') {
    // Thiên Kiếm Lôi Đài Song Kiếm Giao Phong (58 x 64 px)
    const pt = createPainter(58, 64);
    const { p, line, ditherRect, applyPixelOutline } = pt;
    p(5, 54, 48, 7, '#272530');
    ditherRect(12, 42, 34, 12, '#3f3b4d', '#282533');
    p(10, 41, 38, 2, '#d4b06a');
    // Song Cự Kiếm Hoàng Kim & Huyết Ma cắm chéo trên đài đá
    line(12, 8, 38, 40, '#fde047', 4);
    line(13, 8, 38, 39, '#fffbeb', 2);
    line(46, 8, 20, 40, '#fb7185', 4);
    line(45, 8, 20, 39, '#ffe4e6', 2);
    applyPixelOutline('#06060a');
    return pt.c;
  }

  // Cổng Không Gian Hư Không Bí Cảnh (62 x 66 px)
  const pt = createPainter(62, 66);
  const { p, ellipse, applyPixelOutline } = pt;
  p(5, 56, 52, 7, '#231f33');
  p(11, 51, 40, 5, '#352f4d');
  // Vòng Cổng Nguyệt Môn Đá Cổ Khảm Vàng
  ellipse(31, 30, 22, 22, '#3b3354');
  ellipse(31, 30, 19, 19, '#d4b06a');
  // Lõi xoáy Hư Không Tím-Lam Rực Sáng
  ellipse(31, 30, 16, 16, '#3b0764');
  ellipse(31, 30, 12, 12, '#7e22ce');
  ellipse(31, 30, 8, 8, '#c084fc');
  ellipse(31, 30, 4, 4, '#f3e8ff');
  applyPixelOutline('#06060a');
  return pt.c;
}

// ============================================================================
// KHO LƯU TRỮ TOÀN BỘ SPRITE HI-BIT ĐÃ KẾT XUẤT SẴN (CACHE 60FPS SIÊU MƯỢT)
// ============================================================================
export const HIBIT = {
  ready: false,
  geminiLoaded: false,
  geminiLoading: false,
  version: 1,
  heroes: {},
  companions: {},
  npcElder: null,
  monsters: {},
  rivals: {},
  pets: {},
  props: {},
  hub: {}
};

export function initHiBitGraphics() {
  if (HIBIT.ready) return;

  for (const stg of [1, 2, 3]) {
    HIBIT.heroes[stg] = [
      packSprite(bakeHeroStage(stg, 0)),
      packSprite(bakeHeroStage(stg, 1)),
      packSprite(bakeHeroStage(stg, 2))
    ];
  }

  for (const cid of ['ice_fairy', 'alchemist_girl', 'golden_monk']) {
    HIBIT.companions[cid] = [
      packSprite(bakeCompanion(cid, 0)),
      packSprite(bakeCompanion(cid, 1))
    ];
  }

  HIBIT.monsters.wolf = [packSprite(bakeWolf(0)), packSprite(bakeWolf(1))];
  HIBIT.monsters.bat = [packSprite(bakeBat(0)), packSprite(bakeBat(1))];
  HIBIT.monsters.snake = [packSprite(bakeSnake(0)), packSprite(bakeSnake(1))];
  HIBIT.monsters.golem = [packSprite(bakeGolem(0)), packSprite(bakeGolem(1))];
  HIBIT.monsters.qilin_demon = [packSprite(bakeFireBeast(0)), packSprite(bakeFireBeast(1))];
  HIBIT.monsters.dragon = [packSprite(bakeDragonBoss(0)), packSprite(bakeDragonBoss(1))];

  HIBIT.rivals.rival_crimson = [packSprite(bakeRivalMaster('crimson', 0)), packSprite(bakeRivalMaster('crimson', 1))];
  HIBIT.rivals.rival_thunder = [packSprite(bakeRivalMaster('thunder', 0)), packSprite(bakeRivalMaster('thunder', 1))];
  HIBIT.rivals.rival_sovereign = [packSprite(bakeRivalMaster('sovereign', 0)), packSprite(bakeRivalMaster('sovereign', 1))];

  for (const pid of ['turtle', 'tiger', 'phoenix', 'fox', 'z_qilin']) {
    HIBIT.pets[pid] = packSprite(bakePet(pid));
  }

  HIBIT.props.peachTree = bakePeachTree();
  HIBIT.props.lantern = bakeStoneLantern();

  for (const hk of ['trib_altar', 'furnace_big', 'elder_npc', 'duel_arena_statue', 'portal_gate']) {
    HIBIT.hub[hk] = bakeHubStructure(hk);
  }

  HIBIT.ready = true;
}

// ============================================================================
// BỘ NẠP & KẾT XUẤT 26 SPRITE PIXEL ART 16-BIT GEMINI TÁCH NỀN TRONG SUỐT
// (Tự động canh tâm chân nhân vật, tạo khung chuyển động thở/bước/vỗ cánh/xuất kiếm
//  và tạo sẵn Hit-Flash trắng + Lật hướng 60FPS không nhòe pixel!)
// ============================================================================
const CANVAS_SCALE = 3;

function loadSpriteImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load sprite: ' + url));
    img.src = url;
  });
}

function bakeGeminiActorFrames(img, opts = {}) {
  const logicalH = opts.logicalH || 52;
  const leftPadRatio = opts.leftPadRatio || 0;
  const rightPadRatio = opts.rightPadRatio || 0;
  const flying = Boolean(opts.flying);
  const yOffset = opts.yOffset || 0;
  const framesCount = opts.framesCount || 3;
  const swordSwinger = Boolean(opts.swordSwinger);

  const drawH = Math.round(logicalH * CANVAS_SCALE);
  const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
  const drawW = Math.max(12, Math.round(drawH * aspect));
  const padL = Math.round(drawW * leftPadRatio);
  const padR = Math.round(drawW * (rightPadRatio || (swordSwinger ? 0.22 : 0)));
  const marginX = 9;
  const topPad = 9;

  const cw = drawW + padL + padR + marginX * 2;
  const ch = drawH + topPad;
  // Tâm nhân vật (sx) luôn khóa đúng trục thân giữa (baseX + drawW * 0.44) để khi vung kiếm dài ra trước không bị lệch chân!
  const outLogicalW = Math.round(cw / CANVAS_SCALE);
  const outLogicalH = Math.round(ch / CANVAS_SCALE);
  const baseX = Math.round(cw * 0.5 - drawW * (swordSwinger ? 0.42 : 0.5));

  const srcW = img.naturalWidth;
  const srcH = img.naturalHeight;
  const splitSrcY = Math.round(srcH * 0.70);
  const splitDstH = Math.round(drawH * 0.70);
  // Khớp xoay thắt lưng có phần chồng mí (58%..72%) để xoay thân trên + kiếm mà chân vẫn bám vững trên sàn đá!
  const legStartSrcY = Math.round(srcH * 0.58);
  const legStartDstY = Math.round(drawH * 0.58);
  const torsoEndSrcY = Math.round(srcH * 0.70);
  const torsoEndDstH = Math.round(drawH * 0.70);
  const pivotLocalX = Math.round(drawW * 0.42);
  const pivotLocalY = Math.round(drawH * 0.64);

  const drawSwungPose = (cx, stepForwardPx, torsoDropPx, angleDeg) => {
    cx.imageSmoothingEnabled = false;
    // 1. Vẽ phần chân & hạ y bám sàn bước tấn công về phía trước
    cx.drawImage(
      img,
      0, legStartSrcY, srcW, srcH - legStartSrcY,
      baseX + stepForwardPx, topPad + legStartDstY, drawW, drawH - legStartDstY
    );
    // 2. Xoay phần thân trên + tay + thanh kiếm quanh trục thắt lưng (giữ nguyên pixel sắc cạnh 100%)
    cx.save();
    cx.imageSmoothingEnabled = false;
    const px0 = baseX + stepForwardPx + pivotLocalX;
    const py0 = topPad + torsoDropPx + pivotLocalY;
    cx.translate(px0, py0);
    cx.rotate((angleDeg * Math.PI) / 180);
    cx.drawImage(
      img,
      0, 0, srcW, torsoEndSrcY,
      -pivotLocalX, -pivotLocalY, drawW, torsoEndDstH
    );
    cx.restore();
  };

  const frames = [];

  // Khung 0: Tư thế đứng chuẩn sắc nét
  {
    const { c, cx } = makeCanvas(cw, ch);
    cx.drawImage(img, baseX, topPad, drawW, drawH);
    frames.push(packSprite(c, outLogicalW, outLogicalH, { yOffset }));
  }

  // Khung 1: Chuyển động bước chân / hít thở / vỗ cánh 16-Bit
  {
    const { c, cx } = makeCanvas(cw, ch);
    if (flying) {
      cx.drawImage(img, baseX - 2, Math.max(0, topPad - 4), drawW + 4, drawH - 2);
    } else {
      cx.drawImage(
        img,
        0, splitSrcY, srcW, srcH - splitSrcY,
        baseX + 3, topPad + splitDstH, drawW, drawH - splitDstH
      );
      cx.drawImage(
        img,
        0, 0, srcW, splitSrcY,
        baseX + 1, topPad + 3, drawW, splitDstH
      );
    }
    frames.push(packSprite(c, outLogicalW, outLogicalH, { yOffset }));
  }

  if (swordSwinger) {
    // Khung 2: Dương cao thanh kiếm lấy đà bổ xuống (Wind-up Overhead)
    {
      const { c, cx } = makeCanvas(cw, ch);
      drawSwungPose(cx, -2, -2, -13);
      frames.push(packSprite(c, outLogicalW, outLogicalH, { yOffset }));
    }
    // Khung 3: Bổ mạnh thanh kiếm từ trên cao chém sấp xuống (Downward Cleave)
    {
      const { c, cx } = makeCanvas(cw, ch);
      drawSwungPose(cx, 7, 3, 33);
      frames.push(packSprite(c, outLogicalW, outLogicalH, { yOffset }));
    }
    // Khung 4: Bước tấn dài hất ngược thanh kiếm chéo lên / đâm kiếm (Upward Slash & Finisher Lunge)
    {
      const { c, cx } = makeCanvas(cw, ch);
      drawSwungPose(cx, 11, 1, 14);
      frames.push(packSprite(c, outLogicalW, outLogicalH, { yOffset }));
    }
  } else if (framesCount >= 3) {
    // Khung 2: Quái vật / thú chồm người lao tới tấn công
    const { c, cx } = makeCanvas(cw, ch);
    if (flying) {
      cx.drawImage(img, baseX + 6, topPad + 2, drawW, drawH);
    } else {
      cx.drawImage(
        img,
        0, splitSrcY, srcW, srcH - splitSrcY,
        baseX + 4, topPad + splitDstH, drawW, drawH - splitDstH
      );
      cx.drawImage(
        img,
        0, 0, srcW, splitSrcY,
        baseX + 8, topPad + 2, drawW, splitDstH
      );
    }
    frames.push(packSprite(c, outLogicalW, outLogicalH, { yOffset }));
  }

  return frames;
}

function bakeGeminiSinglePack(img, logicalH) {
  const drawH = Math.round(logicalH * CANVAS_SCALE);
  const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
  const drawW = Math.max(12, Math.round(drawH * aspect));
  const { c, cx } = makeCanvas(drawW, drawH);
  cx.drawImage(img, 0, 0, drawW, drawH);
  return packSprite(c, Math.round(drawW / CANVAS_SCALE), logicalH);
}

function bakeGeminiHubCanvas(img, logicalH, elderImg = null) {
  const drawH = Math.round(logicalH * CANVAS_SCALE);
  const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
  const drawW = Math.max(24, Math.round(drawH * aspect));
  const { c, cx } = makeCanvas(drawW, drawH);
  cx.drawImage(img, 0, 0, drawW, drawH);

  // Ghép Trưởng Lão Bạch Phát cầm Trượng Rồng đứng trước bậc thềm Thanh Vân Tiên Các!
  if (elderImg) {
    const elderH = Math.round(38 * CANVAS_SCALE);
    const elderW = Math.round(elderH * (elderImg.naturalWidth / Math.max(1, elderImg.naturalHeight)));
    const ex = Math.round(drawW * 0.54);
    const ey = drawH - elderH - 2;
    cx.drawImage(elderImg, ex, ey, elderW, elderH);
  }

  c.logicalW = Math.round(drawW / CANVAS_SCALE);
  c.logicalH = logicalH;
  return c;
}

export async function loadGeminiPixelSprites(onReady) {
  initHiBitGraphics();
  if (HIBIT.geminiLoaded || HIBIT.geminiLoading) return;
  HIBIT.geminiLoading = true;

  const SPRITE_FILES = [
    'hero_1', 'hero_2', 'hero_3',
    'npc_elder',
    'comp_ice_fairy', 'comp_golden_monk', 'comp_alchemist_girl',
    'rival_crimson', 'rival_thunder', 'rival_sovereign',
    'mob_wolf', 'mob_bat', 'mob_snake', 'mob_golem', 'mob_qilin', 'boss_dragon',
    'pet_turtle', 'pet_tiger', 'pet_phoenix', 'pet_fox', 'pet_z_qilin',
    'hub_trib_altar', 'hub_furnace_big', 'hub_duel_statue', 'hub_sect_pavilion', 'hub_portal_gate'
  ];

  try {
    const entries = await Promise.all(
      SPRITE_FILES.map(async (key) => [key, await loadSpriteImage(`./assets/sprites/${key}.png`)])
    );
    const imgs = Object.fromEntries(entries);

    // 1. 3 Cấp Tiến Hóa Nhân Vật Chính (Tích hợp đủ 5 khung: Đứng, Chạy, Dương Kiếm, Bổ Kiếm Chém Xuống, Hất Kiếm Lên!)
    HIBIT.heroes[1] = bakeGeminiActorFrames(imgs.hero_1, { logicalH: 54, leftPadRatio: 0.18, swordSwinger: true });
    HIBIT.heroes[2] = bakeGeminiActorFrames(imgs.hero_2, { logicalH: 60, leftPadRatio: 0.10, swordSwinger: true });
    HIBIT.heroes[3] = bakeGeminiActorFrames(imgs.hero_3, { logicalH: 62, leftPadRatio: 0.12, swordSwinger: true });

    // 2. Trưởng Lão & 3 Đạo Lữ Tổ Đội
    HIBIT.npcElder = bakeGeminiSinglePack(imgs.npc_elder, 52);
    HIBIT.companions.ice_fairy = bakeGeminiActorFrames(imgs.comp_ice_fairy, { logicalH: 48, leftPadRatio: 0.10, swordSwinger: true });
    HIBIT.companions.golden_monk = bakeGeminiActorFrames(imgs.comp_golden_monk, { logicalH: 50, leftPadRatio: 0, swordSwinger: true });
    HIBIT.companions.alchemist_girl = bakeGeminiActorFrames(imgs.comp_alchemist_girl, { logicalH: 47, leftPadRatio: 0, framesCount: 2 });

    // 3. 3 Cao Thủ Lôi Đài Đấu Pháp 1v1
    HIBIT.rivals.rival_crimson = bakeGeminiActorFrames(imgs.rival_crimson, { logicalH: 56, leftPadRatio: 0.12, swordSwinger: true });
    HIBIT.rivals.rival_thunder = bakeGeminiActorFrames(imgs.rival_thunder, { logicalH: 52, leftPadRatio: 0, swordSwinger: true });
    HIBIT.rivals.rival_sovereign = bakeGeminiActorFrames(imgs.rival_sovereign, { logicalH: 54, leftPadRatio: 0, swordSwinger: true });

    // 4. 5 Yêu Thú Bí Cảnh & Đại Boss Hắc Long Ma Tôn
    HIBIT.monsters.wolf = bakeGeminiActorFrames(imgs.mob_wolf, { logicalH: 40, framesCount: 3 });
    HIBIT.monsters.bat = bakeGeminiActorFrames(imgs.mob_bat, { logicalH: 38, flying: true, yOffset: -7, framesCount: 3 });
    HIBIT.monsters.snake = bakeGeminiActorFrames(imgs.mob_snake, { logicalH: 50, framesCount: 3 });
    HIBIT.monsters.golem = bakeGeminiActorFrames(imgs.mob_golem, { logicalH: 58, framesCount: 3 });
    HIBIT.monsters.qilin_demon = bakeGeminiActorFrames(imgs.mob_qilin, { logicalH: 56, framesCount: 3 });
    HIBIT.monsters.dragon = bakeGeminiActorFrames(imgs.boss_dragon, { logicalH: 96, flying: true, yOffset: -3, framesCount: 3 });

    // 5. 5 Linh Thú Bay Hộ Chủ
    HIBIT.pets.turtle = bakeGeminiSinglePack(imgs.pet_turtle, 25);
    HIBIT.pets.tiger = bakeGeminiSinglePack(imgs.pet_tiger, 25);
    HIBIT.pets.phoenix = bakeGeminiSinglePack(imgs.pet_phoenix, 32);
    HIBIT.pets.fox = bakeGeminiSinglePack(imgs.pet_fox, 31);
    HIBIT.pets.z_qilin = bakeGeminiSinglePack(imgs.pet_z_qilin, 33);

    // 6. 5 Công Trình Kiến Trúc Động Phủ (Kèm Trưởng Lão đứng trước Thanh Vân Tiên Các!)
    HIBIT.hub.trib_altar = bakeGeminiHubCanvas(imgs.hub_trib_altar, 74);
    HIBIT.hub.furnace_big = bakeGeminiHubCanvas(imgs.hub_furnace_big, 74);
    HIBIT.hub.duel_arena_statue = bakeGeminiHubCanvas(imgs.hub_duel_statue, 78);
    HIBIT.hub.elder_npc = bakeGeminiHubCanvas(imgs.hub_sect_pavilion, 70, imgs.npc_elder);
    HIBIT.hub.portal_gate = bakeGeminiHubCanvas(imgs.hub_portal_gate, 74);

    HIBIT.geminiLoaded = true;
    HIBIT.version++;
    if (typeof onReady === 'function') onReady();
  } catch (err) {
    console.warn('Giữ bộ sprite dự phòng do chưa nạp được PNG:', err);
  } finally {
    HIBIT.geminiLoading = false;
  }
}

// ============================================================================
// BỘ VẼ 7 QUẦN XỨ MÔI TRƯỜNG PARALLAX + ÁNH SÁNG ĐỘNG HD-2D
// (Vẽ trên hệ tọa độ Hi-Bit 480 x 222 -> 960 x 444 crisp 2x integer pixel!)
// ============================================================================
const BIOME_THEMES = {
  hub: {
    skyTop: '#090b16', skyMid: '#14182e', skyLow: '#241e38',
    mtnFar: '#161b30', mtnNear: '#101322', mist: 'rgba(247, 226, 164, 0.08)',
    floorTop: '#242331', floorMid: '#1a1924', floorLine: '#2d2b3d', trim: '#d4b06a',
    petalColor: '#fda4af'
  },
  forest: { // Rừng Hắc Phong
    skyTop: '#061014', skyMid: '#0c1f24', skyLow: '#132e32',
    mtnFar: '#0d2326', mtnNear: '#08171a', mist: 'rgba(110, 231, 183, 0.08)',
    floorTop: '#162421', floorMid: '#0f1a18', floorLine: '#1f332e', trim: '#34d399',
    petalColor: '#6ee7b7'
  },
  cave: { // Hang Huyết Dực
    skyTop: '#0f0718', skyMid: '#1c0d2b', skyLow: '#2b133d',
    mtnFar: '#220e33', mtnNear: '#150821', mist: 'rgba(192, 132, 252, 0.09)',
    floorTop: '#1f162b', floorMid: '#150f1f', floorLine: '#2d2040', trim: '#a855f7',
    petalColor: '#d8b4fe'
  },
  swamp: { // Đầm Độc Xà Tinh
    skyTop: '#07120e', skyMid: '#0e2419', skyLow: '#183623',
    mtnFar: '#11291b', mtnNear: '#0b1c12', mist: 'rgba(52, 211, 153, 0.11)',
    floorTop: '#16261c', floorMid: '#101c14', floorLine: '#213829', trim: '#10b981',
    petalColor: '#86efac'
  },
  palace: { // Cổ Điện Khôi Lỗi
    skyTop: '#120f0a', skyMid: '#211b11', skyLow: '#332918',
    mtnFar: '#261f13', mtnNear: '#1a150d', mist: 'rgba(212, 176, 106, 0.1)',
    floorTop: '#26221b', floorMid: '#1c1914', floorLine: '#383226', trim: '#f7e2a4',
    petalColor: '#fde68a'
  },
  volcano: { // Hỏa Diệm Sơn & Hang Hắc Long
    skyTop: '#140608', skyMid: '#290b0f', skyLow: '#451217',
    mtnFar: '#2e0d12', mtnNear: '#1c070a', mist: 'rgba(251, 113, 133, 0.11)',
    floorTop: '#261416', floorMid: '#1a0d0f', floorLine: '#3b1d20', trim: '#fb7185',
    petalColor: '#fdba74'
  },
  void: { // Hư Không Bí Cảnh
    skyTop: '#090514', skyMid: '#170b30', skyLow: '#29134f',
    mtnFar: '#1d0e3b', mtnNear: '#120826', mist: 'rgba(216, 180, 254, 0.1)',
    floorTop: '#1c142e', floorMid: '#130d21', floorLine: '#2e214a', trim: '#c084fc',
    petalColor: '#e9d5ff'
  }
};

export function pickBiomeKey(zone) {
  if (zone.type === 'hub' || zone.type === 'duel') return 'hub';
  if (zone.type === 'void') return 'void';
  if (zone.type === 'boss') return 'volcano';
  if (zone.type === 'tower') return 'palace';
  const mapBiomes = ['forest', 'cave', 'swamp', 'palace', 'volcano', 'volcano'];
  return mapBiomes[zone.id] || 'forest';
}

// Hạt môi trường bay lơ lửng (Cánh hoa đào rơi / Đom đóm linh khí / Tàn lửa)
const ambientMotes = Array.from({ length: 28 }, (_, i) => ({
  x: (i * 37) % 480,
  y: (i * 23) % 210,
  vx: -0.14 - (i % 3) * 0.06,
  vy: 0.11 + (i % 4) * 0.05,
  sz: (i % 3 === 0) ? 2 : 1
}));

export function drawHiBitEnvironment(ctx, S, W, H, groundY, camX, tick, zone, isTribulation) {
  initHiBitGraphics();
  const bKey = isTribulation ? 'void' : pickBiomeKey(zone);
  const bm = BIOME_THEMES[bKey] || BIOME_THEMES.hub;

  const px = (x, y, w, h, col) => {
    ctx.fillStyle = col;
    ctx.fillRect(Math.floor(x) * S, Math.floor(y) * S, Math.ceil(w) * S, Math.ceil(h) * S);
  };

  // 1. Bầu trời Đa Tầng Chuyển Sắc Mượt
  const skyGrad = ctx.createLinearGradient(0, 0, 0, groundY * S);
  skyGrad.addColorStop(0, bm.skyTop);
  skyGrad.addColorStop(0.55, bm.skyMid);
  skyGrad.addColorStop(1, bm.skyLow);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, W * S, groundY * S);

  // 2. Bầu Trời Sao Đêm Lấp Lánh
  for (let i = 0; i < 24; i++) {
    const sx = ((i * 53 - Math.floor(camX * 0.05)) % W + W) % W;
    const sy = 8 + ((i * 19) % 62);
    const twinkle = ((Math.floor(tick / 16) + i) % 4 === 0);
    px(sx, sy, twinkle ? 2 : 1, twinkle ? 2 : 1, twinkle ? '#fff7d6' : 'rgba(242,239,230,0.35)');
  }

  // 3. Mặt Trăng Tròn Khổng Lồ Tỏa Quầng Sáng HD-2D & Ấn Pháp Trận Chữ [Z]
  const moonX = Math.floor(380 - camX * 0.06);
  const moonY = 36;
  const moonGlow = ctx.createRadialGradient(moonX * S, moonY * S, 6 * S, moonX * S, moonY * S, 58 * S);
  moonGlow.addColorStop(0, bKey === 'volcano' ? 'rgba(251, 113, 133, 0.32)' : 'rgba(247, 226, 164, 0.28)');
  moonGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = moonGlow;
  ctx.fillRect((moonX - 60) * S, (moonY - 60) * S, 120 * S, 120 * S);

  // Đĩa trăng Pixel tròn bậc thang
  for (let dy = -16; dy <= 16; dy++) {
    const span = Math.floor(Math.sqrt(Math.max(0, 16 * 16 - dy * dy)));
    px(moonX - span, moonY + dy, span * 2, 1, bKey === 'volcano' ? '#4c0519' : '#2d2518');
    if (Math.abs(dy) <= 13) {
      const sp2 = Math.floor(Math.sqrt(Math.max(0, 13 * 13 - dy * dy)));
      px(moonX - sp2, moonY + dy, sp2 * 2, 1, bKey === 'volcano' ? '#881337' : '#423621');
    }
  }
  // Ấn chữ Z Hoàng Kim tinh xảo giữa mặt trăng
  px(moonX - 5, moonY - 6, 11, 2, '#f7e2a4');
  for (let z = 0; z < 8; z++) px(moonX + 3 - z, moonY - 4 + z, 3, 2, '#f7e2a4');
  px(moonX - 5, moonY + 4, 11, 2, '#f7e2a4');

  // 4. Đảo Tiên Lơ Lửng Có Thác Linh Tuyền Chảy Xuống (Parallax 0.14x)
  if (bKey === 'hub' || bKey === 'palace' || bKey === 'void') {
    const islX = Math.floor(110 - camX * 0.14);
    const islY = 42 + Math.floor(Math.sin(tick * 0.04) * 2);
    px(islX - 24, islY, 48, 4, '#2a283d');
    px(islX - 18, islY + 4, 36, 5, '#1e1c2e');
    px(islX - 10, islY + 9, 20, 5, '#151321');
    px(islX - 3, islY + 14, 6, 5, '#151321');
    // Đình tiên nhỏ trên đảo bay
    px(islX - 9, islY - 6, 18, 2, '#d4b06a');
    px(islX - 6, islY - 11, 12, 5, '#312c45');
    px(islX - 11, islY - 13, 22, 2, '#f7e2a4');
    // Thác nước đổ từ đảo tiên
    const wf = Math.floor(tick / 5) % 3;
    px(islX + 6, islY + 2, 4, 28, 'rgba(56, 189, 248, 0.45)');
    px(islX + 7, islY + 2 + wf * 2, 2, 22, '#bae6fd');
  }

  // 5. Dãy Núi Tiên Sơn 2 Lớp Parallax + Biển Sương Mù Trôi Lững Lờ
  const farShift = Math.floor(camX * 0.22);
  for (let i = -1; i < 10; i++) {
    const mx = i * 74 - (farShift % 74);
    const peakY = 58 + ((i * 23) % 24);
    for (let s = 0; s < 32; s++) {
      const y = peakY + s * 2;
      if (y >= groundY) break;
      px(mx - s * 2, y, 22 + s * 4, 2, bm.mtnFar);
    }
  }

  // Lớp sương mù linh khí giữa 2 tầng núi
  ctx.fillStyle = bm.mist;
  ctx.fillRect(0, (groundY - 34) * S, W * S, 24 * S);

  const nearShift = Math.floor(camX * 0.45);
  for (let i = -1; i < 10; i++) {
    const mx = i * 86 - (nearShift % 86);
    const peakY = 82 + ((i * 17) % 18);
    for (let s = 0; s < 24; s++) {
      const y = peakY + s * 2;
      if (y >= groundY) break;
      px(mx - s * 2.5, y, 28 + s * 5, 2, bm.mtnNear);
    }
  }

  // Nếu ở Rừng Hắc Phong: Thêm hàng bóng cây Tùng Trúc cổ thụ dọc chân núi
  if (bKey === 'forest' || bKey === 'swamp') {
    const treeShift = Math.floor(camX * 0.68);
    for (let i = -1; i < 14; i++) {
      const tx = i * 44 - (treeShift % 44);
      px(tx + 8, groundY - 38, 3, 38, '#071412');
      px(tx, groundY - 42, 19, 9, '#0d2922');
      px(tx + 3, groundY - 50, 13, 9, '#13382e');
    }
  }

  // Nếu ở Hỏa Diệm Sơn / Hang Hắc Long: Sông Dung Nham Đỏ Rực ở đường chân trời!
  if (bKey === 'volcano') {
    px(0, groundY - 7, W, 5, '#991b1b');
    for (let lx = -Math.floor(camX * 0.8) % 28; lx < W; lx += 28) {
      px(lx + (tick % 8), groundY - 6, 14, 2, '#fb923c');
      px(lx + 4, groundY - 5, 6, 1, '#fef08a');
    }
  }

  // 6. Lan Can Đá Cổ Chạm Khắc & Sàn Đá Cẩm Thạch 2.5D Có Chiều Sâu
  if (bKey === 'hub' || bKey === 'palace') {
    const railShift = Math.floor(camX) % 36;
    px(0, groundY - 10, W, 2, '#525266');
    for (let rx = -railShift; rx < W + 36; rx += 36) {
      px(rx, groundY - 14, 5, 12, '#3f3f52');
      px(rx + 1, groundY - 16, 3, 2, '#d4b06a');
    }
  }

  // Mặt sàn 2.5D chuyển sắc có khối
  const floorGrad = ctx.createLinearGradient(0, groundY * S, 0, H * S);
  floorGrad.addColorStop(0, bm.floorTop);
  floorGrad.addColorStop(1, bm.floorMid);
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, (groundY - 2) * S, W * S, (H - groundY + 2) * S);

  // Đường viền thềm Hoàng Kim / Ngọc Bích
  px(0, groundY - 3, W, 2, bm.trim);
  px(0, groundY - 1, W, 1, '#09090f');

  // Hoa văn Gạch Đá Lát Sân Phối Cảnh 2.5D
  const tileShift = Math.floor(camX) % 48;
  for (let row = 0; row < 4; row++) {
    const ry = groundY + 12 + row * 18;
    px(0, ry, W, 1, bm.floorLine);
    const stag = (row % 2) * 24;
    for (let tx = -tileShift - 48 + stag; tx < W + 48; tx += 48) {
      px(tx, ry - 17, 1, 17, bm.floorLine);
      px(tx + 2, ry - 15, 6, 1, 'rgba(255,255,255,0.04)');
    }
  }

  // 7. Vẽ Cây Đào Tiên & Đèn Lồng Đá Cổ Tỏa Quầng Sáng HD-2D Ấm Áp Trong Động Phủ (Xen kẽ giữa 5 công trình!)
  if (zone.type === 'hub') {
    const peachPositions = [55, 272, 492, 722, 940, 1142];
    for (const pxTree of peachPositions) {
      const sx = Math.floor(pxTree - camX);
      if (sx > -90 && sx < W + 90) {
        ctx.drawImage(HIBIT.props.peachTree, (sx - 38) * S, (groundY - 76) * S, 76 * S, 82 * S);
      }
    }

    const lanternPositions = [112, 324, 544, 774, 992];
    for (const lx of lanternPositions) {
      const sx = Math.floor(lx - camX);
      if (sx > -50 && sx < W + 50) {
        ctx.drawImage(HIBIT.props.lantern, (sx - 11) * S, (groundY - 38) * S, 22 * S, 42 * S);
        // Quầng sáng vàng ấm HD-2D quanh ngọn đèn lồng!
        const lg = ctx.createRadialGradient(sx * S, (groundY - 22) * S, 2 * S, sx * S, (groundY - 16) * S, 42 * S);
        lg.addColorStop(0, 'rgba(253, 224, 71, 0.26)');
        lg.addColorStop(0.5, 'rgba(212, 176, 106, 0.1)');
        lg.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = lg;
        ctx.fillRect((sx - 44) * S, (groundY - 60) * S, 88 * S, 88 * S);
      }
    }
  }
}

export function drawAmbientWeatherMotes(ctx, S, W, H, tick, zone) {
  const bKey = pickBiomeKey(zone);
  const bm = BIOME_THEMES[bKey] || BIOME_THEMES.hub;
  const isVolcano = bKey === 'volcano';

  for (const m of ambientMotes) {
    m.x += m.vx + Math.sin((tick + m.y) * 0.03) * 0.15;
    m.y += isVolcano ? -Math.abs(m.vy) * 1.4 : m.vy;
    if (m.x < 0) m.x += W;
    if (m.x > W) m.x -= W;
    if (m.y > H) m.y = 4;
    if (m.y < 0) m.y = H - 6;

    ctx.fillStyle = bm.petalColor;
    ctx.fillRect(Math.floor(m.x) * S, Math.floor(m.y) * S, m.sz * S, m.sz * S);
  }
}
