// ============================================================================
// CỬU THIÊN PIXEL - BỘ TỔNG HỢP NHẠC NỀN & HIỆU ỨNG ÂM THANH CHIPTUNE 16-BIT
// ============================================================================

// Tần số nốt nhạc Ngũ Cung Tiên Hiệp (C - D - E - G - A) vui tai, trong trẻo
const NOTE = {
  C3: 130.81, D3: 146.83, E3: 164.81, G3: 196.00, A3: 220.00,
  C4: 261.63, D4: 293.66, E4: 329.63, G4: 392.00, A4: 440.00,
  C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880.00,
  C6: 1046.50, D6: 1174.66, E6: 1318.51, G6: 1567.98
};

// Giai điệu Động Phủ: Nhịp nhộn nhàng, tiêu dao vui tai (16 bước / vòng)
const TOWN_MELODY = [
  NOTE.E5, NOTE.G5, NOTE.A5, NOTE.G5,  NOTE.E5, NOTE.D5, NOTE.C5, NOTE.D5,
  NOTE.E5, NOTE.G5, NOTE.C6, NOTE.A5,  NOTE.G5, null,    NOTE.E5, NOTE.D5,
  NOTE.C5, NOTE.D5, NOTE.E5, NOTE.G5,  NOTE.A5, NOTE.C6, NOTE.A5, NOTE.G5,
  NOTE.E5, NOTE.D5, NOTE.C5, NOTE.E5,  NOTE.D5, null,    NOTE.C5, null
];

const TOWN_BASS = [
  NOTE.C3, null, NOTE.G3, null,  NOTE.A3, null, NOTE.E3, null,
  NOTE.C3, null, NOTE.G3, null,  NOTE.D3, null, NOTE.G3, null,
  NOTE.A3, null, NOTE.E3, null,  NOTE.C3, null, NOTE.G3, null,
  NOTE.D3, null, NOTE.A3, null,  NOTE.C3, null, NOTE.G3, null
];

// Giai điệu Chiến Đấu Đi Cảnh: Nhanh, hào hứng kiểu game thùng NES/SNES
const BATTLE_MELODY = [
  NOTE.A5, NOTE.E5, NOTE.G5, NOTE.A5,  NOTE.C6, NOTE.A5, NOTE.G5, NOTE.E5,
  NOTE.D5, NOTE.E5, NOTE.G5, NOTE.E5,  NOTE.D5, NOTE.C5, NOTE.D5, NOTE.E5,
  NOTE.A5, NOTE.A5, NOTE.C6, NOTE.D6,  NOTE.C6, NOTE.A5, NOTE.G5, NOTE.A5,
  NOTE.E5, NOTE.G5, NOTE.A5, NOTE.G5,  NOTE.E5, NOTE.D5, NOTE.E5, null
];

const BATTLE_BASS = [
  NOTE.A3, NOTE.A3, NOTE.E3, NOTE.A3,  NOTE.A3, NOTE.A3, NOTE.G3, NOTE.E3,
  NOTE.D3, NOTE.D3, NOTE.A3, NOTE.D3,  NOTE.C3, NOTE.C3, NOTE.D3, NOTE.E3,
  NOTE.A3, NOTE.A3, NOTE.E3, NOTE.A3,  NOTE.G3, NOTE.G3, NOTE.D3, NOTE.G3,
  NOTE.E3, NOTE.E3, NOTE.G3, NOTE.E3,  NOTE.A3, null,    NOTE.A3, null
];

class PixelChiptuneAudio {
  constructor() {
    this.ctx = null;
    // mode: 2 = Nhạc nền + SFX, 1 = Chỉ SFX, 0 = Tắt tiếng
    this.mode = 2;
    this.bgmTheme = 'town'; // 'town' | 'battle'
    this.rageBoost = false;
    this.bgmStep = 0;
    this.bgmTimer = null;
    this.sequencerStarted = false;
    this.pickupCombo = 0;
    this.lastPickupAt = 0;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    if (!this.sequencerStarted) {
      this.startSequencer();
    }
  }

  setRageBoost(active) {
    this.rageBoost = Boolean(active);
  }

  playRageTransform() {
    // Âm thanh Bạo Phát Hóa Thần rực lửa 16-bit!
    this.noise(0.25, 0.14, 0);
    const notes = [392.0, 523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
    notes.forEach((n, i) => {
      this.osc(n, 0.12, 'square', 0.085, i * 0.045);
    });
  }

  playCardPick() {
    // Âm thanh chọn Thẻ Cơ Duyên Roguelike
    this.osc(659.25, 0.06, 'triangle', 0.075, 0);
    this.osc(987.77, 0.07, 'triangle', 0.075, 0.05);
    this.osc(1318.51, 0.14, 'square', 0.075, 0.1);
  }

  cycleMode() {
    this.init();
    this.mode = (this.mode === 2) ? 1 : (this.mode === 1 ? 0 : 2);
    if (this.mode > 0) this.playUiClick();
    return this.mode;
  }

  getModeLabel() {
    if (this.mode === 2) return '🎵 Nhạc+SFX';
    if (this.mode === 1) return '🔊 Chỉ SFX';
    return '🔇 Tắt âm';
  }

  setBgmTheme(theme) {
    if (this.bgmTheme !== theme) {
      this.bgmTheme = theme;
      this.bgmStep = 0;
    }
  }

  startSequencer() {
    this.sequencerStarted = true;
    if (this.bgmTimer) clearTimeout(this.bgmTimer);
    const tickStep = () => {
      if (this.ctx && this.ctx.state === 'running' && this.mode === 2) {
        const isBattle = this.bgmTheme === 'battle' || this.rageBoost;
        const melody = isBattle ? BATTLE_MELODY : TOWN_MELODY;
        const bass = isBattle ? BATTLE_BASS : TOWN_BASS;
        const idx = this.bgmStep % melody.length;

        const pitchMul = this.rageBoost ? 1.12 : 1.0;
        const mNote = melody[idx] ? melody[idx] * pitchMul : null;
        const bNote = bass[idx] ? bass[idx] * pitchMul : null;

        if (mNote) {
          this.osc(mNote, isBattle ? 0.1 : 0.15, isBattle ? 'square' : 'triangle', isBattle ? 0.03 : 0.035, 0);
          if (idx % 4 === 0) {
            this.osc(mNote * 1.5, 0.08, 'sine', 0.016, 0.025);
          }
        }
        if (bNote) {
          this.osc(bNote, 0.13, 'triangle', 0.04, 0);
        }

        if (isBattle) {
          if (idx % 2 === 0) this.noise(0.03, 0.02, 0);
          if (idx % 4 === 2) this.osc(115, 0.06, 'sine', 0.045, 0, 45);
        }

        this.bgmStep++;
      }
      const delayMs = this.rageBoost ? 140 : 190;
      this.bgmTimer = setTimeout(tickStep, delayMs);
    };
    this.bgmTimer = setTimeout(tickStep, 60);
  }

  osc(freq, dur = 0.08, type = 'square', vol = 0.07, delay = 0, slideTo = null) {
    if (this.mode === 0) return;
    this.init();
    if (!this.ctx) return;

    const t0 = this.ctx.currentTime + delay;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();

    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo) {
      o.frequency.exponentialRampToValueAtTime(Math.max(25, slideTo), t0 + dur);
    }

    g.gain.setValueAtTime(0.001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);

    o.connect(g);
    g.connect(this.ctx.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.015);
  }

  noise(dur = 0.12, vol = 0.08, delay = 0) {
    if (this.mode === 0) return;
    this.init();
    if (!this.ctx) return;

    const t0 = this.ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const ch = buf.getChannelData(0);
    // Nhiễu lượng tử bậc thang kiểu chip NES
    let hold = 0;
    for (let i = 0; i < len; i++) {
      if (i % 6 === 0) hold = (Math.random() * 2 - 1);
      ch[i] = hold * (1 - i / len);
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);

    src.connect(g);
    g.connect(this.ctx.destination);
    src.start(t0);
  }

  // ==================== BỘ HIỆU ỨNG ÂM THANH PIXEL VUI TAI ====================

  playUiClick() {
    // Tiếng Bíp-Boop menu 8-bit giòn tan
    this.osc(784, 0.045, 'square', 0.055, 0);
    this.osc(1046.5, 0.055, 'square', 0.05, 0.035);
  }

  playFootstep() {
    // Tiếng bước chân nhẹ lóc cóc trên gạch đá cổ
    this.noise(0.025, 0.022, 0);
    this.osc(180 + Math.random() * 40, 0.025, 'triangle', 0.025, 0, 95);
  }

  playComboSlash(step = 1) {
    if (step === 1) {
      // Đòn 1: Xoẹt kiếm nhanh gọn
      this.noise(0.05, 0.055, 0);
      this.osc(620, 0.065, 'sawtooth', 0.065, 0, 220);
    } else if (step === 2) {
      // Đòn 2: Song kiếm cao vút
      this.noise(0.055, 0.06, 0);
      this.osc(780, 0.06, 'square', 0.065, 0, 310);
      this.osc(987, 0.06, 'triangle', 0.06, 0.035, 440);
    } else {
      // Đòn 3: Tuyệt đỉnh kiếm trận 3 nốt chiptune + chém lớn!
      this.noise(0.09, 0.08, 0);
      this.osc(523.25, 0.05, 'square', 0.075, 0);
      this.osc(783.99, 0.05, 'square', 0.075, 0.035);
      this.osc(1046.5, 0.11, 'square', 0.08, 0.07, 420);
    }
  }

  playDash() {
    // Ngự kiếm lướt gió: Tiếng vút bay lên + chuông tiên
    this.osc(320, 0.11, 'triangle', 0.075, 0, 1180);
    this.osc(1318.5, 0.08, 'square', 0.045, 0.06);
  }

  playCoinPickup() {
    // Tiếng ăn Linh Thạch kiểu ăn xu retro tăng cao độ theo chuỗi nhặt liên tiếp!
    const now = performance.now();
    if (now - this.lastPickupAt < 450) {
      this.pickupCombo = Math.min(8, this.pickupCombo + 1);
    } else {
      this.pickupCombo = 0;
    }
    this.lastPickupAt = now;
    const base = 659.25 * Math.pow(1.06, this.pickupCombo);
    this.osc(base, 0.05, 'square', 0.06, 0);
    this.osc(base * 1.5, 0.09, 'square', 0.06, 0.045);
  }

  playHealPickup() {
    // Ăn ngọc hồi máu êm dịu
    this.osc(523.25, 0.06, 'triangle', 0.07, 0);
    this.osc(659.25, 0.06, 'triangle', 0.07, 0.05);
    this.osc(783.99, 0.1, 'triangle', 0.07, 0.1);
  }

  playChestOpen() {
    // Nhặt Rương Pháp Bảo Hoàng Kim: Fanfare chiến lợi phẩm cực vui!
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((n, i) => {
      this.osc(n, i === 4 ? 0.2 : 0.07, 'square', 0.075, i * 0.055);
    });
  }

  playSkillSwordRain() {
    // Vạn Kiếm Quy Tông: Mưa phi kiếm chíu-chíu-chíu liên thanh!
    for (let i = 0; i < 5; i++) {
      this.osc(1200 - i * 90, 0.055, 'square', 0.06, i * 0.045, 380);
    }
  }

  playSkillThunder() {
    // Cửu Thiên Lôi Pháp: Điện xẹt + Sấm nổ 8-bit
    this.osc(1320, 0.04, 'square', 0.075, 0, 440);
    this.osc(1560, 0.04, 'square', 0.075, 0.04, 320);
    this.noise(0.26, 0.15, 0.06);
    this.osc(150, 0.22, 'sawtooth', 0.11, 0.06, 38);
  }

  playSkillHeal() {
    // Thanh Liên Hồi Xuân: Harpsichord arpeggio lấp lánh
    [523.25, 659.25, 783.99, 880, 1046.5, 1318.5].forEach((n, i) => {
      this.osc(n, 0.1, 'triangle', 0.07, i * 0.045);
    });
  }

  playSkillFireDragon() {
    // Phần Thiên Hỏa Long: Rồng gầm + Lửa cuốn
    this.noise(0.32, 0.12, 0);
    this.osc(220, 0.16, 'sawtooth', 0.09, 0, 520);
    this.osc(520, 0.2, 'sawtooth', 0.09, 0.14, 160);
  }

  playDodge() {
    // Né đòn thành công "Ting-Ting!"
    this.osc(1174.66, 0.05, 'square', 0.06, 0);
    this.osc(1567.98, 0.08, 'square', 0.06, 0.04);
  }

  playHitMonster(isCrit = false) {
    if (isCrit) {
      this.osc(987.77, 0.045, 'square', 0.065, 0, 440);
      this.osc(1318.5, 0.075, 'square', 0.065, 0.035, 660);
    } else {
      this.osc(340, 0.045, 'square', 0.05, 0, 130);
    }
  }

  playPlayerHurt() {
    this.osc(210, 0.1, 'sawtooth', 0.08, 0, 90);
    this.noise(0.06, 0.06, 0);
  }

  playQi() {
    this.osc(587.33, 0.06, 'triangle', 0.065, 0);
    this.osc(880, 0.09, 'triangle', 0.065, 0.045);
  }

  playSword() {
    this.playComboSlash(1);
  }

  playCrit() {
    this.playHitMonster(true);
  }

  playThunder() {
    this.playSkillThunder();
  }

  playBreakthroughSuccess() {
    const fanfare = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1318.51];
    fanfare.forEach((n, i) => {
      this.osc(n, i === 6 ? 0.28 : 0.09, 'square', 0.08, i * 0.065);
    });
  }

  playBreakthroughFail() {
    this.osc(260, 0.16, 'sawtooth', 0.09, 0, 150);
    this.osc(170, 0.24, 'sawtooth', 0.09, 0.15, 80);
  }

  playRefine(great = false) {
    this.osc(659.25, 0.07, 'square', 0.07, 0);
    this.osc(880, 0.09, 'square', 0.07, 0.06);
    if (great) {
      this.osc(1174.66, 0.09, 'square', 0.075, 0.12);
      this.osc(1567.98, 0.18, 'square', 0.08, 0.18);
    }
  }
}

export const sfx = new PixelChiptuneAudio();
