// ============================================================================
// CỬU THIÊN PIXEL - ENGINE ACTION RPG ĐI CẢNH MÀN HÌNH NGANG (BẢN MỞ RỘNG 4 TÍNH NĂNG)
// ============================================================================

import {
  SPR_SWORD_V, SPR_SWORD_H,
  getPixelIconDataUrl, drawMatrix, drawPixelDpadBase
} from './sprites.js';
import {
  HIBIT, initHiBitGraphics, loadGeminiPixelSprites, drawHiBitEnvironment, drawAmbientWeatherMotes
} from './graphics.js';
import { sfx } from './audio.js';
import {
  getRealmInfo, CULTIVATION_PATHS, EQUIP_SLOTS, RARITIES, ITEM_NAMES,
  SKILLS, HERBS, PILL_RECIPES, SPIRIT_BEASTS, DUNGEONS, SECTS,
  RANDOM_ENCOUNTERS, QUEST_LIST, GIFTCODES,
  ROGUELIKE_CARDS, COMPANIONS, DUEL_RIVALS
} from './data.js';
import { WEB_VERSION } from './version.js';
import {
  initAutoUpdater, checkForUpdates, showWhatsNewDialog,
  previewUpdatePopupDemo, appInfo
} from './update.js';

const SAVE_KEY = 'zelda_cuu_thien_pixel_arpg_v2';

const GW = 480;
const GH = 222;
const SCALE = 3;

const GROUND_Y = 134;
const LANE_MIN_Y = 138;
const LANE_MAX_Y = 204;

const portraitCache = {};
function getHiBitPortraitUrl(category, key) {
  initHiBitGraphics();
  const ver = HIBIT.version || 1;
  const cacheKey = `${ver}:${category}:${key}`;
  if (portraitCache[cacheKey]) return portraitCache[cacheKey];
  let pack = null;
  if (category === 'companion') pack = HIBIT.companions[key]?.[0];
  else if (category === 'pet') pack = HIBIT.pets[key];
  else if (category === 'rival') pack = HIBIT.rivals[key]?.[0];
  else if (category === 'monster') pack = HIBIT.monsters[key]?.[0];
  else if (category === 'hero') pack = HIBIT.heroes[key]?.[0];
  else if (category === 'npc') pack = HIBIT.npcElder;
  if (!pack || !pack.right) return '';
  portraitCache[cacheKey] = pack.right.toDataURL('image/png');
  return portraitCache[cacheKey];
}

function createDefaultState() {
  return {
    name: 'Tiêu Dao Tử',
    levelIndex: 0,
    exp: 0,
    stones: 320,
    jade: 160,
    path: 'sword',
    permAtk: 0,
    permHp: 0,
    permQi: 0,
    tribBonusNext: 0,
    equipped: { weapon: null, armor: null, amulet: null, ring: null, seal: null, relic: null },
    bag: [
      { uid: 'init_w1', slot: 'weapon', name: 'Thanh Phong Kiếm', rarity: 1, level: 1, enh: 0, baseVal: 26 }
    ],
    skills: {
      sword_rain: 1,
      thunder_palm: 1,
      lotus_heal: 1,
      crimson_flame: 0,
      qi_art: 1,
      golden_body: 0
    },
    herbs: { tu_khi: 3, huyet_lien: 2, tu_duong: 1, thien_loi: 1 },
    pills: { pill_exp: 1, pill_trib: 1, pill_atk: 0, pill_qi: 0 },
    plots: [
      { herbId: 'tu_khi', readyAt: Date.now() + 4000 },
      { herbId: null, readyAt: 0 },
      { herbId: null, readyAt: 0 },
      { herbId: null, readyAt: 0 }
    ],
    pets: {},
    activePet: null,
    companions: {},       // { ice_fairy: 1, ... }
    activeCompanion: null,
    duelClearedRank: 0,   // Cao thủ Lôi Đài đã hạ cao nhất (0..6)
    equippedTitleRank: 0, // Danh hiệu phát sáng đang đeo trên đầu
    voidBestRoom: 1,
    sectId: null,
    lastSectClaim: 0,
    towerFloor: 1,
    claimedQuests: [],
    usedCodes: [],
    autoPilot: false,
    gameSpeed: 1.0,
    stats: { kills: 0, pillsMade: 0, herbsHarvested: 0, bossDmg: 0 },
    lastSaveAt: Date.now()
  };
}

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return createDefaultState();
    return { ...createDefaultState(), ...JSON.parse(raw) };
  } catch {
    return createDefaultState();
  }
}

function saveState() {
  state.lastSaveAt = Date.now();
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch { /* ignore */ }
}

function fmtNum(n) {
  const v = Math.floor(n);
  if (v >= 1_000_000) return (v / 1_000_000).toFixed(2) + 'M';
  if (v >= 10_000) return (v / 1_000).toFixed(1) + 'K';
  return v.toLocaleString('vi-VN');
}

// Trạng thái chuyến đi Hư Không Bí Cảnh (Roguelike 10 Phòng)
let voidRun = null; // { room: 1, cards: { split_sword: 1, ... }, choosingCard: false }

function getVoidCardStacks(cardId) {
  if (!voidRun || currentZone.type !== 'void') return 0;
  return voidRun.cards[cardId] || 0;
}

function calcHeroStats() {
  const realm = getRealmInfo(state.levelIndex);
  const pathInfo = CULTIVATION_PATHS[state.path] || CULTIVATION_PATHS.sword;

  let equipAtk = 0, equipHp = 0, equipDef = 0;
  for (const slot of EQUIP_SLOTS) {
    const item = state.equipped[slot.id];
    if (!item) continue;
    const val = Math.floor(item.baseVal * (1 + (item.enh || 0) * 0.18));
    if (slot.statType === 'atk') equipAtk += val;
    else if (slot.statType === 'hp') equipHp += val * 7;
    else if (slot.statType === 'def') equipDef += Math.floor(val * 0.7);
    else {
      equipAtk += val;
      equipHp += val * 6;
      equipDef += Math.floor(val * 0.6);
    }
  }

  const passiveBodyLv = state.skills.golden_body || 0;
  const passiveQiLv = state.skills.qi_art || 0;
  const sect = SECTS.find((s) => s.id === state.sectId);
  const petInfo = state.activePet ? SPIRIT_BEASTS.find((p) => p.id === state.activePet) : null;
  const petStars = (state.activePet && state.pets[state.activePet]) ? state.pets[state.activePet] : 0;
  const petStarMul = 1 + Math.max(0, petStars - 1) * 0.25;

  // Buff từ Đạo Lữ đồng hành & Danh hiệu Lôi Đài
  const compInfo = state.activeCompanion ? COMPANIONS.find((c) => c.id === state.activeCompanion) : null;
  const compLv = (state.activeCompanion && state.companions[state.activeCompanion]) ? state.companions[state.activeCompanion] : 0;
  const compScale = 1 + Math.max(0, compLv - 1) * 0.22;

  const titleObj = state.equippedTitleRank > 0 ? DUEL_RIVALS.find((r) => r.rank === state.equippedTitleRank) : null;

  // Buff từ Thẻ Cơ Duyên Roguelike (khi đang trong Hư Không) và Biến Hình Hóa Thần!
  const rogueAtkBonus = getVoidCardStacks('giant_power') * 0.55;
  const rogueHpBonus = getVoidCardStacks('jade_shield') * 0.65;
  const rogueCritBonus = getVoidCardStacks('zelda_fortune') * 30;
  const rageBonusAtk = player.rageTimer > 0 ? 0.65 : 0;

  const atkMul = 1 + pathInfo.atkBonus + passiveBodyLv * 0.15 + (sect ? sect.atkPct : 0)
    + (compInfo ? compInfo.atkBonus * compScale : 0)
    + (titleObj ? titleObj.bonusAtkPct : 0)
    + rogueAtkBonus + rageBonusAtk;

  const hpMul = 1 + pathInfo.hpBonus + passiveBodyLv * 0.15
    + (petInfo && petInfo.hpBonusPct ? petInfo.hpBonusPct * petStarMul : 0)
    + (compInfo ? compInfo.hpBonus * compScale : 0)
    + rogueHpBonus;

  const qiMul = 1 + pathInfo.qiBonus + passiveQiLv * 0.18 + (sect ? sect.qiPct : 0)
    + (petInfo && petInfo.qiBonusPct ? petInfo.qiBonusPct * petStarMul : 0);

  const atk = Math.floor((realm.baseAtk + equipAtk + state.permAtk) * atkMul);
  const maxHp = Math.floor((realm.baseHp + equipHp + state.permHp) * hpMul);
  const def = Math.floor(realm.baseDef + equipDef);
  const qiPerSec = Math.max(1, Math.floor((realm.qiPerSec + state.permQi) * qiMul));
  const critRate = Math.min(95, 12 + pathInfo.critBonus + (petInfo && petInfo.critBonus ? petInfo.critBonus : 0) + rogueCritBonus + (player.rageTimer > 0 ? 20 : 0));
  const swordCount = realm.major.swords + (state.path === 'sword' ? 1 : 0) + (player.rageTimer > 0 ? 2 : 0);
  const combatPower = Math.floor(atk * 4.2 + maxHp * 0.45 + def * 3.5 + swordCount * 120);
  const tribRate = Math.min(100, realm.baseSuccessRate + pathInfo.tribBonus + state.tribBonusNext);

  return {
    realm, pathInfo, atk, maxHp, def, qiPerSec, critRate, swordCount,
    combatPower, tribRate, petInfo, petStars, compInfo, compLv, titleObj
  };
}

// ============================================================================
// THẾ GIỚI BẢN ĐỒ ĐI CẢNH & CÁC ĐỐI TƯỢNG ĐỘNG
// ============================================================================
let tick = 0;
let camX = 0;
let shakeTimer = 0;
let shakeMag = 0;

function triggerShake(frames = 8, mag = 2.5) {
  shakeTimer = Math.max(shakeTimer, frames);
  shakeMag = Math.max(shakeMag, mag);
}

let currentZone = {
  type: 'hub', // 'hub' | 'dungeon' | 'tower' | 'boss' | 'void' | 'duel'
  id: 0,
  name: '🏯 Động Phủ Thanh Vân',
  width: 1200,
  killsDone: 0,
  killsGoal: 0,
  bossSpawned: false
};

const HUB_NPC_STATIONS = [
  { id: 'trib', x: 168, y: 142, sprite: 'trib_altar', glow: 'rgba(56, 189, 248, 0.24)', label: '⚡ Độ Kiếp Đài', actionText: 'Độ Thiên Kiếp' },
  { id: 'abode', x: 385, y: 142, sprite: 'furnace_big', glow: 'rgba(251, 146, 60, 0.28)', label: '🔥 Đan Lô & Rèn Khí', actionText: 'Mở Đan Lô' },
  { id: 'sect', x: 608, y: 142, sprite: 'elder_npc', glow: 'rgba(247, 226, 164, 0.22)', label: '⛩ Trưởng Lão Tông Môn', actionText: 'Nhiệm Vụ & Code' },
  { id: 'duel', x: 832, y: 142, sprite: 'duel_arena_statue', glow: 'rgba(251, 113, 133, 0.25)', label: '⚔ Lôi Đài Đấu Pháp 1v1', actionText: 'Mở Lôi Đài 1v1' },
  { id: 'portal', x: 1048, y: 142, sprite: 'portal_gate', glow: 'rgba(192, 132, 252, 0.30)', label: '🌀 Cổng Bí Cảnh & Hư Không', actionText: 'Chọn Bản Đồ Săn' }
];

const player = {
  x: 225,
  y: 168,
  vx: 0,
  vy: 0,
  facing: 1,
  hp: 250,
  maxHp: 250,
  speed: 1.95,
  rage: 70,         // Bắt đầu sẵn 70% Kiếm Ý để người chơi chém vài cái là trải nghiệm Hóa Thần ngay!
  rageTimer: 0,     // > 0 khi đang Biến Hình Hóa Thần (600 frames = 10s)
  atkCooldown: 0,
  comboStep: 0,
  comboResetTimer: 0,
  slashFxTimer: 0,
  dashTimer: 0,
  dashCooldown: 0,
  invulnTimer: 0,
  hurtTimer: 0,
  petAtkTimer: 0,
  afterimages: [],
  skillCds: { sword_rain: 0, thunder_palm: 0, lotus_heal: 0, crimson_flame: 0 }
};

// Thực thể Đạo Lữ AI chạy theo trên bản đồ
const companionActor = {
  x: 185,
  y: 172,
  facing: 1,
  atkTimer: 0,
  slashFxTimer: 0,
  healTimer: 240,
  coopSkillTimer: 420
};

const monsters = [];
const projectiles = [];
const telegraphs = [];
const firePillars = []; // Cột chân hỏa trên đất từ Thẻ Hỏa Lưu Thần Bộ!
const vfxEffects = [];  // Hiệu ứng kỹ năng Hi-Bit HD-2D (Mưa kiếm cắm đất, Thiên lôi, Hoa sen, Kiếm quang)
const groundLoots = [];
const particles = [];
const popups = [];

let activeTribulation = null;
let nearStation = null;

// ============================================================================
// ĐIỀU KHIỂN: D-PAD PIXEL + BÀN PHÍM + NÚT NỘ [R] + KỸ NĂNG
// ============================================================================
const keys = {};
let joyVec = { x: 0, y: 0, active: false };
let holdingAttack = false;

window.addEventListener('keydown', (e) => {
  if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
  const k = e.key.toLowerCase();
  keys[k] = true;
  if (k === 'j' || k === ' ') { holdingAttack = true; triggerBasicAttack(); }
  if (k === 'k' || k === 'shift' || k === 'l') triggerDash();
  if (k === 'r') triggerRageTransform();
  if (k === '1' || k === 'u') castSkill('sword_rain');
  if (k === '2' || k === 'i') castSkill('thunder_palm');
  if (k === '3' || k === 'o') castSkill('lotus_heal');
  if (k === '4' || k === 'p') castSkill('crimson_flame');
  if (k === 'e') triggerInteract();
});

window.addEventListener('keyup', (e) => {
  const k = e.key.toLowerCase();
  keys[k] = false;
  if (k === 'j' || k === ' ') holdingAttack = false;
});

function setupVirtualJoystick() {
  const zone = document.getElementById('joystick-zone');
  const knob = document.getElementById('joystick-knob');
  const dpadCanvas = document.getElementById('dpad-canvas');
  if (dpadCanvas) drawPixelDpadBase(dpadCanvas, 0, 0);
  const maxR = 27;
  let pointerId = null;
  let center = { x: 0, y: 0 };

  const updateKnob = (clientX, clientY) => {
    const dx = clientX - center.x;
    const dy = clientY - center.y;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, maxR);
    const angle = Math.atan2(dy, dx);
    const kx = Math.round((Math.cos(angle) * clamped) / 3) * 3;
    const ky = Math.round((Math.sin(angle) * clamped) / 3) * 3;
    knob.style.transform = `translate(${kx}px, ${ky}px)`;
    joyVec.x = dist > 5 ? (Math.cos(angle) * clamped) / maxR : 0;
    joyVec.y = dist > 5 ? (Math.sin(angle) * clamped) / maxR : 0;
    joyVec.active = dist > 5;
    if (dpadCanvas) drawPixelDpadBase(dpadCanvas, joyVec.x, joyVec.y);
  };

  zone.addEventListener('pointerdown', (e) => {
    sfx.init();
    pointerId = e.pointerId;
    zone.setPointerCapture(pointerId);
    const rect = zone.getBoundingClientRect();
    center = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    updateKnob(e.clientX, e.clientY);
  });

  zone.addEventListener('pointermove', (e) => {
    if (e.pointerId !== pointerId) return;
    updateKnob(e.clientX, e.clientY);
  });

  const resetJoy = (e) => {
    if (pointerId !== null && e.pointerId !== pointerId) return;
    pointerId = null;
    knob.style.transform = 'translate(0px, 0px)';
    joyVec.x = 0;
    joyVec.y = 0;
    joyVec.active = false;
    if (dpadCanvas) drawPixelDpadBase(dpadCanvas, 0, 0);
  };

  zone.addEventListener('pointerup', resetJoy);
  zone.addEventListener('pointercancel', resetJoy);
}

// ============================================================================
// CHUYỂN BẢN ĐỒ: ĐỘNG PHỦ / BÍ CẢNH / THÁP / BOSS / HƯ KHÔNG ROGUELIKE / LÔI ĐÀI 1V1
// ============================================================================
function resetArenaEntities() {
  monsters.length = 0;
  projectiles.length = 0;
  telegraphs.length = 0;
  firePillars.length = 0;
  vfxEffects.length = 0;
  groundLoots.length = 0;
  activeTribulation = null;
  if (player.rageTimer > 0) {
    player.rageTimer = 0;
    sfx.setRageBoost(false);
  }
}

function enterHub(healFull = true) {
  resetArenaEntities();
  voidRun = null;
  const st = calcHeroStats();
  currentZone = {
    type: 'hub',
    id: 0,
    name: '🏯 Động Phủ Thanh Vân',
    width: 1200,
    killsDone: 0,
    killsGoal: 0,
    bossSpawned: false
  };
  player.x = 225;
  player.y = 168;
  companionActor.x = 185;
  companionActor.y = 172;
  player.maxHp = st.maxHp;
  if (healFull) player.hp = st.maxHp;
  sfx.setBgmTheme('town');
  updateZoneHeaderUI();
  renderRogueCardsStrip();
}

function enterHuntingZone(modeType, index = 0) {
  resetArenaEntities();
  if (modeType !== 'void') voidRun = null;

  const st = calcHeroStats();
  player.x = 95;
  player.y = 168;
  player.facing = 1;
  companionActor.x = 60;
  companionActor.y = 172;
  player.maxHp = st.maxHp;
  player.hp = st.maxHp;

  if (modeType === 'dungeon') {
    const d = DUNGEONS[index] || DUNGEONS[0];
    currentZone = {
      type: 'dungeon',
      id: index,
      name: `⚔ ${d.name}`,
      width: 1450,
      killsDone: 0,
      killsGoal: 6,
      bossSpawned: false,
      cfg: d
    };
    for (let i = 0; i < 5; i++) {
      spawnMonsterOnMap(d.sprite, d.monsterName, d.hp, d.atk, d.stone, d.exp, d.dropTier, 300 + i * 210, false);
    }
    toast(`Tiến vào ${d.name}! Tích đầy Nộ [R] để Biến Hình Hóa Thần!`);
  } else if (modeType === 'tower') {
    const floor = state.towerFloor;
    const sprites = ['wolf', 'bat', 'snake', 'golem', 'qilin_demon', 'dragon'];
    const sp = sprites[(floor - 1) % sprites.length];
    const hp = Math.floor(170 * Math.pow(1.24, floor - 1));
    const atk = Math.floor(16 * Math.pow(1.19, floor - 1));
    currentZone = {
      type: 'tower',
      id: floor,
      name: `🏯 Tháp Trấn Yêu • Tầng ${floor}`,
      width: 840,
      killsDone: 0,
      killsGoal: 4,
      bossSpawned: false,
      floorCfg: { sp, hp, atk, floor }
    };
    for (let i = 0; i < 3; i++) {
      spawnMonsterOnMap(sp, `Yêu Vệ Tầng ${floor}`, hp, atk, Math.floor(35 * Math.pow(1.2, floor - 1)), Math.floor(40 * Math.pow(1.18, floor - 1)), Math.min(3, Math.floor(floor / 5)), 310 + i * 165, false);
    }
    toast(`Tháp Trấn Yêu Tầng ${floor}: Quét sạch yêu vệ và hạ Tháp Chủ!`);
  } else if (modeType === 'boss') {
    const scaleLv = Math.max(1, Math.floor(state.levelIndex / 2) + 1);
    const hp = Math.floor(2600 * Math.pow(1.38, scaleLv));
    const atk = Math.floor(55 * Math.pow(1.28, scaleLv));
    currentZone = {
      type: 'boss',
      id: 99,
      name: '🐉 Thâm Uyên Hắc Long Ma Tôn',
      width: 860,
      killsDone: 0,
      killsGoal: 1,
      bossSpawned: true
    };
    spawnMonsterOnMap('dragon', 'Hắc Long Ma Tôn [Z]', hp, atk, 500 * scaleLv, 600 * scaleLv, 3, 590, true);
    toast('⚠️ HẮC LONG MA TÔN XUẤT THẾ! Lướt né vòng lửa đỏ trên đất!');
  } else if (modeType === 'void') {
    // Khởi đầu chuyến thám hiểm Hư Không Bí Cảnh 10 Phòng (Roguelike!)
    voidRun = { room: 1, cards: {}, choosingCard: false };
    setupVoidRoom(1);
    closeModal();
    sfx.setBgmTheme('battle');
    updateZoneHeaderUI();
    renderRogueCardsStrip();
    // Cho chọn ngay 1 Thẻ Cơ Duyên mở màn Phòng 1!
    setTimeout(() => openRogueCardModal(), 150);
    return;
  } else if (modeType === 'duel') {
    // Đấu Trường Lôi Đài Đấu Pháp 1v1 với Cao Thủ AI!
    const rival = DUEL_RIVALS.find((r) => r.rank === index) || DUEL_RIVALS[0];
    currentZone = {
      type: 'duel',
      id: rival.rank,
      name: `⚔ Lôi Đài 1v1 • ${rival.name}`,
      width: 780,
      killsDone: 0,
      killsGoal: 1,
      bossSpawned: true,
      rivalCfg: rival
    };
    spawnRivalOnArena(rival);
    toast(`⚔ TỶ THÍ ĐẤU PHÁP: ${rival.name} (${rival.realmText})! Chiến thắng để đoạt Danh Hiệu [${rival.title}]!`);
  }

  closeModal();
  sfx.setBgmTheme('battle');
  updateZoneHeaderUI();
  renderRogueCardsStrip();
}

function setupVoidRoom(roomNum) {
  monsters.length = 0;
  projectiles.length = 0;
  telegraphs.length = 0;
  firePillars.length = 0;
  vfxEffects.length = 0;

  player.x = 95;
  player.y = 168;
  companionActor.x = 60;
  companionActor.y = 172;

  const baseScale = Math.max(1, state.levelIndex + 1);
  const roomMul = Math.pow(1.26, roomNum - 1);
  const hp = Math.floor((140 + baseScale * 55) * roomMul);
  const atk = Math.floor((14 + baseScale * 5) * roomMul);
  const stone = Math.floor((35 + baseScale * 14) * roomMul);
  const exp = Math.floor((45 + baseScale * 16) * roomMul);

  const sprites = ['wolf', 'bat', 'snake', 'golem', 'qilin_demon', 'dragon'];
  const isBossRoom = (roomNum === 5 || roomNum === 10);

  currentZone = {
    type: 'void',
    id: roomNum,
    name: `🌌 Hư Không • Phòng ${roomNum}/10`,
    width: 1020,
    killsDone: 0,
    killsGoal: isBossRoom ? 1 : 4,
    bossSpawned: isBossRoom
  };

  if (isBossRoom) {
    const sp = roomNum === 10 ? 'dragon' : 'qilin_demon';
    const bName = roomNum === 10 ? '★ Hư Không Ma Vương [Z]' : '★ Hư Không Hộ Pháp';
    spawnMonsterOnMap(sp, bName, Math.floor(hp * 3.2), Math.floor(atk * 1.4), stone * 4, exp * 4, 3, 680, true);
  } else {
    const sp = sprites[(roomNum - 1) % 5];
    for (let i = 0; i < 4; i++) {
      spawnMonsterOnMap(sp, `Hư Không Yêu Tộc`, hp, atk, stone, exp, Math.min(3, Math.floor(roomNum / 3)), 300 + i * 165, false);
    }
  }
}

function spawnMonsterOnMap(spriteKey, name, hp, atk, stone, exp, dropTier, xPos, isBoss = false) {
  monsters.push({
    uid: 'm_' + Math.random().toString(36).slice(2, 8),
    spriteKey,
    isRival: false,
    name,
    maxHp: hp,
    hp,
    atk,
    stone,
    exp,
    dropTier,
    isBoss,
    x: xPos,
    y: LANE_MIN_Y + 8 + Math.random() * (LANE_MAX_Y - LANE_MIN_Y - 14),
    vx: 0,
    vy: 0,
    facing: -1,
    atkCooldown: 45 + Math.floor(Math.random() * 35),
    specialTimer: isBoss ? 105 : 185,
    stunTimer: 0,
    slowTimer: 0,
    hurtTimer: 0,
    scale: isBoss ? (spriteKey === 'dragon' ? 1.08 : 1.28) : (spriteKey === 'dragon' ? 0.82 : 1.0)
  });
}

function spawnRivalOnArena(rival) {
  monsters.push({
    uid: 'rival_' + rival.rank,
    spriteKey: rival.sprite,
    isRival: true,
    rivalRank: rival.rank,
    name: rival.name,
    titleBadge: rival.title,
    titleColor: rival.titleColor,
    maxHp: rival.hp,
    hp: rival.hp,
    atk: rival.atk,
    stone: rival.rewardStone,
    exp: rival.rewardStone * 2,
    dropTier: Math.min(3, Math.floor(rival.rank / 2)),
    isBoss: true,
    x: 575,
    y: 168,
    vx: 0,
    vy: 0,
    facing: -1,
    atkCooldown: 45,
    specialTimer: 95,
    dashCooldown: 85,
    dashTimer: 0,
    afterimages: [],
    stunTimer: 0,
    slowTimer: 0,
    hurtTimer: 0,
    scale: 1.06
  });
}

// ============================================================================
// KỸ NĂNG CHIẾN ĐẤU: TRẢM COMBO, NỘ HÓA THẦN [R], LƯỚT HỎA LƯU & 4 TUYỆT KỸ
// ============================================================================
function addPopup(text, x, y, color = '#f7e2a4', big = false) {
  popups.push({ text, x, y, vy: -0.32, life: 56, color, big });
}

function spawnParticles(x, y, count = 8, color = '#f7e2a4') {
  for (let i = 0; i < count; i++) {
    particles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 1.85,
      vy: (Math.random() - 0.7) * 1.65,
      life: 22 + Math.floor(Math.random() * 18),
      color
    });
  }
}

function addRage(amount) {
  if (player.rageTimer > 0) return;
  const mul = 1 + getVoidCardStacks('rage_surge') * 1.0;
  player.rage = Math.min(100, player.rage + amount * mul);
}

function spawnSlashArcVfx(x, y, facing, step, inRage, extra = {}) {
  const stg = getRealmInfo(state.levelIndex).major.spriteStage;
  vfxEffects.push({
    kind: 'slash_wave',
    x: x + facing * (extra.offsetX ?? (inRage ? 16 : 13)),
    y: y - (extra.offsetY ?? 25),
    groundY: y,
    facing,
    step: step || 1,
    inRage: Boolean(inRage),
    stage: extra.stage || stg,
    scaleMul: extra.scaleMul || 1.0,
    customMain: extra.mainCol || null,
    customWake: extra.wakeCol || null,
    age: 0,
    maxAge: inRage ? 16 : (step === 3 ? 16 : 13)
  });
}

function spawnHitSlashSpark(x, y, facing = 1, isHeavy = false, color = '#fde047') {
  vfxEffects.push({
    kind: 'hit_slash_spark',
    x,
    y,
    facing,
    isHeavy,
    color,
    age: 0,
    maxAge: isHeavy ? 11 : 8
  });
}

function spawnFallingSwordRain(centerX, centerY, count = 12, color = '#f7e2a4') {
  for (let i = 0; i < count; i++) {
    const tx = centerX + (i - count / 2) * 11 + (Math.random() * 12 - 6);
    const ty = Math.max(LANE_MIN_Y + 2, Math.min(LANE_MAX_Y + 2, centerY + (Math.random() * 44 - 22)));
    vfxEffects.push({
      kind: 'falling_sword',
      tx,
      ty,
      delay: i * 3,
      age: 0,
      fallFrames: 16,
      stickFrames: 34,
      color
    });
  }
}

function spawnLightningBoltVfx(tx, ty, color = '#c084fc') {
  const pts = [{ x: tx + (Math.random() * 26 - 13), y: 0 }];
  const segs = 7;
  for (let s = 1; s < segs; s++) {
    pts.push({
      x: tx + (Math.random() * 24 - 12),
      y: Math.floor((ty / segs) * s)
    });
  }
  pts.push({ x: tx, y: ty });
  vfxEffects.push({
    kind: 'lightning_bolt',
    tx,
    ty,
    pts,
    color,
    age: 0,
    maxAge: 25
  });
}

function spawnLotusBloomVfx(x, y) {
  vfxEffects.push({
    kind: 'lotus_bloom',
    x,
    y,
    age: 0,
    maxAge: 36
  });
}

function flashHudButton(btnId) {
  const el = document.getElementById(btnId);
  if (!el) return;
  el.classList.add('btn-cast-flash');
  clearTimeout(el._flashT);
  el._flashT = setTimeout(() => el.classList.remove('btn-cast-flash'), 160);
}

// KÍCH HOẠT NỘ BIẾN HÌNH HÓA THẦN [PHÍM R]
function triggerRageTransform() {
  sfx.init();
  flashHudButton('btn-rage');
  if (player.rageTimer > 0) return;
  if (player.rage < 100) {
    toast(`Kiếm Ý chưa đầy (${Math.floor(player.rage)}/100%)! Hãy chém quái để tích Nộ.`);
    return;
  }
  player.rage = 0;
  const extraSec = getVoidCardStacks('rage_surge') * 4;
  player.rageTimer = (10 + extraSec) * 60; // 10 giây (+4s mỗi thẻ Cuồng Ý)
  player.invulnTimer = 36;
  sfx.playRageTransform();
  sfx.setRageBoost(true);
  triggerShake(18, 5.5);
  spawnLightningBoltVfx(player.x, player.y, '#fde047');
  spawnParticles(player.x, player.y - 22, 40, '#fde047');
  addPopup('🔥 BẠO PHÁT HÓA THẦN CHÂN TIÊN!', player.x, player.y - 52, '#fde047', true);

  // Sóng xung kích Hóa Thần hất văng quái xung quanh!
  const st = calcHeroStats();
  for (const m of monsters) {
    if (Math.hypot(m.x - player.x, m.y - player.y) <= 135) {
      m.stunTimer = 60;
      applyDamageToMonster(m, st.atk * 2.2, 100, (m.x >= player.x ? 1 : -1) * 30);
    }
  }
}

function triggerBasicAttack() {
  if (player.atkCooldown > 0) return;
  sfx.init();
  flashHudButton('btn-atk');
  const st = calcHeroStats();
  const inRage = player.rageTimer > 0;

  player.comboStep = (player.comboStep % 3) + 1;
  player.comboResetTimer = 95;
  const baseCd = player.comboStep === 3 ? 32 : 23;
  player.atkCooldown = inRage ? Math.floor(baseCd * 0.68) : baseCd;
  player.slashFxTimer = 16;

  player.x = Math.max(24, Math.min(currentZone.width - 24, player.x + player.facing * 5));

  const comboMul = player.comboStep === 1 ? 1.0 : (player.comboStep === 2 ? 1.25 : 1.75);
  const reachX = inRage ? 108 : (player.comboStep === 3 ? 92 : 78);
  const reachY = inRage ? 48 : (player.comboStep === 3 ? 40 : 32);

  sfx.playComboSlash(player.comboStep);
  spawnSlashArcVfx(player.x, player.y, player.facing, player.comboStep, inRage);
  // Tia lửa kiếm khí văng theo đường chém
  const sparkCol = inRage ? '#fde047' : (player.comboStep === 3 ? '#fb7185' : (st.realm.major.spriteStage === 2 ? '#34d399' : '#7dd3fc'));
  spawnParticles(player.x + player.facing * 32, player.y - 24, player.comboStep === 3 ? 10 : 5, sparkCol);
  if (player.comboStep === 3 || inRage) triggerShake(5, inRage ? 2.6 : 1.8);

  for (const m of monsters) {
    const dx = (m.x - player.x) * player.facing;
    const dy = Math.abs(m.y - player.y);
    const hitX = (player.comboStep === 3 || inRage) ? Math.abs(m.x - player.x) <= reachX : (dx >= -16 && dx <= reachX);
    if (hitX && dy <= reachY) {
      applyDamageToMonster(m, st.atk * comboMul, st.critRate, player.facing * (player.comboStep === 3 ? 16 : 8));
      spawnHitSlashSpark(m.x, m.y - 22, player.facing, player.comboStep === 3 || inRage, sparkCol);
      addRage(9);
    }
  }

  // Bắn Phi Kiếm Khí (Hóa Thần bắn 5 tia quạt • Thẻ Phân Ảnh bắn thêm +2 tia!)
  const splitStacks = getVoidCardStacks('split_sword');
  let fan = [];
  if (inRage) {
    fan = [-1.35, -0.68, 0, 0.68, 1.35];
  } else if (player.comboStep === 3) {
    fan = [-0.8, 0, 0.8];
  } else if (player.comboStep === 2 || state.path === 'sword') {
    fan = [0];
  }
  for (let s = 0; s < splitStacks; s++) {
    fan.push((s + 1) * 0.45, -(s + 1) * 0.45);
  }

  fan.forEach((vyOff) => {
    projectiles.push({
      fromHero: true,
      x: player.x + player.facing * 18,
      y: player.y - 18,
      vx: player.facing * (inRage ? 5.5 : 4.6),
      vy: vyOff * 0.75,
      dmg: st.atk * (inRage ? 1.15 : 0.85),
      critRate: st.critRate,
      life: 78,
      pierce: (inRage || player.comboStep === 3) ? 3 : 1,
      color: inRage ? '#fde047' : '#f7e2a4'
    });
  });
}

function triggerDash() {
  if (player.dashCooldown > 0) return;
  sfx.init();
  flashHudButton('btn-dash');
  const windStacks = getVoidCardStacks('wind_step');
  player.dashTimer = 13;
  player.dashCooldown = Math.max(28, Math.floor(66 * Math.pow(0.68, windStacks)));
  player.invulnTimer = 28;
  sfx.playDash();
  spawnParticles(player.x, player.y - 14, 12, '#f7e2a4');
  addPopup('NGỰ KIẾM LƯỚT!', player.x, player.y - 44, '#f7e2a4', false);

  // Hiệu ứng Thẻ Hỏa Lưu Thần Bộ: Để lại 3 cột chân hỏa đốt quái!
  const fireDashStacks = getVoidCardStacks('fire_dash');
  if (fireDashStacks > 0) {
    const st = calcHeroStats();
    for (let i = 0; i < 3; i++) {
      firePillars.push({
        x: player.x + player.facing * (i * 26),
        y: player.y,
        life: 150,
        dmg: Math.floor(st.atk * 0.55 * fireDashStacks)
      });
    }
  }
}

const SKILL_BTN_MAP = {
  sword_rain: 'btn-sk-1',
  thunder_palm: 'btn-sk-2',
  lotus_heal: 'btn-sk-3',
  crimson_flame: 'btn-sk-4'
};

function castSkill(skillId) {
  sfx.init();
  flashHudButton(SKILL_BTN_MAP[skillId]);

  const sk = SKILLS.find((s) => s.id === skillId);
  if (!sk) return;

  const lv = state.skills[skillId] || 0;
  if (lv <= 0) {
    if (currentZone.type === 'hub') {
      toast(`🔒 Chưa học [${sk.name}] — Bấm "Học Ngay" trong Tàng Kinh Các để mở khóa!`);
      openSkillsModal();
    } else {
      toast(`🔒 Chưa lĩnh ngộ [${sk.name}]! Bấm mục Kỹ Năng ở thanh dưới để học (${sk.costStone} Đá).`);
    }
    return;
  }
  if ((player.skillCds[skillId] || 0) > 0) return;

  // Tự động xoay mặt về phía quái gần nhất trong tầm nếu trước mặt đang không có mục tiêu
  if (skillId !== 'lotus_heal' && monsters.length > 0) {
    const hasFrontTarget = monsters.some(
      (m) => (m.x - player.x) * player.facing >= -15 && Math.hypot(m.x - player.x, m.y - player.y) <= 185
    );
    if (!hasFrontTarget) {
      let nearest = null;
      for (const m of monsters) {
        const d = Math.hypot(m.x - player.x, m.y - player.y);
        if (d <= 220 && (!nearest || d < nearest.d)) nearest = { m, d };
      }
      if (nearest) player.facing = nearest.m.x >= player.x ? 1 : -1;
    }
  }

  const st = calcHeroStats();
  const magicMul = (state.path === 'magic' ? 1.45 : 1.0) * (1 + (lv - 1) * 0.22);
  player.skillCds[skillId] = sk.cooldown * 60;
  addRage(14);

  if (skillId === 'sword_rain') {
    sfx.playSkillSwordRain();
    const centerX = Math.max(45, Math.min(currentZone.width - 45, player.x + player.facing * 95));
    addPopup('🗡 VẠN KIẾM QUY TÔNG!', player.x, player.y - 50, '#f7e2a4', true);
    spawnFallingSwordRain(centerX, player.y, 12, '#fde047');
    triggerShake(10, 3.0);
    for (let i = 0; i < 12; i++) {
      spawnParticles(centerX + (Math.random() * 120 - 60), player.y + (Math.random() * 44 - 22) - 14, 5, '#fde047');
    }
    for (const m of monsters) {
      if (Math.abs(m.x - centerX) <= 102 && Math.abs(m.y - player.y) <= 46) {
        applyDamageToMonster(m, st.atk * sk.dmgMul * magicMul, st.critRate + 15, player.facing * 12);
      }
    }
  } else if (skillId === 'thunder_palm') {
    sfx.playSkillThunder();
    addPopup('⚡ CỬU THIÊN LÔI PHÁP!', player.x, player.y - 50, '#c084fc', true);
    triggerShake(13, 4.2);
    let struckCount = 0;
    for (const m of monsters) {
      if (Math.hypot(m.x - player.x, (m.y - player.y) * 1.5) <= 140) {
        m.stunTimer = 90;
        struckCount++;
        spawnLightningBoltVfx(m.x, m.y, '#c084fc');
        spawnParticles(m.x, m.y - 20, 14, '#e9d5ff');
        applyDamageToMonster(m, st.atk * sk.dmgMul * magicMul, st.critRate + 20, 0);
      }
    }
    if (struckCount === 0) {
      for (let b = -1; b <= 1; b++) {
        spawnLightningBoltVfx(player.x + player.facing * 65 + b * 36, player.y + b * 8, '#c084fc');
      }
    }
  } else if (skillId === 'lotus_heal') {
    sfx.playSkillHeal();
    const heal = Math.floor(player.maxHp * (sk.healPct + (lv - 1) * 0.04));
    player.hp = Math.min(player.maxHp, player.hp + heal);
    spawnLotusBloomVfx(player.x, player.y);
    spawnParticles(player.x, player.y - 14, 22, '#34d399');
    addPopup(`+${fmtNum(heal)} SINH LỰC!`, player.x, player.y - 48, '#6ee7b7', true);
    for (const m of monsters) {
      if (Math.hypot(m.x - player.x, m.y - player.y) <= 92) {
        applyDamageToMonster(m, st.atk * sk.dmgMul * magicMul, st.critRate, (m.x >= player.x ? 1 : -1) * 32);
      }
    }
  } else if (skillId === 'crimson_flame') {
    sfx.playSkillFireDragon();
    triggerShake(9, 3.0);
    addPopup('🔥 PHẦN THIÊN HỎA LONG!', player.x, player.y - 50, '#fb7185', true);
    projectiles.push({
      fromHero: true,
      isDragonWave: true,
      x: player.x + player.facing * 24,
      y: player.y - 14,
      vx: player.facing * 3.8,
      vy: 0,
      dmg: st.atk * sk.dmgMul * magicMul,
      critRate: 100,
      life: 135,
      pierce: 99,
      hitSet: new Set(),
      color: '#fb7185'
    });
  }
}

function applyDamageToMonster(m, rawDmg, critRate, knockbackX = 0, allowProc = true) {
  if (m.hp <= 0) return;
  const isCrit = Math.random() * 100 < critRate;
  const dmg = Math.max(1, Math.floor(rawDmg * (isCrit ? 1.8 : 1.0) * (0.92 + Math.random() * 0.16)));
  m.hp = Math.max(0, m.hp - dmg);
  m.hurtTimer = 7;
  sfx.playHitMonster(isCrit);
  if (isCrit && allowProc) triggerShake(4, 1.8);
  addRage(3.5);

  if (!m.isBoss) {
    m.x = Math.max(30, Math.min(currentZone.width - 30, m.x + knockbackX));
  }
  if (currentZone.type === 'boss') state.stats.bossDmg += dmg;

  // Thẻ Huyết Kiếm Hấp Tinh: Hút máu trực tiếp!
  const vampStacks = getVoidCardStacks('vamp_blade');
  if (vampStacks > 0 && player.hp < player.maxHp) {
    const vampHeal = Math.max(1, Math.floor(dmg * 0.08 * vampStacks));
    player.hp = Math.min(player.maxHp, player.hp + vampHeal);
  }

  // Thẻ Thiên Lôi Cảm Ứng: Bạo kích giáng sét nổ lan!
  const chainStacks = getVoidCardStacks('chain_lightning');
  if (allowProc && isCrit && chainStacks > 0 && Math.random() < 0.45) {
    m.stunTimer = Math.max(m.stunTimer, 45);
    spawnLightningBoltVfx(m.x, m.y, '#e9d5ff');
    spawnParticles(m.x, m.y - 24, 12, '#e9d5ff');
    addPopup('⚡ LÔI KÍCH!', m.x, m.y - 52, '#c084fc', false);
    for (const other of monsters) {
      if (other !== m && Math.hypot(other.x - m.x, other.y - m.y) <= 95) {
        applyDamageToMonster(other, rawDmg * 0.65 * chainStacks, 0, 0, false);
      }
    }
  }

  spawnParticles(m.x, m.y - 18, isCrit ? 10 : 5, isCrit ? '#fde047' : '#f2efe6');
  addPopup(
    (isCrit ? 'BẠO! -' : '-') + fmtNum(dmg),
    m.x + (Math.random() * 18 - 9),
    m.y - 38 + (Math.random() * 10 - 5),
    isCrit ? '#fde047' : '#f2efe6',
    isCrit
  );

  if (m.hp <= 0) {
    onMonsterKilled(m);
  }
}

function onMonsterKilled(m) {
  state.stats.kills++;
  state.exp += m.exp;
  currentZone.killsDone++;
  sfx.playQi();

  const idx = monsters.indexOf(m);
  if (idx >= 0) monsters.splice(idx, 1);

  // Xử lý Chiến Thắng Cao Thủ Lôi Đài 1v1 -> Mở Khóa Danh Hiệu Phát Sáng!
  if (m.isRival) {
    const rival = DUEL_RIVALS.find((r) => r.rank === m.rivalRank);
    if (rival) {
      state.stones += rival.rewardStone;
      state.jade += rival.rewardJade;
      if (rival.rank > state.duelClearedRank) {
        state.duelClearedRank = rival.rank;
        state.equippedTitleRank = rival.rank;
      }
      sfx.playBreakthroughSuccess();
      spawnParticles(player.x, player.y - 16, 30, rival.titleColor);
      toast(`🏆 ĐẠI THẮNG ${rival.name}! Đoạt Danh Hiệu [${rival.title}] (+${rival.rewardJade} Tiên Ngọc)!`);
      saveState();
      refreshHUD();
      setTimeout(() => {
        if (currentZone.type === 'duel') enterHub(true);
      }, 2000);
    }
    return;
  }

  // Rớt vật phẩm trên mặt đất
  const fortuneMul = 1 + getVoidCardStacks('zelda_fortune');
  const gemDrops = m.isBoss ? 7 : 3;
  for (let i = 0; i < gemDrops; i++) {
    groundLoots.push({
      type: 'stone',
      val: Math.max(1, Math.floor((m.stone * fortuneMul) / gemDrops)),
      x: m.x + (Math.random() * 34 - 17),
      y: Math.max(LANE_MIN_Y + 4, Math.min(LANE_MAX_Y - 2, m.y + (Math.random() * 16 - 8))),
      z: 10 + Math.random() * 8,
      vz: 1.8
    });
  }

  if (Math.random() < 0.35 || m.isBoss) {
    groundLoots.push({ type: 'hp_orb', val: 0.25, x: m.x + (Math.random() * 20 - 10), y: m.y, z: 12, vz: 1.6 });
  }

  const equipChance = m.isBoss ? 0.95 : 0.28;
  if (Math.random() < equipChance && state.bag.length < 36) {
    const forceZ = (currentZone.type === 'boss' || (currentZone.type === 'void' && voidRun && voidRun.room === 10) || (m.isBoss && Math.random() < 0.35));
    groundLoots.push({
      type: 'chest',
      equip: createRandomEquip(m.dropTier, forceZ),
      x: m.x,
      y: m.y,
      z: 16,
      vz: 2.2
    });
  }

  // Tiến trình từng chế độ bản đồ
  if (currentZone.type === 'dungeon') {
    if (!currentZone.bossSpawned && currentZone.killsDone >= currentZone.killsGoal) {
      currentZone.bossSpawned = true;
      const d = currentZone.cfg;
      const bossX = Math.min(currentZone.width - 95, Math.max(player.x + 210, 1060));
      spawnMonsterOnMap(d.sprite, `★ Thủ Lĩnh ${d.monsterName}`, Math.floor(d.hp * 3.4), Math.floor(d.atk * 1.45), d.stone * 4, d.exp * 4, Math.min(3, d.dropTier + 1), bossX, true);
      sfx.playThunder();
      triggerShake(10, 3.2);
      toast(`⚠️ THỦ LĨNH XUẤT HIỆN: ★ Thủ Lĩnh ${d.monsterName}!`);
    } else if (m.isBoss) {
      toast(`🎉 Đã càn quét ${currentZone.cfg.name}! Đợt yêu thú mới đang tràn ra!`);
      currentZone.killsDone = 0;
      currentZone.bossSpawned = false;
      for (let i = 0; i < 5; i++) {
        spawnMonsterOnMap(currentZone.cfg.sprite, currentZone.cfg.monsterName, currentZone.cfg.hp, currentZone.cfg.atk, currentZone.cfg.stone, currentZone.cfg.exp, currentZone.cfg.dropTier, 240 + i * 235, false);
      }
    } else if (monsters.length < 3 && !currentZone.bossSpawned) {
      const d = currentZone.cfg;
      spawnMonsterOnMap(d.sprite, d.monsterName, d.hp, d.atk, d.stone, d.exp, d.dropTier, Math.min(currentZone.width - 65, player.x + 240), false);
    }
  } else if (currentZone.type === 'tower') {
    const fc = currentZone.floorCfg;
    if (!currentZone.bossSpawned && monsters.length === 0) {
      currentZone.bossSpawned = true;
      spawnMonsterOnMap(fc.sp, `★ Tháp Chủ Tầng ${fc.floor}`, Math.floor(fc.hp * 2.5), Math.floor(fc.atk * 1.35), Math.floor(80 * Math.pow(1.2, fc.floor - 1)), Math.floor(90 * Math.pow(1.2, fc.floor - 1)), Math.min(3, Math.floor(fc.floor / 4)), 620, true);
      toast(`⚠️ Tháp Chủ Tầng ${fc.floor} giáng lâm!`);
    } else if (m.isBoss) {
      state.towerFloor++;
      state.jade += 20;
      saveState();
      toast(`🏯 Vượt Tầng ${fc.floor} (+20 Tiên Ngọc)! Chuyển lên Tầng ${state.towerFloor}...`);
      setTimeout(() => { if (currentZone.type === 'tower') enterHuntingZone('tower'); }, 1500);
    }
  } else if (currentZone.type === 'void' && voidRun) {
    // Dọn sạch 1 Phòng Hư Không -> Mở bảng Chọn 1 trong 3 Thẻ Cơ Duyên sang Phòng kế!
    if (monsters.length === 0) {
      if (voidRun.room > state.voidBestRoom) state.voidBestRoom = voidRun.room;
      if (voidRun.room >= 10) {
        state.jade += 150;
        sfx.playBreakthroughSuccess();
        toast('🌌 PHÁ ĐẢO 10 TẦNG HƯ KHÔNG BÍ CẢNH! Thưởng +150 Tiên Ngọc & Rương Thần Khí [Z]!');
        saveState();
      } else {
        state.jade += 15;
        saveState();
        voidRun.choosingCard = true;
        setTimeout(() => {
          if (currentZone.type === 'void' && voidRun) {
            voidRun.room++;
            setupVoidRoom(voidRun.room);
            updateZoneHeaderUI();
            openRogueCardModal();
          }
        }, 1100);
      }
    }
  } else if (currentZone.type === 'boss' && m.isBoss) {
    state.jade += 80;
    toast('🐉 ĐẠI THẮNG HẮC LONG MA TÔN (+80 Tiên Ngọc)! Nhanh chạy nhặt Rương Hoàng Kim!');
    saveState();
  }

  updateZoneHeaderUI();
  refreshHUD();
}

// ============================================================================
// ĐỘ THIÊN KIẾP HÀNH ĐỘNG (CHẠY/LƯỚT NÉ VÒNG SÉT TRÊN SÂN)
// ============================================================================
function startActionTribulation() {
  const st = calcHeroStats();
  if (state.levelIndex >= 39) { toast('Bạn đã đạt đỉnh phong Độ Kiếp Chân Tiên!'); return; }
  if (state.exp < st.realm.maxExp) {
    toast(`Chưa đủ Tu Vi (${fmtNum(state.exp)} / ${fmtNum(st.realm.maxExp)})!`);
    return;
  }
  if (currentZone.type !== 'hub') enterHub(true);
  closeModal();

  const totalBolts = st.realm.isMajorTribulation ? 9 : 4;
  activeTribulation = { bolt: 0, totalBolts, nextTimer: 35, hitsTaken: 0 };
  player.hp = player.maxHp;
  toast(`⚡ THIÊN KIẾP BẮT ĐẦU (${totalBolts} ĐẠO LÔI)! Di chuyển hoặc LƯỚT né các vòng đỏ dưới chân!`);
}

function stepActionTribulation() {
  if (!activeTribulation) return;
  activeTribulation.nextTimer--;
  if (activeTribulation.nextTimer > 0) return;

  if (activeTribulation.bolt < activeTribulation.totalBolts) {
    activeTribulation.bolt++;
    activeTribulation.nextTimer = 68;
    const count = activeTribulation.totalBolts >= 9 ? 3 : 2;
    for (let i = 0; i < count; i++) {
      const tx = i === 0 ? player.x : Math.max(40, Math.min(currentZone.width - 40, player.x + (Math.random() * 110 - 55)));
      const ty = i === 0 ? player.y : Math.max(LANE_MIN_Y + 4, Math.min(LANE_MAX_Y - 4, player.y + (Math.random() * 34 - 17)));
      telegraphs.push({ kind: 'lightning', x: tx, y: ty, r: 24, timer: 58, maxTimer: 58, dmg: Math.floor(player.maxHp * 0.28) });
    }
    addPopup(`⚡ THIÊN LÔI ĐẠO ${activeTribulation.bolt}/${activeTribulation.totalBolts}!`, player.x, player.y - 40, '#fde047', true);
    return;
  }

  if (telegraphs.some((t) => t.kind === 'lightning')) return;

  const st = calcHeroStats();
  const dodgeBonus = activeTribulation.hitsTaken === 0 ? 25 : (activeTribulation.hitsTaken <= 2 ? 10 : -15);
  const finalRate = Math.min(100, Math.max(15, st.tribRate + dodgeBonus));
  const ok = player.hp > 0 && (Math.random() * 100 <= finalRate);
  state.tribBonusNext = 0;

  if (ok) {
    state.exp = Math.max(0, state.exp - st.realm.maxExp);
    state.levelIndex = Math.min(39, state.levelIndex + 1);
    const nr = getRealmInfo(state.levelIndex);
    sfx.playBreakthroughSuccess();
    spawnParticles(player.x, player.y - 12, 32, '#f7e2a4');
    addPopup(`🎉 ĐỘT PHÁ: ${nr.fullName}!`, player.x, player.y - 42, '#6ee7b7', true);
    toast(`🎉 Độ Kiếp thành công! Tiến nhập cảnh giới ${nr.fullName}!`);
  } else {
    state.exp = Math.floor(state.exp * 0.78);
    sfx.playBreakthroughFail();
    addPopup('ĐỘ KIẾP THẤT BẠI!', player.x, player.y - 40, '#fb7185', true);
    toast('⚡ Trúng nhiều Thiên Lôi! Hãy lướt né vòng đỏ hoặc uống Độ Kiếp Đan.');
  }

  activeTribulation = null;
  player.hp = calcHeroStats().maxHp;
  saveState();
  refreshHUD();
}

// ============================================================================
// CẬP NHẬT THẾ GIỚI MỖI FRAME: NHÂN VẬT, AI ĐẠO LỮ, AI CAO THỦ LÔI ĐÀI & QUÁI
// ============================================================================
function stepCompanionAI(st) {
  if (!st.compInfo) return;
  const comp = st.compInfo;
  const scaleMul = 1 + Math.max(0, st.compLv - 1) * 0.25;

  // Khi không có quái (hoặc ở Động Phủ): đi dạo theo sau lưng chủ nhân
  if (monsters.length === 0) {
    const targetX = player.x - player.facing * 28;
    const targetY = Math.min(LANE_MAX_Y, player.y + 4);
    const dx = targetX - companionActor.x;
    const dy = targetY - companionActor.y;
    if (Math.hypot(dx, dy) > 4) {
      companionActor.x += dx * 0.1;
      companionActor.y += dy * 0.1;
      companionActor.facing = player.facing;
    }
    return;
  }

  // Khi có quái: Chọn mục tiêu gần nhất để áp sát hoặc bắn đạn!
  const target = monsters.reduce((best, m) => {
    const d = Math.hypot(m.x - companionActor.x, m.y - companionActor.y);
    return (!best || d < best.d) ? { m, d } : best;
  }, null);

  if (target) {
    const m = target.m;
    companionActor.facing = m.x >= companionActor.x ? 1 : -1;
    const idealDist = comp.id === 'golden_monk' ? 32 : 82;
    if (target.d > idealDist) {
      const ang = Math.atan2(m.y - companionActor.y, m.x - companionActor.x);
      companionActor.x += Math.cos(ang) * 1.15;
      companionActor.y = Math.max(LANE_MIN_Y, Math.min(LANE_MAX_Y, companionActor.y + Math.sin(ang) * 0.8));
    }

    // Đòn đánh thường của Đạo Lữ (kèm hoạt ảnh vung kiếm / trượng!)
    if (companionActor.slashFxTimer > 0) companionActor.slashFxTimer--;
    companionActor.atkTimer++;
    if (companionActor.atkTimer >= 66) {
      companionActor.atkTimer = 0;
      companionActor.slashFxTimer = 14;
      const dmg = Math.max(6, Math.floor(st.atk * comp.atkPct * scaleMul));
      if (comp.id === 'golden_monk' && target.d <= 54) {
        spawnSlashArcVfx(companionActor.x, companionActor.y, companionActor.facing, 1, false, {
          scaleMul: 0.72, mainCol: '#fde047', wakeCol: '#b45309', offsetY: 22
        });
        spawnHitSlashSpark(m.x, m.y - 20, companionActor.facing, false, '#fde047');
        spawnParticles(m.x, m.y - 12, 8, '#f7e2a4');
        applyDamageToMonster(m, dmg, st.critRate, companionActor.facing * 10);
      } else {
        if (comp.id === 'ice_fairy') {
          spawnSlashArcVfx(companionActor.x, companionActor.y, companionActor.facing, 2, false, {
            scaleMul: 0.68, mainCol: '#7dd3fc', wakeCol: '#0284c7', offsetY: 22
          });
        }
        const ang = Math.atan2((m.y - 10) - (companionActor.y - 12), m.x - companionActor.x);
        projectiles.push({
          fromHero: true,
          isCompanion: true,
          compId: comp.id,
          x: companionActor.x + companionActor.facing * 10,
          y: companionActor.y - 12,
          vx: Math.cos(ang) * 3.3,
          vy: Math.sin(ang) * 1.8,
          dmg,
          critRate: st.critRate,
          life: 88,
          pierce: comp.id === 'alchemist_girl' ? 2 : 1,
          color: comp.color
        });
      }
    }

    // Tiểu Đan Sư Linh Nhi buff hồi máu định kỳ cho chủ nhân!
    if (comp.id === 'alchemist_girl') {
      companionActor.healTimer--;
      if (companionActor.healTimer <= 0) {
        companionActor.healTimer = 360;
        if (player.hp < player.maxHp) {
          const heal = Math.floor(player.maxHp * 0.16);
          player.hp = Math.min(player.maxHp, player.hp + heal);
          sfx.playHealPickup();
          spawnParticles(player.x, player.y - 10, 12, '#34d399');
          addPopup(`💚 Linh Nhi +${fmtNum(heal)} HP`, player.x, player.y - 34, '#6ee7b7', false);
        }
      }
    }

    // HỢP KÍCH KỸ (Tung ra mỗi 9 giây giao tranh!)
    companionActor.coopSkillTimer--;
    if (companionActor.coopSkillTimer <= 0) {
      companionActor.coopSkillTimer = 520;
      const coopDmg = Math.floor(st.atk * 2.4 * scaleMul);
      if (comp.id === 'ice_fairy') {
        sfx.playSkillSwordRain();
        spawnFallingSwordRain(companionActor.x + companionActor.facing * 60, companionActor.y, 8, '#38bdf8');
        addPopup('❄ HỢP KÍCH: TUYẾT KIẾM PHONG BẠO!', companionActor.x, companionActor.y - 46, '#38bdf8', true);
        for (const mob of monsters) {
          mob.slowTimer = 180;
          spawnParticles(mob.x, mob.y - 16, 10, '#38bdf8');
          applyDamageToMonster(mob, coopDmg, st.critRate + 20, 0);
        }
      } else if (comp.id === 'alchemist_girl') {
        sfx.playSkillFireDragon();
        spawnLotusBloomVfx(player.x, player.y);
        addPopup('💊 HỢP KÍCH: ĐAN HỎA LIÊN HOA!', companionActor.x, companionActor.y - 46, '#34d399', true);
        player.hp = Math.min(player.maxHp, player.hp + Math.floor(player.maxHp * 0.22));
        for (const mob of monsters) {
          spawnParticles(mob.x, mob.y - 16, 10, '#fb923c');
          applyDamageToMonster(mob, coopDmg * 0.85, st.critRate, 0);
        }
      } else {
        sfx.playSkillThunder();
        triggerShake(10, 3.4);
        addPopup('🔱 HỢP KÍCH: KIM CƯƠNG CHẤN ĐỊA [Z]!', companionActor.x, companionActor.y - 46, '#fde047', true);
        for (const mob of monsters) {
          mob.stunTimer = 95;
          spawnLightningBoltVfx(mob.x, mob.y, '#fde047');
          spawnParticles(mob.x, mob.y - 16, 14, '#fde047');
          applyDamageToMonster(mob, coopDmg * 1.2, 100, 0);
        }
      }
    }
  }
}

function stepWorld() {
  if (voidRun && voidRun.choosingCard) return; // Tạm dừng thế giới khi đang chọn 1 trong 3 Thẻ Cơ Duyên!

  const st = calcHeroStats();
  player.maxHp = st.maxHp;
  if (player.hp > player.maxHp) player.hp = player.maxHp;

  // Giảm thời gian Biến Hình Hóa Thần
  if (player.rageTimer > 0) {
    player.rageTimer--;
    if (tick % 4 === 0) {
      spawnParticles(player.x + (Math.random() * 18 - 9), player.y - 14, 1, '#fde047');
    }
    if (player.rageTimer === 0) {
      sfx.setRageBoost(false);
      toast('Hết thời gian Biến Hình Hóa Thần!');
    }
  }

  if (player.atkCooldown > 0) player.atkCooldown--;
  if (player.slashFxTimer > 0) player.slashFxTimer--;
  if (player.dashCooldown > 0) player.dashCooldown--;
  if (player.invulnTimer > 0) player.invulnTimer--;
  if (player.hurtTimer > 0) player.hurtTimer--;
  if (player.comboResetTimer > 0) {
    player.comboResetTimer--;
    if (player.comboResetTimer === 0) player.comboStep = 0;
  }

  for (const k of Object.keys(player.skillCds)) {
    if (player.skillCds[k] > 0) player.skillCds[k]--;
  }

  let ix = 0, iy = 0;
  if (keys['a'] || keys['arrowleft']) ix -= 1;
  if (keys['d'] || keys['arrowright']) ix += 1;
  if (keys['w'] || keys['arrowup']) iy -= 1;
  if (keys['s'] || keys['arrowdown']) iy += 1;

  if (joyVec.active) {
    ix = joyVec.x;
    iy = joyVec.y;
  }

  const manualControl = Math.hypot(ix, iy) > 0.08;

  // Auto-Pilot thông minh
  if (!manualControl && state.autoPilot && currentZone.type !== 'hub') {
    if (player.rage >= 100 && player.rageTimer === 0 && monsters.length > 0) {
      triggerRageTransform();
    }
    const nearLoot = groundLoots[0];
    const nearMob = monsters.reduce((best, m) => {
      const d = Math.hypot(m.x - player.x, m.y - player.y);
      return (!best || d < best.d) ? { m, d } : best;
    }, null);

    if (nearLoot && (!nearMob || nearMob.d > 105)) {
      const len = Math.max(1, Math.hypot(nearLoot.x - player.x, nearLoot.y - player.y));
      ix = (nearLoot.x - player.x) / len;
      iy = (nearLoot.y - player.y) / len;
    } else if (nearMob) {
      const targetX = nearMob.m.x + (player.x < nearMob.m.x ? -46 : 46);
      const dx = targetX - player.x;
      const dy = nearMob.m.y - player.y;
      if (Math.hypot(dx, dy) > 16) {
        const len = Math.max(1, Math.hypot(dx, dy));
        ix = dx / len;
        iy = dy / len;
      }
      player.facing = nearMob.m.x >= player.x ? 1 : -1;
      if (nearMob.d <= 84) {
        triggerBasicAttack();
        ['sword_rain', 'thunder_palm', 'crimson_flame'].forEach((sk) => {
          if ((state.skills[sk] || 0) > 0 && player.skillCds[sk] === 0) castSkill(sk);
        });
      }
      if (player.hp < player.maxHp * 0.6 && (state.skills.lotus_heal || 0) > 0 && player.skillCds.lotus_heal === 0) {
        castSkill('lotus_heal');
      }
    }
  }

  if (holdingAttack) triggerBasicAttack();

  const moveSpdMul = (player.rageTimer > 0 ? 1.22 : 1.0) * (1 + getVoidCardStacks('wind_step') * 0.25);

  if (player.dashTimer > 0) {
    player.dashTimer--;
    const dashDirX = Math.abs(ix) > 0.1 ? Math.sign(ix) : player.facing;
    player.vx = dashDirX * 5.8;
    player.vy = iy * 2.9;
    if (tick % 2 === 0) {
      player.afterimages.push({ x: player.x, y: player.y, facing: player.facing, life: 12 });
    }
  } else {
    const mag = Math.hypot(ix, iy);
    const nx = mag > 1 ? ix / mag : ix;
    const ny = mag > 1 ? iy / mag : iy;
    player.vx = nx * player.speed * moveSpdMul;
    player.vy = ny * (player.speed * 0.72 * moveSpdMul);
    if (Math.abs(nx) > 0.12) player.facing = nx > 0 ? 1 : -1;
  }

  player.x = Math.max(24, Math.min(currentZone.width - 24, player.x + player.vx));
  player.y = Math.max(LANE_MIN_Y, Math.min(LANE_MAX_Y, player.y + player.vy));

  if (!joyVec.active) {
    const dpadCanvas = document.getElementById('dpad-canvas');
    if (dpadCanvas && tick % 4 === 0) drawPixelDpadBase(dpadCanvas, ix, iy);
  }
  if (Math.hypot(player.vx, player.vy) > 0.3 && player.dashTimer === 0 && tick % 22 === 0) {
    sfx.playFootstep();
  }

  for (let i = player.afterimages.length - 1; i >= 0; i--) {
    player.afterimages[i].life--;
    if (player.afterimages[i].life <= 0) player.afterimages.splice(i, 1);
  }

  const targetCamX = Math.max(0, Math.min(currentZone.width - GW, player.x - GW * 0.42));
  camX += (targetCamX - camX) * 0.11;

  // Kiểm tra đứng gần công trình Động Phủ
  nearStation = null;
  if (currentZone.type === 'hub') {
    for (const stn of HUB_NPC_STATIONS) {
      if (Math.hypot(stn.x - player.x, (stn.y - player.y) * 1.25) <= 62) {
        nearStation = stn;
        break;
      }
    }
  }
  syncInteractButton();

  // Cập nhật AI Đạo Lữ đi theo
  stepCompanionAI(st);

  // Linh thú bắn đạn
  if (st.petInfo && monsters.length > 0) {
    player.petAtkTimer++;
    if (player.petAtkTimer >= 74) {
      player.petAtkTimer = 0;
      const target = monsters[0];
      const ang = Math.atan2(target.y - player.y, target.x - player.x);
      const petMul = st.petInfo.atkPct * (1 + Math.max(0, st.petStars - 1) * 0.25);
      projectiles.push({
        fromHero: true,
        isPet: true,
        x: player.x - player.facing * 14,
        y: player.y - 18,
        vx: Math.cos(ang) * 3.2,
        vy: Math.sin(ang) * 1.8,
        dmg: Math.max(5, st.atk * petMul),
        critRate: st.critRate,
        life: 88,
        pierce: 1,
        color: st.petInfo.rarity === 3 ? '#fde047' : '#6ee7b7'
      });
    }
  }

  // Cập nhật Cột Lửa Hỏa Lưu Thần Bộ đốt quái
  for (let i = firePillars.length - 1; i >= 0; i--) {
    const fp = firePillars[i];
    fp.life--;
    if (fp.life % 20 === 0) {
      for (const m of monsters) {
        if (Math.hypot(m.x - fp.x, m.y - fp.y) <= 24) {
          applyDamageToMonster(m, fp.dmg, 0, 0, false);
        }
      }
    }
    if (fp.life <= 0) firePillars.splice(i, 1);
  }

  // AI Quái Vật & Cao Thủ Lôi Đài 1v1!
  for (const m of monsters) {
    if (m.hurtTimer > 0) m.hurtTimer--;
    if (m.slowTimer > 0) m.slowTimer--;
    if (m.afterimages) {
      for (let k = m.afterimages.length - 1; k >= 0; k--) {
        m.afterimages[k].life--;
        if (m.afterimages[k].life <= 0) m.afterimages.splice(k, 1);
      }
    }
    if (m.stunTimer > 0) {
      m.stunTimer--;
      continue;
    }

    const dx = player.x - m.x;
    const dy = player.y - m.y;
    const dist = Math.hypot(dx, dy);
    m.facing = dx >= 0 ? 1 : -1;
    const slowMul = m.slowTimer > 0 ? 0.55 : 1.0;

    // RIÊNG CAO THỦ LÔI ĐÀI 1V1: Biết Lướt Tàn Ảnh & Bắn 3 Đạo Kiếm Khí!
    if (m.isRival) {
      if (m.dashCooldown > 0) m.dashCooldown--;
      if (m.dashTimer > 0) {
        m.dashTimer--;
        m.x = Math.max(25, Math.min(currentZone.width - 25, m.x + m.vx));
        m.y = Math.max(LANE_MIN_Y, Math.min(LANE_MAX_Y, m.y + m.vy));
        if (tick % 2 === 0) m.afterimages.push({ x: m.x, y: m.y, life: 11 });
      } else {
        if (m.dashCooldown <= 0 && dist < 150) {
          m.dashCooldown = 138;
          m.dashTimer = 11;
          // Lướt vòng ra sau lưng hoặc lùi giữ cự ly bắn kiếm!
          m.vx = (dist < 55 ? -m.facing : m.facing) * 3.7;
          m.vy = (Math.random() > 0.5 ? 1 : -1) * 1.6;
          sfx.playDash();
          addPopup('LƯỚT KIẾM!', m.x, m.y - 34, '#fda4af', false);
        } else if (dist > 38) {
          m.x += (dx / dist) * 0.98 * slowMul;
          m.y = Math.max(LANE_MIN_Y, Math.min(LANE_MAX_Y, m.y + (dy / dist) * 0.65 * slowMul));
        }
      }

      // Cao Thủ bắn kiếm khí đỏ/tím về phía người chơi + vung kiếm chém cận chiến!
      if (m.slashFxTimer > 0) m.slashFxTimer--;
      if (m.atkCooldown > 0) m.atkCooldown--;
      if (m.atkCooldown <= 0) {
        m.atkCooldown = 90;
        m.slashFxTimer = 15;
        if (dist <= 52) {
          sfx.playComboSlash(2);
          spawnSlashArcVfx(m.x, m.y, m.facing, 1, false, {
            scaleMul: 0.88,
            mainCol: m.spriteKey === 'rival_thunder' ? '#c084fc' : (m.spriteKey === 'rival_sovereign' ? '#fde047' : '#fb7185'),
            wakeCol: m.spriteKey === 'rival_thunder' ? '#6b21a8' : (m.spriteKey === 'rival_sovereign' ? '#b45309' : '#9f1239')
          });
          spawnHitSlashSpark(player.x, player.y - 22, m.facing, true, '#fb7185');
          damagePlayer(m.atk, m.x);
        } else {
          sfx.playSword();
          const baseAng = Math.atan2((player.y - 10) - (m.y - 12), player.x - m.x);
          [-0.22, 0, 0.22].forEach((off) => {
            projectiles.push({
              fromHero: false,
              x: m.x + m.facing * 12,
              y: m.y - 12,
              vx: Math.cos(baseAng + off) * 2.6,
              vy: Math.sin(baseAng + off) * 1.5,
              dmg: Math.floor(m.atk * 0.85),
              life: 115,
              color: '#fb7185'
            });
          });
        }
      }
    } else {
      // Quái thường & Boss
      const stopRange = m.isBoss ? 42 : 28;
      if (dist > stopRange && dist < 340) {
        const mSpd = (m.isBoss ? 0.56 : 0.68) * slowMul;
        m.x += (dx / dist) * mSpd;
        m.y = Math.max(LANE_MIN_Y, Math.min(LANE_MAX_Y, m.y + (dy / dist) * (mSpd * 0.65)));
      }
      if (m.atkCooldown > 0) m.atkCooldown--;
      if (dist <= stopRange + 10 && m.atkCooldown <= 0) {
        m.atkCooldown = 84;
        damagePlayer(m.atk, m.x);
      }
    }

    // Tuyệt kỹ Vòng Đỏ Cảnh Báo dưới đất
    m.specialTimer--;
    if (m.specialTimer <= 0 && dist < 230) {
      m.specialTimer = m.isRival ? 145 : (m.isBoss ? 165 : 240);
      telegraphs.push({
        kind: 'boss_slam',
        x: player.x,
        y: player.y,
        r: (m.isBoss || m.isRival) ? 30 : 22,
        timer: 68,
        maxTimer: 68,
        dmg: Math.floor(m.atk * 1.55)
      });
    }
  }

  // Vòng Đỏ Cảnh Báo nổ
  for (let i = telegraphs.length - 1; i >= 0; i--) {
    const tg = telegraphs[i];
    tg.timer--;
    if (tg.timer <= 0) {
      if (tg.kind === 'lightning') {
        sfx.playThunder();
        spawnLightningBoltVfx(tg.x, tg.y, '#fde047');
        triggerShake(9, 3.2);
      } else {
        triggerShake(7, 2.4);
      }
      spawnParticles(tg.x, tg.y - 8, 14, tg.kind === 'lightning' ? '#fde047' : '#fb7185');
      const d = Math.hypot(player.x - tg.x, (player.y - tg.y) * 1.45);
      if (d <= tg.r) {
        if (tg.kind === 'lightning' && activeTribulation) activeTribulation.hitsTaken++;
        damagePlayer(tg.dmg, tg.x, true);
      } else if (tg.kind === 'lightning') {
        sfx.playDodge();
        addPopup('NÉ ĐẸP!', player.x, player.y - 42, '#6ee7b7', false);
      }
      telegraphs.splice(i, 1);
    }
  }

  // Đạn bay (Cả đạn người chơi/Đạo Lữ LẪN đạn Kiếm Khí của Cao Thủ Lôi Đài!)
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const p = projectiles[i];
    p.x += p.vx;
    p.y += (p.vy || 0);
    p.life--;

    if (p.fromHero) {
      for (let j = monsters.length - 1; j >= 0; j--) {
        const m = monsters[j];
        if (!m) continue;
        if (p.hitSet && p.hitSet.has(m.uid)) continue;
        const hitR = p.isDragonWave ? 42 : 24;
        if (Math.abs(p.x - m.x) <= hitR && Math.abs(p.y - (m.y - 16)) <= hitR) {
          if (p.hitSet) p.hitSet.add(m.uid);
          if (p.compId === 'ice_fairy') m.slowTimer = 110;
          applyDamageToMonster(m, p.dmg, p.critRate, Math.sign(p.vx) * 7);
          p.pierce--;
          if (p.pierce <= 0) { p.life = 0; break; }
        }
      }
    } else {
      // Đạn của Cao Thủ Lôi Đài bắn vào người chơi!
      if (Math.abs(p.x - player.x) <= 18 && Math.abs(p.y - (player.y - 18)) <= 20) {
        damagePlayer(p.dmg, p.x);
        p.life = 0;
      }
    }

    if (p.life <= 0) projectiles.splice(i, 1);
  }

  // Vật phẩm rơi trên mặt đất
  for (let i = groundLoots.length - 1; i >= 0; i--) {
    const lt = groundLoots[i];
    if (lt.z > 0 || lt.vz !== 0) {
      lt.z += lt.vz;
      lt.vz -= 0.25;
      if (lt.z <= 0) { lt.z = 0; lt.vz = 0; }
    }
    const d = Math.hypot(player.x - lt.x, player.y - lt.y);
    if (d < 78) {
      lt.x += (player.x - lt.x) * 0.24;
      lt.y += (player.y - lt.y) * 0.24;
    }
    if (d < 20) {
      if (lt.type === 'stone') {
        state.stones += lt.val;
        sfx.playCoinPickup();
        addPopup(`+${fmtNum(lt.val)} Linh thạch`, player.x, player.y - 26, '#6ee7b7', false);
      } else if (lt.type === 'hp_orb') {
        const heal = Math.floor(player.maxHp * lt.val);
        player.hp = Math.min(player.maxHp, player.hp + heal);
        sfx.playHealPickup();
        addPopup(`+${fmtNum(heal)} HP`, player.x, player.y - 26, '#34d399', false);
      } else if (lt.type === 'chest' && lt.equip) {
        if (state.bag.length < 36) {
          state.bag.push(lt.equip);
          sfx.playChestOpen();
          addPopup(`🎁 ${lt.equip.name}!`, player.x, player.y - 36, RARITIES[lt.equip.rarity].color, true);
          toast(`Nhặt được [${RARITIES[lt.equip.rarity].name}] ${lt.equip.name}!`);
        }
      }
      groundLoots.splice(i, 1);
      refreshHUD();
    }
  }

  if (activeTribulation) stepActionTribulation();
}

function damagePlayer(rawAtk, srcX, ignoreDef = false) {
  if (player.invulnTimer > 0) {
    sfx.playDodge();
    addPopup('MIỄN NHIỄM!', player.x, player.y - 32, '#f7e2a4', false);
    return;
  }
  const st = calcHeroStats();
  let dmg = Math.max(3, Math.floor(rawAtk - (ignoreDef ? 0 : st.def * 0.65)));
  // Khi đang Biến Hình Hóa Thần: Kim Thân giảm 50% sát thương!
  if (player.rageTimer > 0) dmg = Math.max(1, Math.floor(dmg * 0.5));

  player.hp = Math.max(0, player.hp - dmg);
  player.hurtTimer = 8;
  player.invulnTimer = 14;
  addRage(6);
  sfx.playPlayerHurt();
  spawnParticles(player.x, player.y - 12, 6, '#fb7185');
  addPopup('-' + fmtNum(dmg), player.x, player.y - 28, '#fb7185', false);

  if (state.path === 'body' && monsters.length > 0) {
    for (const m of monsters) {
      if (Math.abs(m.x - player.x) < 48) {
        applyDamageToMonster(m, dmg * 0.3 + st.def * 0.4, 0, 0);
      }
    }
  }

  if (player.hp <= 0 && !activeTribulation) {
    toast(currentZone.type === 'duel'
      ? 'Bại trận trên Lôi Đài! Hãy nâng cấp Pháp Bảo, Đạo Lữ rồi tái đấu!'
      : 'Trọng thương hồi thành về Động Phủ dưỡng thương!');
    enterHub(true);
    refreshHUD();
  }
}

// ============================================================================
// RENDER SÂN KHẤU PIXEL 2.5D: HÓA THẦN, DANH HIỆU PHÁT SÁNG, ĐẠO LỮ & LÔI ĐÀI
// ============================================================================
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;

function px(x, y, w = 1, h = 1, col = '#d4b06a') {
  ctx.fillStyle = col;
  ctx.fillRect(Math.floor(x) * SCALE, Math.floor(y) * SCALE, Math.ceil(w) * SCALE, Math.ceil(h) * SCALE);
}

function cText(str, gx, gy, color = '#f2efe6', size = 13, align = 'center') {
  ctx.save();
  ctx.font = `800 ${size}px "Nunito", "Segoe UI", sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  const rx = Math.floor(gx * SCALE);
  const ry = Math.floor(gy * SCALE);
  ctx.fillStyle = '#050507';
  ctx.fillText(str, rx + 2, ry + 2);
  ctx.fillText(str, rx - 1, ry + 1);
  ctx.fillStyle = color;
  ctx.fillText(str, rx, ry);
  ctx.restore();
}

function drawRadialGlow(gx, gy, rInner, rOuter, colorInner, colorMid = 'rgba(0,0,0,0)') {
  const cx0 = gx * SCALE;
  const cy0 = gy * SCALE;
  const g = ctx.createRadialGradient(cx0, cy0, rInner * SCALE, cx0, cy0, rOuter * SCALE);
  g.addColorStop(0, colorInner);
  g.addColorStop(0.55, colorMid);
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.fillRect((gx - rOuter) * SCALE, (gy - rOuter) * SCALE, rOuter * 2 * SCALE, rOuter * 2 * SCALE);
}

function pxLine(x0, y0, x1, y1, thick, col) {
  const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
  for (let i = 0; i <= steps; i++) {
    const lx = x0 + ((x1 - x0) * i) / steps;
    const ly = y0 + ((y1 - y0) * i) / steps;
    px(lx - thick * 0.5, ly - thick * 0.5, thick, thick, col);
  }
}

// Vẽ Lưỡi Kiếm Pixel 16-Bit sáng loáng quét trực tiếp theo góc vung kiếm
function drawSwingingPixelBlade(cx0, cy0, facing, ang, len, ySquash, edgeCol, mainCol) {
  const tipX = cx0 + facing * Math.cos(ang) * len;
  const tipY = cy0 + Math.sin(ang) * ySquash * len;
  const hiltX = cx0 + facing * Math.cos(ang) * 7;
  const hiltY = cy0 + Math.sin(ang) * ySquash * 7;
  // Viền năng lượng bao quanh thân kiếm
  pxLine(hiltX, hiltY, tipX, tipY, 3, mainCol);
  // Lõi lưỡi kiếm thép trắng / hoàng kim sắc bén
  pxLine(hiltX, hiltY, tipX, tipY, 1.5, edgeCol);
  // Chắn kiếm Hoàng Kim (Crossguard)
  const perpAng = ang + Math.PI * 0.5;
  const gx0 = hiltX + facing * Math.cos(perpAng) * 4;
  const gy0 = hiltY + Math.sin(perpAng) * ySquash * 4;
  const gx1 = hiltX - facing * Math.cos(perpAng) * 4;
  const gy1 = hiltY - Math.sin(perpAng) * ySquash * 4;
  pxLine(gx0, gy0, gx1, gy1, 2, '#d4b06a');
}

// Vẽ Vệt Kiếm Quang Bán Nguyệt 16-Bit Pixel Art đặc khối + Dither Caro cổ điển (0 khe hở!)
function drawPixelCrescentSmear(cx0, cy0, facing, R, maxThick, ySquash, startAng, endAng, prog, edgeCol, mainCol, wakeCol, tiltY = 0) {
  // Giai đoạn 0..0.38: Lưỡi kiếm quét cực nhanh mở rộng cung bán nguyệt; 0.38..1.0: Đuôi kiếm thu gọn & tan dần bằng dither pixel!
  const sweepT = Math.min(1, prog / 0.38);
  const fadeT = prog <= 0.38 ? 0 : (prog - 0.38) / 0.62;
  const headAng = startAng + (endAng - startAng) * (1 - Math.pow(1 - sweepT, 2));
  const tailAng = startAng + (endAng - startAng) * Math.pow(fadeT, 1.15) * 0.78;

  const minA = Math.min(tailAng, headAng);
  const maxA = Math.max(tailAng, headAng);
  const spanA = Math.max(0.08, maxA - minA);
  const curThick = maxThick * (1 - fadeT * 0.58);
  if (curThick < 1.2) return headAng;

  const minDx = -10;
  const maxDx = Math.ceil(R + 3);
  const maxDy = Math.ceil(R * ySquash + Math.abs(tiltY * R) + 3);

  for (let dy = -maxDy; dy <= maxDy; dy++) {
    for (let dx = minDx; dx <= maxDx; dx++) {
      // Khử nghiêng mặt phẳng chém chéo 2.5D (cho đòn Hất Kiếm & Thập Tự Trảm!)
      const adjDy = (dy - (dx / Math.max(1, R)) * tiltY * R) / ySquash;
      const r = Math.hypot(dx, adjDy);
      if (r > R || r < R - curThick - 1) continue;

      const ang = Math.atan2(adjDy, dx);
      if (ang < minA || ang > maxA) continue;

      // u = 0 ở đuôi vệt chém, u = 1 ở mũi lưỡi kiếm dẫn đầu
      const u = endAng >= startAng ? (ang - minA) / spanA : (maxA - ang) / spanA;
      // Độ dày hình lưỡi liềm bán nguyệt: nhọn hoắt ở 2 đầu, phình dày uy lực ở bụng cung chém!
      const localThick = curThick * Math.sin(Math.pow(u, 0.68) * Math.PI);
      if (localThick < 0.9 || r < R - localThick) continue;

      const gx = Math.floor(cx0 + facing * dx);
      const gy = Math.floor(cy0 + dy);
      const checker = ((gx + gy) & 1) === 0;

      // Khi gần tan (fadeT > 0.62) áp dụng hiệu ứng tan biến Caro 16-Bit chuẩn SNES/GBA!
      if (fadeT > 0.68 && !checker && r < R - 1.6) continue;

      const depthFromEdge = R - r;
      if (depthFromEdge <= 2.2) {
        px(gx, gy, 1, 1, edgeCol);
      } else if (depthFromEdge <= localThick * 0.58) {
        px(gx, gy, 1, 1, mainCol);
      } else {
        // Vùng đuôi kiếm khí trong cùng dither caro 16-bit tạo độ chuyển mượt mà mà vẫn sắc cạnh pixel!
        if (depthFromEdge <= localThick * 0.82 || checker) {
          px(gx, gy, 1, 1, wakeCol);
        }
      }
    }
  }

  return headAng;
}

function drawVfxEffects() {
  for (let i = vfxEffects.length - 1; i >= 0; i--) {
    const fx = vfxEffects[i];

    if (fx.kind === 'slash_wave') {
      fx.age++;
      const prog = fx.age / fx.maxAge;
      const sc = fx.scaleMul || 1.0;
      const sx = fx.x - camX + fx.facing * prog * (fx.step === 3 ? 14 : 9) * sc;
      const sy = fx.y;

      // Bảng màu Kiếm Quang theo Cảnh Giới & Đòn Combo
      let edgeCol = '#ffffff';
      let mainCol = '#38bdf8';
      let wakeCol = '#0284c7';
      let glowRgba = 'rgba(56, 189, 248, 0.28)';

      if (fx.customMain) {
        mainCol = fx.customMain;
        wakeCol = fx.customWake || '#0284c7';
        glowRgba = 'rgba(247, 226, 164, 0.22)';
      } else if (fx.inRage || fx.stage >= 3) {
        edgeCol = '#fffbeb';
        mainCol = '#fde047';
        wakeCol = '#ea580c';
        glowRgba = 'rgba(253, 224, 71, 0.38)';
      } else if (fx.step === 3) {
        edgeCol = '#fff1f2';
        mainCol = '#fb7185';
        wakeCol = '#be123c';
        glowRgba = 'rgba(251, 113, 133, 0.34)';
      } else if (fx.stage === 2) {
        edgeCol = '#ecfdf5';
        mainCol = '#34d399';
        wakeCol = '#047857';
        glowRgba = 'rgba(52, 211, 153, 0.28)';
      }

      const baseR = (fx.inRage ? 52 : (fx.step === 3 ? 46 : (fx.step === 2 ? 40 : 38))) * sc;
      const baseThick = (fx.inRage ? 17 : (fx.step === 3 ? 15 : 12.5)) * sc;

      drawRadialGlow(sx + fx.facing * baseR * 0.45, sy, 3, baseR + 12, glowRgba);

      if (fx.step === 1) {
        // ĐÒN 1: TRẢM HẠ — Bổ kiếm từ đỉnh đầu (-82°) chém sấp xuống sát đất (+62°)
        const headAng = drawPixelCrescentSmear(
          sx, sy, fx.facing, baseR, baseThick, 0.92,
          -1.44, 1.08, prog, edgeCol, mainCol, wakeCol, 0.08
        );
        if (prog <= 0.72) {
          drawSwingingPixelBlade(sx, sy, fx.facing, headAng, baseR + 4, 0.92, edgeCol, mainCol);
        }
      } else if (fx.step === 2) {
        // ĐÒN 2: NGHỊCH THƯỢNG TRẢM — Hất ngược lưỡi kiếm từ dưới đất (+68°) chéo vút lên trời (-76°)
        const headAng = drawPixelCrescentSmear(
          sx, sy + 2, fx.facing, baseR, baseThick, 0.76,
          1.18, -1.32, prog, edgeCol, mainCol, wakeCol, -0.22
        );
        if (prog <= 0.72) {
          drawSwingingPixelBlade(sx, sy + 2, fx.facing, headAng, baseR + 4, 0.76, edgeCol, mainCol);
        }
      } else {
        // ĐÒN 3 (TUYỆT SÁT THẬP TỰ TRẢM): Song Kiếm Bán Nguyệt Đan Chéo Hình Chữ X + Sóng Chấn Động Mặt Đất!
        const headAng1 = drawPixelCrescentSmear(
          sx, sy, fx.facing, baseR, baseThick, 0.86,
          -1.48, 1.16, prog, edgeCol, mainCol, wakeCol, 0.18
        );
        drawPixelCrescentSmear(
          sx + fx.facing * 4, sy + 1, fx.facing, baseR * 0.92, baseThick * 0.72, 0.50,
          1.15, -1.25, Math.min(1, prog * 1.08), '#fffbeb', '#fde047', mainCol, -0.32
        );
        if (prog <= 0.76) {
          drawSwingingPixelBlade(sx, sy, fx.facing, headAng1, baseR + 6, 0.86, '#fffbeb', '#fde047');
        }
        // Vệt sóng kiếm cày xước mặt sàn đá dưới chân
        const gy = (fx.groundY || (sy + 25)) - 1;
        const waveW = Math.floor(baseR * (0.5 + prog * 0.75));
        if (prog < 0.82) {
          px(sx + (fx.facing > 0 ? 4 : -4 - waveW), gy, waveW, 2, mainCol);
          px(sx + (fx.facing > 0 ? 8 : -8 - waveW * 0.7), gy, Math.floor(waveW * 0.7), 1, edgeCol);
        }
      }

      if (fx.age >= fx.maxAge) vfxEffects.splice(i, 1);
    } else if (fx.kind === 'hit_slash_spark') {
      // Vệt Kiếm Chém Trúng Mục Tiêu (Tia sáng X / Chéo sắc lẹm lóe trên thân quái!)
      fx.age++;
      const prog = fx.age / fx.maxAge;
      const sx = fx.x - camX;
      const sy = fx.y;
      const len = (fx.isHeavy ? 18 : 13) * (0.45 + prog * 0.75);
      const thick = prog < 0.45 ? 2.5 : 1.2;
      const col = prog < 0.35 ? '#ffffff' : fx.color;

      drawRadialGlow(sx, sy, 1, fx.isHeavy ? 22 : 14, 'rgba(255, 251, 235, 0.32)');
      pxLine(sx - fx.facing * len, sy - len * 0.85, sx + fx.facing * len, sy + len * 0.85, thick, col);
      if (fx.isHeavy || prog < 0.6) {
        pxLine(sx - fx.facing * len * 0.8, sy + len * 0.75, sx + fx.facing * len * 0.8, sy - len * 0.75, Math.max(1, thick - 0.8), '#ffffff');
      }
      if (fx.age >= fx.maxAge) vfxEffects.splice(i, 1);
    } else if (fx.kind === 'falling_sword') {
      if (fx.delay > 0) {
        fx.delay--;
        continue;
      }
      fx.age++;
      const sx = fx.tx - camX;
      if (fx.age <= fx.fallFrames) {
        const t = fx.age / fx.fallFrames;
        const curY = (fx.ty - 140) + 140 * t;
        const curX = sx - (1 - t) * 28;
        // Vệt đuôi ánh kim trên trời
        pxLine(curX - 8, curY - 26, curX, curY - 4, 2, 'rgba(253, 224, 71, 0.55)');
        // Thân thần kiếm lao chéo cắm xuống
        px(curX - 1, curY - 18, 3, 14, '#fffbeb');
        px(curX - 4, curY - 15, 9, 2, '#d4b06a');
        px(curX - 1, curY - 21, 3, 3, fx.color);
        if (fx.age === fx.fallFrames) {
          spawnParticles(fx.tx, fx.ty - 2, 4, fx.color);
        }
      } else {
        // Thanh kiếm cắm phập xuống nền đá rung nhẹ & tỏa sáng
        const remain = fx.fallFrames + fx.stickFrames - fx.age;
        const shakeX = remain > 14 ? ((fx.age % 2 === 0) ? 1 : -1) : 0;
        px(sx - 6, fx.ty - 1, 12, 2, '#09090f');
        px(sx - 4, fx.ty - 1, 8, 1, fx.color);
        px(sx - 1 + shakeX, fx.ty - 17, 3, 16, '#e2e8f0');
        px(sx + shakeX, fx.ty - 16, 1, 14, '#ffffff');
        px(sx - 5 + shakeX, fx.ty - 14, 11, 2, '#d4b06a');
        px(sx - 1 + shakeX, fx.ty - 19, 3, 3, fx.color);
        if (fx.age >= fx.fallFrames + fx.stickFrames) vfxEffects.splice(i, 1);
      }
    } else if (fx.kind === 'lightning_bolt') {
      fx.age++;
      const sx = fx.tx - camX;
      if (fx.age <= 12) {
        drawRadialGlow(sx, fx.ty - 12, 4, 44, 'rgba(233, 213, 255, 0.38)', 'rgba(192, 132, 252, 0.14)');
        for (let k = 0; k < fx.pts.length - 1; k++) {
          const p0 = fx.pts[k];
          const p1 = fx.pts[k + 1];
          pxLine(p0.x - camX, p0.y, p1.x - camX, p1.y, 4, fx.color);
          pxLine(p0.x - camX, p0.y, p1.x - camX, p1.y, 2, '#ffffff');
          // Tia sét rẽ nhánh phụ
          if (k % 2 === 1) {
            const bx = (p1.x - camX) + (k % 4 === 1 ? 14 : -14);
            pxLine(p1.x - camX, p1.y, bx, p1.y + 14, 1, fx.color);
          }
        }
      }
      // Vòng chấn động điện quang trên mặt đất
      const ringR = 8 + fx.age * 2.2;
      px(sx - ringR, fx.ty - 3, ringR * 2, 1, fx.color);
      px(sx - ringR, fx.ty + 3, ringR * 2, 1, fx.color);
      px(sx - ringR * 0.6, fx.ty - 1, ringR * 1.2, 2, '#ffffff');
      if (fx.age >= fx.maxAge) vfxEffects.splice(i, 1);
    } else if (fx.kind === 'lotus_bloom') {
      fx.age++;
      const sx = fx.x - camX;
      const r = 10 + (fx.age / fx.maxAge) * 28;
      drawRadialGlow(sx, fx.y - 6, 3, r + 14, 'rgba(52, 211, 153, 0.30)');
      for (let pIdx = 0; pIdx < 8; pIdx++) {
        const ang = (pIdx * Math.PI) / 4 + fx.age * 0.06;
        const lx = sx + Math.cos(ang) * r;
        const ly = fx.y + Math.sin(ang) * (r * 0.42);
        px(lx - 3, ly - 2, 6, 4, '#10b981');
        px(lx - 2, ly - 1, 4, 2, '#a7f3d0');
      }
      if (fx.age >= fx.maxAge) vfxEffects.splice(i, 1);
    }
  }
}

function renderWorld() {
  initHiBitGraphics();
  ctx.imageSmoothingEnabled = false;

  ctx.save();
  if (shakeTimer > 0) {
    shakeTimer--;
    const curMag = shakeMag * (shakeTimer / 12 + 0.25);
    const ox = Math.round((Math.random() * 2 - 1) * curMag) * SCALE;
    const oy = Math.round((Math.random() * 2 - 1) * curMag) * SCALE;
    ctx.translate(ox, oy);
    if (shakeTimer === 0) shakeMag = 0;
  }

  // 1. Nền Quần Xứ Hi-Bit Parallax 7 Vùng Đất + Cây Đào Tiên + Đèn Lồng Đá HD-2D
  drawHiBitEnvironment(ctx, SCALE, GW, GH, GROUND_Y, camX, tick, currentZone, Boolean(activeTribulation));

  const st = calcHeroStats();

  // 2. Công trình Kiến Trúc Tiên Giới Động Phủ (5 Công Trình Pixel 16-Bit + Quầng Sáng HD-2D)
  if (currentZone.type === 'hub') {
    for (const stn of HUB_NPC_STATIONS) {
      const sx = Math.floor(stn.x - camX);
      if (sx < -110 || sx > GW + 110) continue;
      const hubCanvas = HIBIT.hub[stn.sprite];
      if (!hubCanvas) continue;
      const hw = hubCanvas.logicalW || hubCanvas.width;
      const hh = hubCanvas.logicalH || hubCanvas.height;
      const isNear = nearStation && nearStation.id === stn.id;

      // Quầng sáng linh khí dưới chân công trình
      drawRadialGlow(sx, stn.y - hh * 0.35, 4, isNear ? 52 : 38, stn.glow || 'rgba(247,226,164,0.22)');

      if (isNear) {
        px(sx - 30, stn.y + 1, 60, 4, 'rgba(247, 226, 164, 0.35)');
        px(sx - 28, stn.y + 2, 56, 2, '#fde047');
      }
      ctx.drawImage(hubCanvas, Math.floor(sx - hw / 2) * SCALE, Math.floor(stn.y - hh + 4) * SCALE, hw * SCALE, hh * SCALE);
      cText(stn.label, sx, stn.y - hh - 4, isNear ? '#fde047' : '#f2efe6', isNear ? 13 : 11.5);
    }
  }

  // 3. Cột lửa Hỏa Lưu Thần Bộ trên mặt đất
  for (const fp of firePillars) {
    const sx = fp.x - camX;
    const flick = (tick % 6 < 3) ? '#fde047' : '#fb923c';
    drawRadialGlow(sx, fp.y - 8, 2, 20, 'rgba(251, 146, 60, 0.32)');
    px(sx - 7, fp.y - 3, 14, 5, '#be123c');
    px(sx - 5, fp.y - 14 - (tick % 5), 10, 13, '#f97316');
    px(sx - 3, fp.y - 18 - (tick % 4), 6, 12, flick);
  }

  // 4. Vòng Đỏ Cảnh Báo Kỹ Năng Boss / Thiên Lôi
  for (const tg of telegraphs) {
    const sx = tg.x - camX;
    const fillRatio = 1 - tg.timer / tg.maxTimer;
    const col = tg.kind === 'lightning' ? '#fde047' : '#fb7185';
    px(sx - tg.r, tg.y - 7, tg.r * 2, 14, 'rgba(225, 29, 72, 0.22)');
    px(sx - tg.r, tg.y - 8, tg.r * 2, 1, col);
    px(sx - tg.r, tg.y + 7, tg.r * 2, 1, col);
    px(sx - tg.r, tg.y - 7, 1, 14, col);
    px(sx + tg.r - 1, tg.y - 7, 1, 14, col);
    const innerR = Math.floor(tg.r * fillRatio);
    px(sx - innerR, tg.y - 5, innerR * 2, 10, tg.kind === 'lightning' ? 'rgba(253, 224, 71, 0.45)' : 'rgba(251, 113, 133, 0.45)');
  }

  // 5. Vật phẩm rơi (Linh Thạch Ngọc Bích, Huyết Châu, Bảo Rương Hoàng Kim tỏa sáng)
  for (const lt of groundLoots) {
    const sx = Math.floor(lt.x - camX);
    const sy = Math.floor(lt.y - lt.z);
    px(sx - 5, lt.y + 1, 10, 2, 'rgba(5, 5, 10, 0.75)');
    if (lt.type === 'stone') {
      drawRadialGlow(sx, sy - 4, 1, 12, 'rgba(52, 211, 153, 0.28)');
      px(sx - 4, sy - 7, 8, 8, '#064e3b');
      px(sx - 3, sy - 6, 6, 6, '#10b981');
      px(sx - 2, sy - 5, 3, 3, '#a7f3d0');
    } else if (lt.type === 'hp_orb') {
      drawRadialGlow(sx, sy - 4, 1, 12, 'rgba(251, 113, 133, 0.30)');
      px(sx - 4, sy - 7, 8, 8, '#881337');
      px(sx - 3, sy - 6, 6, 6, '#f43f5e');
      px(sx - 1, sy - 5, 2, 2, '#ffe4e6');
    } else if (lt.type === 'chest') {
      drawRadialGlow(sx, sy - 6, 2, 22, 'rgba(253, 224, 71, 0.40)');
      px(sx - 8, sy - 11, 16, 12, '#06060a');
      px(sx - 7, sy - 10, 14, 10, '#78350f');
      px(sx - 7, sy - 10, 14, 4, '#d4b06a');
      px(sx - 6, sy - 9, 12, 2, '#fef08a');
      px(sx - 2, sy - 6, 4, 4, '#fffbeb');
    }
  }

  // 6. Sắp xếp chiều sâu 2.5D (Hero + Đạo Lữ + Quái/Cao Thủ)
  const renderList = [{ kind: 'hero', y: player.y }];
  if (st.compInfo) renderList.push({ kind: 'companion', y: companionActor.y });
  for (const m of monsters) renderList.push({ kind: 'monster', y: m.y, m });
  renderList.sort((a, b) => a.y - b.y);

  for (const item of renderList) {
    if (item.kind === 'hero') drawHeroOnMap(st);
    else if (item.kind === 'companion') drawCompanionOnMap(st.compInfo);
    else drawMonsterOnMap(item.m);
  }

  // 7. Hiệu ứng Kỹ năng Hi-Bit HD-2D (Vạn Kiếm Cắm Đất, Cửu Thiên Lôi Pháp, Hoa Sen, Kiếm Quang)
  drawVfxEffects();

  // 8. Đạn Phi Kiếm Khí, Hỏa Long Ba, Đạn Đạo Lữ & Kiếm Khí Địch
  for (const p of projectiles) {
    const sx = Math.floor(p.x - camX);
    if (p.isDragonWave) {
      drawRadialGlow(sx, p.y - 6, 4, 34, 'rgba(251, 113, 133, 0.42)', 'rgba(251, 146, 60, 0.18)');
      const firePack = HIBIT.monsters.qilin_demon?.[Math.floor(tick / 5) % 2];
      if (firePack) {
        const img = p.vx >= 0 ? firePack.right : firePack.left;
        ctx.drawImage(img, (sx - 26) * SCALE, Math.floor(p.y - 30) * SCALE, 52 * SCALE, 40 * SCALE);
      }
      px(sx - 22, p.y - 4, 44, 3, '#fde047');
    } else if (p.isCompanion || p.isPet || !p.fromHero) {
      drawRadialGlow(sx, p.y, 1, 12, 'rgba(247, 226, 164, 0.25)');
      px(sx - 6, p.y - 3, 12, 6, p.color);
      px(sx - 4, p.y - 1, 8, 2, '#ffffff');
    } else {
      drawRadialGlow(sx, p.y, 1, 14, 'rgba(253, 224, 71, 0.28)');
      px(sx - (p.vx >= 0 ? 12 : 2), p.y - 1, 14, 2, p.color);
      drawMatrix(ctx, SCALE, SPR_SWORD_H, sx - 7, p.y - 3, 1.5, p.vx < 0);
    }
  }

  // 9. Hạt tia lửa chiến đấu & Cánh hoa đào / Tàn lửa môi trường bay lơ lửng
  for (let i = particles.length - 1; i >= 0; i--) {
    const pt = particles[i];
    pt.x += pt.vx;
    pt.y += pt.vy;
    pt.life--;
    px(pt.x - camX, pt.y, 2, 2, pt.color);
    if (pt.life <= 0) particles.splice(i, 1);
  }

  drawAmbientWeatherMotes(ctx, SCALE, GW, GH, tick, currentZone);

  // 10. Chữ Sát Thương Bạo Kích & Thông Báo Kỹ Năng
  for (let i = popups.length - 1; i >= 0; i--) {
    const pp = popups[i];
    pp.y += pp.vy;
    pp.life--;
    cText(pp.text, pp.x - camX, pp.y, pp.color, pp.big ? 15 : 12.5);
    if (pp.life <= 0) popups.splice(i, 1);
  }

  ctx.restore();
}

function drawCompanionOnMap(compInfo) {
  const frames = HIBIT.companions[compInfo.id];
  if (!frames) return;
  let frameIdx = Math.floor(tick / 10) % Math.min(2, frames.length);
  if (companionActor.slashFxTimer > 0 && frames.length >= 4) {
    frameIdx = companionActor.slashFxTimer >= 11 ? 2 : 3;
  }
  const frameObj = frames[frameIdx % frames.length];
  const sx = Math.floor(companionActor.x - camX);
  const sy = Math.floor(companionActor.y);
  const bob = Math.floor(Math.sin(tick * 0.14) * 1.5);
  const w = frameObj.w;
  const h = frameObj.h;

  // Bóng đổ & quầng linh khí nhẹ quanh Đạo Lữ
  px(sx - 11, sy - 2, 22, 3, 'rgba(5, 5, 10, 0.72)');
  drawRadialGlow(sx, sy - h * 0.45, 2, 24, 'rgba(247, 226, 164, 0.14)');

  const img = companionActor.facing >= 0 ? frameObj.right : frameObj.left;
  ctx.drawImage(img, Math.floor(sx - w / 2) * SCALE, Math.floor(sy - h + 2 + bob) * SCALE, w * SCALE, h * SCALE);
  cText(compInfo.name.split(' ').slice(-2).join(' '), sx, sy - h - 5, compInfo.color, 11);
}

function drawHeroOnMap(st) {
  const sx = Math.floor(player.x - camX);
  const sy = Math.floor(player.y);
  const inRage = player.rageTimer > 0;

  const stageKey = (inRage || st.realm.major.spriteStage >= 3) ? 3 : (st.realm.major.spriteStage === 2 ? 2 : 1);
  const heroFrames = HIBIT.heroes[stageKey] || HIBIT.heroes[1];
  const isMoving = Math.hypot(player.vx, player.vy) > 0.2;

  // Chọn tư thế Vung Kiếm 3 Đòn Combo sống động:
  // - Khung 2: Dương kiếm cao lấy đà | Khung 3: Bổ mạnh kiếm xuống | Khung 4: Hất kiếm chéo lên / Đâm kết liễu!
  let frameIdx = 0;
  let prevSwingFrameObj = null;
  if (player.slashFxTimer > 0) {
    if (heroFrames.length >= 5) {
      if (player.comboStep === 2) {
        frameIdx = player.slashFxTimer >= 13 ? 3 : 4;
        if (player.slashFxTimer >= 8 && player.slashFxTimer <= 13) prevSwingFrameObj = heroFrames[3];
      } else if (player.comboStep === 3) {
        frameIdx = player.slashFxTimer >= 13 ? 2 : (player.slashFxTimer >= 6 ? 3 : 4);
        if (player.slashFxTimer >= 7 && player.slashFxTimer <= 13) prevSwingFrameObj = heroFrames[2];
      } else {
        frameIdx = player.slashFxTimer >= 13 ? 2 : 3;
        if (player.slashFxTimer >= 8 && player.slashFxTimer <= 13) prevSwingFrameObj = heroFrames[2];
      }
    } else {
      frameIdx = 2;
    }
  } else if (isMoving) {
    frameIdx = Math.floor(tick / 8) % 2;
  } else {
    frameIdx = Math.floor(tick / 24) % 2;
  }
  const frameObj = heroFrames[frameIdx % heroFrames.length];

  const sc = inRage ? 1.18 : 1.0;
  const sprW = Math.round(frameObj.w * sc);
  const sprH = Math.round(frameObj.h * sc);
  const bob = isMoving ? 0 : Math.floor(Math.sin(tick * 0.1) * 1.5);

  // Tàn ảnh Hi-Bit mờ ảo khi Ngự Kiếm Lướt!
  if (player.afterimages.length > 0) {
    ctx.save();
    for (const ai of player.afterimages) {
      ctx.globalAlpha = Math.min(0.38, ai.life * 0.04);
      const aiImg = ai.facing >= 0 ? frameObj.flashRight : frameObj.flashLeft;
      ctx.drawImage(aiImg, Math.floor(ai.x - camX - sprW / 2) * SCALE, Math.floor(ai.y - sprH + 2) * SCALE, sprW * SCALE, sprH * SCALE);
    }
    ctx.restore();
  }

  // Bóng đổ mềm dưới chân nhân vật
  px(sx - (inRage ? 16 : 13), sy - 2, inRage ? 32 : 26, 4, 'rgba(5, 5, 10, 0.78)');

  // Quầng sáng HD-2D hộ thể quanh nhân vật (Rực lửa Hoàng Kim khi Biến Hình Hóa Thần!)
  drawRadialGlow(
    sx,
    sy - sprH * 0.48,
    4,
    inRage ? 48 : 28,
    inRage ? 'rgba(253, 224, 71, 0.38)' : 'rgba(247, 226, 164, 0.16)',
    inRage ? 'rgba(251, 146, 60, 0.16)' : 'rgba(0,0,0,0)'
  );

  // Pháp Luân Hỏa Kim chữ [Z] xoay tròn rực cháy sau lưng khi Biến Hình Hóa Thần (bản Gemini hero_3 đã vẽ sẵn Pháp Luân chữ Z!)
  if (inRage && !HIBIT.geminiLoaded) {
    const wheelR = 23 + Math.sin(tick * 0.15) * 2;
    const wy = sy - 25;
    for (let k = 0; k < 12; k++) {
      const ang = tick * 0.08 + (k * Math.PI) / 6;
      const wx = sx + Math.cos(ang) * wheelR;
      const wyy = wy + Math.sin(ang) * wheelR;
      px(wx - 1.5, wyy - 1.5, 3, 3, k % 2 === 0 ? '#fde047' : '#f97316');
    }
  }

  // Phi kiếm hộ thể bay lượn quanh người (giữ thoáng cho tạo hình Pixel 16-Bit mới vốn đã có kiếm trận & thần kiếm!)
  const maxSwords = HIBIT.geminiLoaded
    ? (inRage ? 3 : (stageKey === 1 ? Math.min(2, st.swordCount) : 0))
    : Math.min(6, st.swordCount);
  for (let i = 0; i < maxSwords; i++) {
    const ang = tick * (inRage ? 0.11 : 0.06) + i * ((Math.PI * 2) / Math.max(1, maxSwords));
    const ox = sx + Math.cos(ang) * (inRage ? 35 : 28) - 2;
    const oy = sy - 28 + Math.sin(ang) * 10 - 6;
    drawMatrix(ctx, SCALE, SPR_SWORD_V, ox, oy, 1.2);
  }

  // Dư ảnh lưỡi kiếm khi đang vung chém tốc độ cao
  if (prevSwingFrameObj) {
    ctx.save();
    ctx.globalAlpha = 0.28;
    const ghostImg = player.facing >= 0 ? prevSwingFrameObj.flashRight : prevSwingFrameObj.flashLeft;
    ctx.drawImage(ghostImg, Math.floor(sx - sprW / 2 - player.facing * 2) * SCALE, Math.floor(sy - sprH + 2) * SCALE, sprW * SCALE, sprH * SCALE);
    ctx.restore();
  }

  // Vẽ Sprite Nhân Vật Pixel 16-Bit (Kèm Hit-Flash trắng khi trúng đòn)
  const flash = player.hurtTimer > 3;
  const heroImg = player.facing >= 0
    ? (flash ? frameObj.flashRight : frameObj.right)
    : (flash ? frameObj.flashLeft : frameObj.left);
  ctx.drawImage(heroImg, Math.floor(sx - sprW / 2) * SCALE, Math.floor(sy - sprH + 2 + bob) * SCALE, sprW * SCALE, sprH * SCALE);

  // Linh Thú Pixel 16-Bit bay hộ chủ
  if (st.petInfo && HIBIT.pets[st.petInfo.id]) {
    const petPack = HIBIT.pets[st.petInfo.id];
    const pxPet = Math.floor(sx - player.facing * 32);
    const pyPet = Math.floor(sy - petPack.h - 14 + Math.sin(tick * 0.12) * 3);
    const petImg = player.facing >= 0 ? petPack.right : petPack.left;
    ctx.drawImage(petImg, Math.floor(pxPet - petPack.w / 2) * SCALE, pyPet * SCALE, petPack.w * SCALE, petPack.h * SCALE);
  }

  // Thanh Máu sắc nét trên đầu Nhân Vật
  px(sx - 16, sy - sprH - 8, 32, 5, '#06060a');
  px(sx - 15, sy - sprH - 7, 30, 3, '#1e293b');
  const hpPct = Math.max(0, player.hp / Math.max(1, player.maxHp));
  px(sx - 15, sy - sprH - 7, Math.ceil(30 * hpPct), 3, inRage ? '#fde047' : '#10b981');

  // DANH HIỆU PHÁT SÁNG ĐOẠT ĐƯỢC TỪ LÔI ĐÀI 1V1 TRÊN ĐẦU NHÂN VẬT!
  if (inRage) {
    cText(`🔥 HÓA THẦN (${Math.ceil(player.rageTimer / 60)}s)`, sx, sy - sprH - 16, '#fde047', 12);
  } else if (st.titleObj) {
    const glow = (Math.floor(tick / 15) % 2 === 0) ? st.titleObj.titleColor : '#fff9db';
    cText(`« ${st.titleObj.title} »`, sx, sy - sprH - 16, glow, 11.5);
  }
}

function drawMonsterOnMap(m) {
  const sx = Math.floor(m.x - camX);
  if (sx < -120 || sx > GW + 120) return;

  const frames = m.isRival
    ? (HIBIT.rivals[m.spriteKey] || HIBIT.rivals.rival_crimson)
    : (HIBIT.monsters[m.spriteKey] || HIBIT.monsters.wolf);
  if (!frames) return;

  let animIdx = Math.floor((tick + Math.floor(m.x)) / 13) % Math.min(2, frames.length);
  if (m.slashFxTimer > 0 && frames.length >= 4) {
    animIdx = m.slashFxTimer >= 12 ? 2 : 3;
  }
  const frameObj = frames[animIdx];
  const sc = m.scale || 1.0;
  const sprW = Math.round(frameObj.w * sc);
  const sprH = Math.round(frameObj.h * sc);
  const yOff = Math.round((frameObj.yOffset || 0) * sc);
  const stepBob = m.stunTimer > 0 ? 0 : (animIdx % 2) * 1.5;

  // Tàn ảnh lướt kiếm của Cao Thủ Lôi Đài
  if (m.afterimages && m.afterimages.length > 0) {
    ctx.save();
    for (const ai of m.afterimages) {
      ctx.globalAlpha = Math.min(0.35, ai.life * 0.04);
      const aiImg = m.facing >= 0 ? frameObj.flashRight : frameObj.flashLeft;
      ctx.drawImage(aiImg, Math.floor(ai.x - camX - sprW / 2) * SCALE, Math.floor(ai.y - sprH + 2 + yOff) * SCALE, sprW * SCALE, sprH * SCALE);
    }
    ctx.restore();
  }

  // Bóng đổ & Hào quang Boss / Cao Thủ Lôi Đài
  px(sx - Math.floor(sprW * 0.34), m.y - 2, Math.floor(sprW * 0.68), 4, 'rgba(5, 5, 10, 0.78)');
  if (m.isBoss) {
    drawRadialGlow(sx, m.y - sprH * 0.45 + yOff, 4, Math.max(34, sprW * 0.62), m.isRival ? 'rgba(251, 113, 133, 0.25)' : 'rgba(225, 29, 72, 0.26)');
  }

  // Hit-Flash trắng chuẩn Arcade khi bị chém trúng!
  const flash = m.hurtTimer > 3;
  const mobImg = m.facing >= 0
    ? (flash ? frameObj.flashRight : frameObj.right)
    : (flash ? frameObj.flashLeft : frameObj.left);

  ctx.drawImage(mobImg, Math.floor(sx - sprW / 2) * SCALE, Math.floor(m.y - sprH + 3 + stepBob + yOff) * SCALE, sprW * SCALE, sprH * SCALE);

  // Thanh máu Quái / Boss sắc nét
  const barTopY = Math.max(18, m.y - sprH - 7 + yOff);
  const barW = m.isBoss ? 58 : 30;
  px(sx - barW / 2, barTopY, barW, 5, '#06060a');
  px(sx - barW / 2 + 1, barTopY + 1, barW - 2, 3, '#1f1218');
  const pct = Math.max(0, m.hp / Math.max(1, m.maxHp));
  px(sx - barW / 2 + 1, barTopY + 1, Math.ceil((barW - 2) * pct), 3, m.isBoss ? '#fb7185' : '#e11d48');

  if (m.stunTimer > 0) {
    cText('⚡ CHOÁNG', sx, barTopY - 7, '#e9d5ff', 11);
  } else if (m.isRival) {
    cText(`${m.name}`, sx, barTopY - 7, m.titleColor || '#fda4af', 12);
  } else if (m.isBoss) {
    cText(m.name, sx, barTopY - 7, '#fde047', 12.5);
  }
}

// ============================================================================
// VÒNG LẶP KHÓA XUNG NHỊP CHUẨN 60HZ (KHÔNG BỊ CHẠY NHANH TRÊN MÀN HÌNH 120/144/240HZ)
// ============================================================================
const FIXED_STEP_MS = 1000 / 60;
let lastFrameAt = performance.now();
let simAccumMs = 0;
let lastSec = performance.now();
let encounterTimer = 50;
let activeEncounter = null;

function getSpeedLabel(spd) {
  if (spd <= 0.82) return '🐢 Thư thái (0.8x)';
  if (spd >= 1.2) return '⚡ Nhanh (1.25x)';
  return '⚖ Vừa phải (1.0x)';
}

function mainLoop(now) {
  const rawDt = Math.min(80, Math.max(0, now - lastFrameAt));
  lastFrameAt = now;
  const spdMul = state.gameSpeed || 1.0;
  simAccumMs += rawDt * spdMul;

  if (now - lastSec >= 1000) {
    const dt = Math.min(10, Math.floor((now - lastSec) / 1000));
    lastSec += dt * 1000;
    const st = calcHeroStats();
    state.exp += st.qiPerSec * dt;

    if (currentZone.type === 'hub' && !activeTribulation && player.hp < player.maxHp) {
      player.hp = Math.min(player.maxHp, player.hp + Math.floor(player.maxHp * 0.12));
    }

    encounterTimer -= dt;
    if (encounterTimer <= 0 && !activeEncounter) {
      encounterTimer = 58;
      activeEncounter = RANDOM_ENCOUNTERS[Math.floor(Math.random() * RANDOM_ENCOUNTERS.length)];
      document.getElementById('btn-encounter').classList.remove('hidden');
    }

    refreshHUD();
    saveState();
  }

  let stepped = false;
  let guard = 0;
  while (simAccumMs >= FIXED_STEP_MS && guard < 3) {
    simAccumMs -= FIXED_STEP_MS;
    guard++;
    tick++;
    stepWorld();
    stepped = true;
  }

  if (stepped || tick === 0) {
    if (tick === 0) tick = 1;
    renderWorld();
    syncActionCooldownUI();
  }

  requestAnimationFrame(mainLoop);
}

function toast(msg) {
  const el = document.getElementById('toast-banner');
  el.textContent = msg;
  el.classList.remove('opacity-0');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.add('opacity-0'), 3400);
}

function populateStaticIcons() {
  document.querySelectorAll('[data-picon]').forEach((img) => {
    img.src = getPixelIconDataUrl(img.getAttribute('data-picon'), 3);
  });
}

function updateZoneHeaderUI() {
  document.getElementById('zone-title').textContent = currentZone.name;
  const sub = document.getElementById('zone-progress');
  if (currentZone.type === 'hub') {
    sub.textContent = 'Dạo công trình hoặc bấm Đi Săn';
  } else if (currentZone.type === 'dungeon') {
    sub.textContent = currentZone.bossSpawned ? '🔥 Hạ Thủ Lĩnh Bí Cảnh!' : `Yêu thú: ${currentZone.killsDone}/${currentZone.killsGoal}`;
  } else if (currentZone.type === 'tower') {
    sub.textContent = currentZone.bossSpawned ? '🔥 Hạ Tháp Chủ!' : `Quét yêu vệ tầng ${currentZone.id}`;
  } else if (currentZone.type === 'void') {
    sub.textContent = `Chọn Thẻ Cơ Duyên • Quái còn: ${monsters.length}`;
  } else if (currentZone.type === 'duel') {
    sub.textContent = '⚔ Tỷ thí 1v1 đoạt Danh Hiệu Phát Sáng!';
  } else {
    sub.textContent = '🔥 Né vòng đỏ & tiêu diệt Hắc Long!';
  }
  document.getElementById('btn-return-hub').classList.toggle('hidden', currentZone.type === 'hub');
}

function renderRogueCardsStrip() {
  const strip = document.getElementById('rogue-cards-strip');
  if (!strip) return;
  if (!voidRun || currentZone.type !== 'void') {
    strip.classList.add('hidden');
    strip.innerHTML = '';
    return;
  }
  const entries = Object.entries(voidRun.cards);
  if (entries.length === 0) {
    strip.classList.add('hidden');
    return;
  }
  strip.classList.remove('hidden');
  strip.innerHTML = entries.map(([cid, lv]) => {
    const c = ROGUELIKE_CARDS.find((x) => x.id === cid);
    return `<span class="px-1.5 py-0.5 bg-[#161224] border border-[#c084fc] text-[10px] font-bold" style="color:${c.color}">${c.name} x${lv}</span>`;
  }).join('');
}

function syncInteractButton() {
  const btn = document.getElementById('btn-interact');
  if (nearStation && currentZone.type === 'hub') {
    btn.classList.remove('hidden');
    btn.textContent = `👆 [E] ${nearStation.actionText}`;
  } else {
    btn.classList.add('hidden');
  }
}

function triggerInteract() {
  if (!nearStation) return;
  if (nearStation.id === 'trib') startActionTribulation();
  else if (nearStation.id === 'abode') openAbodeModal('herb');
  else if (nearStation.id === 'sect') openQuestGiftModal();
  else if (nearStation.id === 'duel') openDuelModal();
  else if (nearStation.id === 'portal') openMapSelectModal();
}

function syncActionCooldownUI() {
  const dashVeil = document.getElementById('veil-dash');
  const dashCdEl = document.getElementById('cd-dash');
  if (dashVeil && dashCdEl) {
    if (player.dashCooldown > 0) {
      dashVeil.classList.remove('hidden');
      dashCdEl.textContent = `${(player.dashCooldown / 60).toFixed(1)}s`;
    } else {
      dashVeil.classList.add('hidden');
    }
  }

  // Nút NỘ HÓA THẦN [R]
  const rageBtn = document.getElementById('btn-rage');
  const rageVeil = document.getElementById('veil-rage');
  const rageLbl = document.getElementById('cd-rage');
  if (rageBtn && rageVeil && rageLbl) {
    if (player.rageTimer > 0) {
      rageVeil.classList.add('hidden');
      rageBtn.classList.add('pulse-gold');
    } else if (player.rage >= 100) {
      rageVeil.classList.add('hidden');
      rageBtn.classList.add('pulse-gold');
    } else {
      rageBtn.classList.remove('pulse-gold');
      rageVeil.classList.remove('hidden');
      rageLbl.textContent = `${Math.floor(player.rage)}%`;
    }
  }

  ['sword_rain', 'thunder_palm', 'lotus_heal', 'crimson_flame'].forEach((id) => {
    const veil = document.getElementById('veil-' + id);
    const el = document.getElementById('cd-' + id);
    if (!veil || !el) return;
    const lv = state.skills[id] || 0;
    if (lv <= 0) {
      veil.classList.remove('hidden');
      el.textContent = '🔒';
      return;
    }
    const cd = player.skillCds[id] || 0;
    if (cd > 0) {
      veil.classList.remove('hidden');
      el.textContent = `${(cd / 60).toFixed(1)}s`;
    } else {
      veil.classList.add('hidden');
    }
  });
}

function refreshHUD() {
  const st = calcHeroStats();
  document.getElementById('hud-realm').textContent = st.realm.fullName;
  document.getElementById('hud-path').textContent = st.pathInfo.name;
  document.getElementById('hud-path').style.color = st.pathInfo.color;
  document.getElementById('hud-power').textContent = fmtNum(st.combatPower);
  document.getElementById('hud-stones').textContent = fmtNum(state.stones);
  document.getElementById('hud-jade').textContent = fmtNum(state.jade);

  const pct = Math.min(100, Math.floor((state.exp / st.realm.maxExp) * 100));
  document.getElementById('hud-exp-bar').style.width = pct + '%';
  document.getElementById('hud-exp-text').textContent = `Tu vi: ${fmtNum(state.exp)}/${fmtNum(st.realm.maxExp)} (${pct}%)`;

  const hpPct = Math.min(100, Math.floor((player.hp / Math.max(1, player.maxHp)) * 100));
  document.getElementById('hud-hp-bar').style.width = hpPct + '%';
  document.getElementById('hud-hp-text').textContent = `HP: ${fmtNum(player.hp)}/${fmtNum(player.maxHp)}`;

  const btnBreak = document.getElementById('btn-top-trib');
  const ready = state.exp >= st.realm.maxExp && state.levelIndex < 39;
  btnBreak.classList.toggle('pulse-gold', ready);
  btnBreak.textContent = ready ? '⚡ ĐỘ KIẾP NGAY!' : `⚡ Độ Kiếp (${pct}%)`;

  const herbReady = state.plots.some((p) => p.herbId && Date.now() >= p.readyAt);
  document.getElementById('dot-abode')?.classList.toggle('hidden', !herbReady);

  const qReady = QUEST_LIST.some((q) => !state.claimedQuests.includes(q.id) && q.check(state));
  document.getElementById('dot-quest')?.classList.toggle('hidden', !qReady);

  const verEl = document.getElementById('lbl-ver-badge');
  if (verEl) verEl.textContent = 'v' + WEB_VERSION;

  const heroAv = document.getElementById('hud-hero-avatar');
  if (heroAv && HIBIT.geminiLoaded) {
    const stg = (player.rageTimer > 0 || st.realm.major.spriteStage >= 3) ? 3 : (st.realm.major.spriteStage === 2 ? 2 : 1);
    const avUrl = getHiBitPortraitUrl('hero', stg);
    if (avUrl && heroAv.getAttribute('data-stage') !== String(stg)) {
      heroAv.src = avUrl;
      heroAv.setAttribute('data-stage', String(stg));
    }
  }

  const autoBtn = document.getElementById('btn-autopilot');
  autoBtn.textContent = state.autoPilot ? '🤖 Tự đánh: BẬT' : '🤖 Tự đánh: TẮT';
  autoBtn.classList.toggle('border-[#34d399]', state.autoPilot);
}

// ============================================================================
// HỆ THỐNG MODAL MỞ RỘNG (THẺ CƠ DUYÊN ROGUELIKE, ĐẠO LỮ, LÔI ĐÀI 1V1 & BẢN ĐỒ)
// ============================================================================
let furnaceAnimId = null;
let heroDollAnimId = null;
let heroSelectedRef = null; // { source: 'equip', slot: 'weapon' } | { source: 'bag', uid: '...' }
let heroShowTitlesDrawer = false;

function createRandomEquip(maxTier = 1, forceZ = false) {
  const slotObj = EQUIP_SLOTS[Math.floor(Math.random() * EQUIP_SLOTS.length)];
  let rarity = 0;
  if (forceZ) rarity = 3;
  else {
    const r = Math.random();
    if (maxTier >= 3 && r < 0.24) rarity = 3;
    else if (maxTier >= 2 && r < 0.48) rarity = 2;
    else if (maxTier >= 1 && r < 0.75) rarity = 1;
  }
  const realmLv = Math.max(1, state.levelIndex + 1);
  const baseVal = Math.floor((20 + realmLv * 12) * RARITIES[rarity].mul * (0.9 + Math.random() * 0.25));
  return {
    uid: 'eq_' + Date.now() + '_' + Math.floor(Math.random() * 9999),
    slot: slotObj.id,
    name: ITEM_NAMES[slotObj.id][rarity],
    rarity,
    level: realmLv,
    enh: 0,
    baseVal
  };
}

function openModal(title, builder, lockClose = false) {
  sfx.playUiClick();
  cancelAnimationFrame(furnaceAnimId);
  cancelAnimationFrame(heroDollAnimId);
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-close').classList.toggle('hidden', lockClose);
  const body = document.getElementById('modal-body');
  body.innerHTML = '';
  builder(body);
  document.getElementById('modal-overlay').classList.remove('hidden');
  document.getElementById('modal-overlay').dataset.locked = lockClose ? '1' : '0';
}

function closeModal() {
  cancelAnimationFrame(furnaceAnimId);
  cancelAnimationFrame(heroDollAnimId);
  document.getElementById('modal-overlay').classList.add('hidden');
  document.getElementById('modal-overlay').dataset.locked = '0';
}

// MODAL CHỌN 1 TRONG 3 THẺ CƠ DUYÊN HƯ KHÔNG (ROGUELIKE)
function openRogueCardModal() {
  if (!voidRun) return;
  voidRun.choosingCard = true;
  const shuffled = [...ROGUELIKE_CARDS].sort(() => Math.random() - 0.5).slice(0, 3);

  openModal(`🌌 CƠ DUYÊN HƯ KHÔNG • PHÒNG ${voidRun.room}/10 (CHỌN 1 THẦN THÔNG)`, (body) => {
    const cardsHtml = shuffled.map((c) => {
      const curLv = voidRun.cards[c.id] || 0;
      return `
        <button data-pick-rogue="${c.id}" class="pixel-slot p-3 flex flex-col items-center text-center gap-2 hover:border-[#fff7d6] transition cursor-pointer" style="border-color:${c.color}">
          <img src="${getPixelIconDataUrl(c.icon, 3)}" class="w-12 h-12 border-2 border-[#8a682d] bg-[#0b0b10] p-1" />
          <div class="font-black text-xs sm:text-sm" style="color:${c.color}">${c.name}</div>
          <div class="px-2 py-0.5 bg-black/60 text-[10.5px] text-[#fde047] font-bold">Cấp ${curLv} → Cấp ${curLv + 1}</div>
          <div class="text-xs text-[#e4e4e7] leading-snug">${c.desc}</div>
        </button>
      `;
    }).join('');

    body.innerHTML = `
      <div class="space-y-3">
        <div class="text-xs text-center text-[#d4d4d8]">Thần thông cộng dồn xuyên suốt 10 phòng Hư Không! Hãy chọn 1 thẻ phù hợp với lối đánh của bạn:</div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">${cardsHtml}</div>
      </div>
    `;

    body.querySelectorAll('[data-pick-rogue]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cid = btn.getAttribute('data-pick-rogue');
        voidRun.cards[cid] = (voidRun.cards[cid] || 0) + 1;
        voidRun.choosingCard = false;
        sfx.playCardPick();
        if (cid === 'jade_shield') {
          player.maxHp = calcHeroStats().maxHp;
          player.hp = player.maxHp;
        }
        const picked = ROGUELIKE_CARDS.find((x) => x.id === cid);
        toast(`✨ Lĩnh ngộ [${picked.name} Cấp ${voidRun.cards[cid]}]!`);
        closeModal();
        renderRogueCardsStrip();
        refreshHUD();
      });
    });
  }, true);
}

// ============================================================================
// CÁC CỬA SỔ TÍNH NĂNG PHÂN TAB TRỰC QUAN, RÕ RÀNG, DỄ NHÌN
// ============================================================================

function calcItemVal(item) {
  if (!item) return 0;
  return Math.floor(item.baseVal * (1 + (item.enh || 0) * 0.18));
}

function formatItemStatDesc(item) {
  if (!item) return '';
  const slotObj = EQUIP_SLOTS.find((s) => s.id === item.slot);
  const v = calcItemVal(item);
  if (!slotObj || slotObj.statType === 'atk') return `⚔ Công kích +${fmtNum(v)}`;
  if (slotObj.statType === 'hp') return `❤ Sinh lực +${fmtNum(v * 7)}`;
  if (slotObj.statType === 'def') return `🛡 Phòng thủ +${fmtNum(Math.floor(v * 0.7))}`;
  return `⚔ Công +${fmtNum(v)} • ❤ Máu +${fmtNum(v * 6)} • 🛡 Thủ +${fmtNum(Math.floor(v * 0.6))}`;
}

function calcItemSellStone(item) {
  if (!item) return 0;
  return Math.floor(25 * (item.rarity + 1) * Math.max(1, item.level * 0.5));
}

// 1. GIAO DIỆN NHÂN VẬT CHUẨN RPG ĐƠN GIẢN & TRỰC QUAN (BỆ NHÂN VẬT 6 Ô QUANH NGƯỜI + LƯỚI TÚI ĐỒ Ô VUÔNG)
function openHeroModal(viewMode = 'main') {
  if (viewMode === 'titles') heroShowTitlesDrawer = true;
  else if (viewMode === 'equip') heroShowTitlesDrawer = false;

  openModal('⚔ NHÂN VẬT • TRANG BỊ & HÀNH TRANG RPG', (body) => {
    const st = calcHeroStats();

    // Đảm bảo luôn có 1 ô đang được chọn để khung Chi Tiết hiển thị trực quan
    const isValidSelection = () => {
      if (!heroSelectedRef) return false;
      if (heroSelectedRef.source === 'bag') {
        return state.bag.some((x) => x.uid === heroSelectedRef.uid);
      }
      return EQUIP_SLOTS.some((s) => s.id === heroSelectedRef.slot);
    };

    if (!isValidSelection()) {
      const upgradeBagItem = state.bag.find((it) => calcItemVal(it) > calcItemVal(state.equipped[it.slot]));
      if (upgradeBagItem) {
        heroSelectedRef = { source: 'bag', uid: upgradeBagItem.uid };
      } else if (state.bag.length > 0) {
        heroSelectedRef = { source: 'bag', uid: state.bag[0].uid };
      } else {
        const firstEq = EQUIP_SLOTS.find((s) => state.equipped[s.id]);
        heroSelectedRef = { source: 'equip', slot: firstEq ? firstEq.id : 'weapon' };
      }
    }

    const renderEquipBox = (slotId) => {
      const sl = EQUIP_SLOTS.find((s) => s.id === slotId);
      const item = state.equipped[slotId];
      const rar = item ? RARITIES[item.rarity] : null;
      const selected = heroSelectedRef?.source === 'equip' && heroSelectedRef?.slot === slotId;
      const shortSlot = sl.name.replace('Bản Mệnh', 'B.Mệnh');
      const hasBetterInBag = state.bag.some((b) => b.slot === slotId && calcItemVal(b) > calcItemVal(item));

      return `
        <button type="button" data-sel-eq="${slotId}" class="rpg-equip-box ${selected ? 'is-selected' : ''}" style="border-color:${rar ? rar.color : '#473c29'}">
          ${item && (item.enh || 0) > 0 ? `<span class="rpg-enh-tag">+${item.enh}</span>` : ''}
          ${hasBetterInBag ? `<span class="rpg-up-badge" title="Trong túi có đồ mạnh hơn!">▲</span>` : ''}
          <img src="${getPixelIconDataUrl(sl.icon, 3)}" class="w-8 h-8 ${item ? '' : 'opacity-30'}" />
          <span class="rpg-slot-caption" style="color:${rar ? rar.color : '#71717a'}">${item ? `+${calcItemVal(item)}` : shortSlot}</span>
        </button>
      `;
    };

    const leftSlotsHtml = ['weapon', 'armor', 'amulet'].map(renderEquipBox).join('');
    const rightSlotsHtml = ['ring', 'seal', 'relic'].map(renderEquipBox).join('');

    // Các nút chọn Nhánh Tu Luyện 1 chạm gọn gàng ngay dưới chân nhân vật
    const pathPillsHtml = Object.values(CULTIVATION_PATHS).map((p) => {
      const active = state.path === p.id;
      const shortName = p.name.split(' ')[0] + ' ' + p.name.split(' ')[1];
      return `
        <button type="button" data-pick-path="${p.id}" class="${active ? 'pixel-btn-gold' : 'pixel-btn'} flex-1 py-1 px-1.5 text-[11px] truncate" title="${p.desc}">
          ${active ? '★ ' : ''}${shortName}
        </button>
      `;
    }).join('');

    // Lưới Túi Đồ Ô Vuông RPG (Tối thiểu 18 ô = 3 hàng x 6 cột, tự mở rộng đến 36 ô)
    const totalCells = Math.max(18, Math.min(36, Math.ceil((state.bag.length + 1) / 6) * 6));
    let bagCellsHtml = '';
    for (let i = 0; i < totalCells; i++) {
      const it = state.bag[i];
      if (it) {
        const rar = RARITIES[it.rarity];
        const slotMeta = EQUIP_SLOTS.find((s) => s.id === it.slot);
        const curEq = state.equipped[it.slot];
        const isUpgrade = calcItemVal(it) > calcItemVal(curEq);
        const selected = heroSelectedRef?.source === 'bag' && heroSelectedRef?.uid === it.uid;
        bagCellsHtml += `
          <button type="button" data-sel-bag="${it.uid}" class="rpg-bag-cell ${selected ? 'is-selected' : ''}" style="border-color:${rar.color}">
            ${(it.enh || 0) > 0 ? `<span class="rpg-enh-tag">+${it.enh}</span>` : ''}
            ${isUpgrade ? `<span class="rpg-up-badge">▲</span>` : ''}
            <img src="${getPixelIconDataUrl(slotMeta ? slotMeta.icon : 'weapon', 3)}" class="w-8 h-8" />
          </button>
        `;
      } else {
        bagCellsHtml += `<div class="rpg-bag-cell is-empty"></div>`;
      }
    }

    // Khung Chi Tiết Vật Phẩm Đang Chọn (Ở dưới Lưới Túi Đồ)
    let inspectorHtml = '';
    if (heroSelectedRef?.source === 'bag') {
      const it = state.bag.find((x) => x.uid === heroSelectedRef.uid);
      if (it) {
        const rar = RARITIES[it.rarity];
        const slotMeta = EQUIP_SLOTS.find((s) => s.id === it.slot);
        const curEq = state.equipped[it.slot];
        const diff = calcItemVal(it) - calcItemVal(curEq);
        const diffBadge = !curEq
          ? `<span class="text-[#6ee7b7] font-bold">✦ Ô ${slotMeta.name} đang trống</span>`
          : (diff > 0
              ? `<span class="text-[#34d399] font-extrabold">▲ Mạnh hơn đang mặc (+${fmtNum(diff)})</span>`
              : (diff < 0
                  ? `<span class="text-[#a1a1aa]">▼ Yếu hơn đang mặc (${fmtNum(diff)})</span>`
                  : `<span class="text-[#fde047]">═ Ngang bằng món đang mặc</span>`));

        inspectorHtml = `
          <div class="pixel-slot p-2.5 border-[#d4b06a] flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5">
            <div class="flex items-center gap-2.5 min-w-0">
              <img src="${getPixelIconDataUrl(slotMeta ? slotMeta.icon : 'weapon', 3)}" class="w-10 h-10 border-2 bg-[#090910] p-1 shrink-0" style="border-color:${rar.color}" />
              <div class="min-w-0">
                <div class="text-xs font-black truncate" style="color:${rar.color}">[${rar.name}] ${it.name}${(it.enh || 0) > 0 ? ` +${it.enh}` : ''}</div>
                <div class="text-[11px] text-[#f2efe6] font-bold">${slotMeta ? slotMeta.name : it.slot} • ${formatItemStatDesc(it)}</div>
                <div class="text-[10.5px]">${diffBadge}</div>
              </div>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
              <button type="button" data-equip-uid="${it.uid}" class="pixel-btn-gold px-3.5 py-1.5 text-xs">🗡 Mặc Ngay</button>
              <button type="button" data-sell-uid="${it.uid}" class="pixel-btn px-2.5 py-1.5 text-xs text-[#fda4af]">♻ Tách (+${fmtNum(calcItemSellStone(it))})</button>
            </div>
          </div>
        `;
      }
    } else if (heroSelectedRef?.source === 'equip') {
      const slotId = heroSelectedRef.slot;
      const sl = EQUIP_SLOTS.find((s) => s.id === slotId);
      const item = state.equipped[slotId];
      if (item) {
        const rar = RARITIES[item.rarity];
        const curEnh = item.enh || 0;
        const enhCost = Math.floor(45 * Math.pow(1.45, curEnh));
        inspectorHtml = `
          <div class="pixel-slot p-2.5 border-[#f7e2a4] flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5">
            <div class="flex items-center gap-2.5 min-w-0">
              <img src="${getPixelIconDataUrl(sl.icon, 3)}" class="w-10 h-10 border-2 bg-[#090910] p-1 shrink-0" style="border-color:${rar.color}" />
              <div class="min-w-0">
                <div class="text-xs font-black truncate" style="color:${rar.color}">[Đang mặc] ${item.name} +${curEnh}</div>
                <div class="text-[11px] text-[#f2efe6] font-bold">${sl.name} • ${formatItemStatDesc(item)}</div>
                <div class="text-[10.5px] text-[#a1a1aa]">${curEnh >= 15 ? '★ Đã đạt cấp Cường Hóa tối đa (+15)' : 'Cường hóa tăng thêm +18% hiệu lực gốc mỗi cấp'}</div>
              </div>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
              ${curEnh < 15 ? `<button type="button" data-enh-slot="${slotId}" class="pixel-btn-gold px-3 py-1.5 text-xs">⬆ +Cấp (${fmtNum(enhCost)} Đá)</button>` : ''}
              <button type="button" data-unequip-slot="${slotId}" class="pixel-btn px-2.5 py-1.5 text-xs text-[#cbd5e1]">Tháo</button>
            </div>
          </div>
        `;
      } else {
        const matchInBag = state.bag
          .filter((b) => b.slot === slotId)
          .sort((a, b) => calcItemVal(b) - calcItemVal(a))[0];
        inspectorHtml = `
          <div class="pixel-slot p-2.5 flex items-center justify-between gap-2">
            <div class="flex items-center gap-2.5">
              <img src="${getPixelIconDataUrl(sl.icon, 3)}" class="w-9 h-9 opacity-45 border border-[#524329] bg-[#090910] p-1" />
              <div>
                <div class="text-xs font-extrabold text-[#d4b06a]">Ô [${sl.name}] hiện đang trống</div>
                <div class="text-[11px] text-[#a1a1aa]">${matchInBag ? `Trong túi có ${matchInBag.name} phù hợp để mặc ngay!` : 'Đi săn quái hoặc qua Khí Đỉnh để rèn thêm Pháp Bảo.'}</div>
              </div>
            </div>
            ${matchInBag
              ? `<button type="button" data-equip-uid="${matchInBag.uid}" class="pixel-btn-gold px-3 py-1.5 text-xs shrink-0">🗡 Mặc ${matchInBag.name}</button>`
              : `<button type="button" id="btn-goto-forge" class="pixel-btn px-3 py-1.5 text-xs text-[#f7e2a4] shrink-0">⚒ Đúc Đồ</button>`}
          </div>
        `;
      }
    }

    // Ngăn chọn Danh Hiệu gọn nhẹ khi người chơi bấm nút Danh Hiệu
    const titlesDrawerHtml = heroShowTitlesDrawer ? `
      <div class="pixel-slot p-2.5 mt-2 space-y-1.5 border-[#f7e2a4]">
        <div class="flex items-center justify-between">
          <span class="text-xs font-black text-[#f7e2a4]">👑 CHỌN DANH HIỆU LÔI ĐÀI TREO TRÊN ĐẦU:</span>
          <button type="button" id="btn-close-titles" class="pixel-btn px-2 py-0.5 text-[10.5px]">Thu gọn ▲</button>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
          ${DUEL_RIVALS.map((r) => {
            const unlocked = state.duelClearedRank >= r.rank;
            const wearing = state.equippedTitleRank === r.rank;
            return `
              <div class="bg-black/50 border border-[#524329] px-2 py-1.5 flex items-center justify-between gap-2 ${!unlocked ? 'opacity-50' : ''}">
                <div class="min-w-0">
                  <div class="font-black text-[11px] truncate" style="color:${r.titleColor}">« ${r.title} » (+${Math.round(r.bonusAtkPct * 100)}% Công)</div>
                  <div class="text-[10px] text-[#a1a1aa] truncate">Hạ ${r.name} ở Lôi Đài</div>
                </div>
                ${unlocked
                  ? `<button type="button" data-wear-title="${r.rank}" class="${wearing ? 'pixel-btn' : 'pixel-btn-gold'} px-2 py-0.5 text-[10.5px] shrink-0">${wearing ? 'Đang đeo' : 'Đeo'}</button>`
                  : `<span class="text-[10px] text-[#71717a] shrink-0">🔒</span>`}
              </div>
            `;
          }).join('')}
        </div>
      </div>
    ` : '';

    body.innerHTML = `
      <div class="rpg-sheet-layout">
        <!-- CỘT TRÁI: BỆ NHÂN VẬT & 6 Ô TRANG BỊ QUANH NGƯỜI (PAPER-DOLL) -->
        <div class="rpg-doll-stage space-y-2">
          <div class="flex items-center justify-between text-xs border-b border-[#8a682d]/50 pb-1.5">
            <div>
              <div class="font-black text-[#f7e2a4] leading-tight">${st.realm.fullName}</div>
              <div class="text-[10.5px]" style="color:${st.pathInfo.color}">${st.pathInfo.name}${st.titleObj ? ` • «${st.titleObj.title}»` : ''}</div>
            </div>
            <div class="px-2 py-0.5 bg-black/60 border border-[#d4b06a] text-[#fde047] font-black text-xs">
              ⚔ ${fmtNum(st.combatPower)}
            </div>
          </div>

          <!-- Búp bê RPG: 3 Ô Trái - Nhân Vật Sống Động Giữa - 3 Ô Phải -->
          <div class="flex items-center justify-between gap-2 py-1">
            <div class="flex flex-col gap-2">${leftSlotsHtml}</div>
            <div class="flex-1 flex flex-col items-center justify-center">
              <canvas id="hero-doll-canvas" width="136" height="168" class="w-[136px] h-[168px] block"></canvas>
            </div>
            <div class="flex flex-col gap-2">${rightSlotsHtml}</div>
          </div>

          <!-- 5 Chỉ Số Cốt Lõi Gọn Rõ 1 Hàng -->
          <div class="grid grid-cols-5 gap-1 bg-black/50 border border-[#524329] p-1.5 text-center">
            <div><span class="block text-[9.5px] text-[#a1a1aa]">Công</span><b class="text-[11px] text-[#f7e2a4]">${fmtNum(st.atk)}</b></div>
            <div><span class="block text-[9.5px] text-[#a1a1aa]">Máu</span><b class="text-[11px] text-[#6ee7b7]">${fmtNum(st.maxHp)}</b></div>
            <div><span class="block text-[9.5px] text-[#a1a1aa]">Thủ</span><b class="text-[11px] text-[#cbd5e1]">${fmtNum(st.def)}</b></div>
            <div><span class="block text-[9.5px] text-[#a1a1aa]">Bạo</span><b class="text-[11px] text-[#fde047]">${st.critRate}%</b></div>
            <div><span class="block text-[9.5px] text-[#a1a1aa]">Tụ Khí</span><b class="text-[11px] text-[#34d399]">+${fmtNum(st.qiPerSec)}</b></div>
          </div>

          <!-- Đổi Nhánh Tu Luyện 1 Chạm & Nút Danh Hiệu -->
          <div class="space-y-1">
            <div class="flex items-center justify-between text-[10.5px]">
              <span class="font-bold text-[#a1a1aa]">Đạo Lộ (Đổi miễn phí):</span>
              <button type="button" id="btn-toggle-titles" class="text-[#fde047] font-extrabold underline cursor-pointer">
                👑 Danh hiệu (${state.duelClearedRank}/${DUEL_RIVALS.length})
              </button>
            </div>
            <div class="flex items-center gap-1">${pathPillsHtml}</div>
            <div class="text-[10px] text-[#d4d4d8] truncate">${st.pathInfo.desc}</div>
          </div>
        </div>

        <!-- CỘT PHẢI: LƯỚI TÚI ĐỒ Ô VUÔNG RPG + KHUNG CHI TIẾT THAO TÁC -->
        <div class="space-y-2">
          <div class="flex flex-wrap items-center justify-between gap-1.5">
            <span class="text-xs font-black text-[#f7e2a4]">🎒 HÀNH TRANG (${state.bag.length}/36)</span>
            <div class="flex items-center gap-1.5">
              <button type="button" id="btn-auto-equip-best" class="pixel-btn-gold px-2.5 py-1 text-[11px]">⚡ Mặc Nhanh Đồ Mạnh</button>
              ${state.bag.length > 0 ? `<button type="button" id="btn-sell-low" class="pixel-btn px-2 py-1 text-[11px] text-[#fda4af]">♻ Tách Đồ Dư</button>` : ''}
            </div>
          </div>

          <div class="pixel-slot p-2">
            <div class="rpg-bag-grid">${bagCellsHtml}</div>
          </div>

          <!-- Khung Xem & Mặc / Cường Hóa Trực Tiếp -->
          ${inspectorHtml}
        </div>
      </div>
      ${titlesDrawerHtml}
    `;

    // Vẽ Nhân Vật Hi-Bit Sống Động Giữa Bệ Trang Bị (60fps mượt mà)
    const dollCv = body.querySelector('#hero-doll-canvas');
    if (dollCv) {
      initHiBitGraphics();
      const dctx = dollCv.getContext('2d');
      dctx.imageSmoothingEnabled = false;
      let dTick = 0;
      const drawDoll = () => {
        dTick++;
        dctx.clearRect(0, 0, dollCv.width, dollCv.height);

        // Vòng Pháp Trận Hoàng Kim dưới chân trên bệ
        dctx.fillStyle = 'rgba(212, 176, 106, 0.16)';
        dctx.fillRect(22, 138, 92, 14);
        dctx.fillStyle = '#d4b06a';
        dctx.fillRect(28, 143, 80, 3);

        // Phi kiếm hộ thể xoay quanh nhân vật (khi ở cấp 1 hoặc bản dự phòng)
        const stageKey = st.realm.major.spriteStage >= 3 ? 3 : (st.realm.major.spriteStage === 2 ? 2 : 1);
        const heroPack = (HIBIT.heroes[stageKey] || HIBIT.heroes[1])[Math.floor(dTick / 28) % 2];
        const maxSw = (HIBIT.geminiLoaded && stageKey >= 2) ? 0 : Math.min(4, st.swordCount);
        for (let i = 0; i < maxSw; i++) {
          const ang = dTick * 0.045 + i * ((Math.PI * 2) / Math.max(1, maxSw));
          const sx = 68 + Math.cos(ang) * 46;
          const sy = 78 + Math.sin(ang) * 14;
          dctx.fillStyle = '#fde047';
          dctx.fillRect(Math.round(sx) - 2, Math.round(sy) - 10, 4, 16);
          dctx.fillStyle = '#ffffff';
          dctx.fillRect(Math.round(sx) - 1, Math.round(sy) - 9, 2, 13);
        }

        // Vẽ Nhân vật Pixel 16-Bit giữ đúng tỷ lệ chuẩn ở trung tâm bệ đá
        const bob = Math.round(Math.sin(dTick * 0.08) * 2);
        if (heroPack && heroPack.right) {
          const aspect = heroPack.right.width / Math.max(1, heroPack.right.height);
          let dh = 126;
          let dw = Math.round(dh * aspect);
          if (dw > 128) {
            dw = 128;
            dh = Math.round(dw / aspect);
          }
          const dx = Math.round((dollCv.width - dw) / 2);
          const dy = 145 - dh + bob;
          dctx.drawImage(heroPack.right, dx, dy, dw, dh);
        }

        // Vẽ Linh Thú đang bay theo (nếu có) giữ đúng tỷ lệ
        if (st.petInfo && HIBIT.pets[st.petInfo.id]) {
          const petP = HIBIT.pets[st.petInfo.id];
          const pAspect = petP.right.width / Math.max(1, petP.right.height);
          const ph = 38;
          const pw = Math.min(48, Math.round(ph * pAspect));
          const py = 14 + Math.round(Math.sin(dTick * 0.11) * 3);
          dctx.drawImage(petP.right, dollCv.width - pw - 4, py, pw, ph);
        }

        heroDollAnimId = requestAnimationFrame(drawDoll);
      };
      drawDoll();
    }

    // Gắn sự kiện tương tác RPG đơn giản 1 chạm
    body.querySelectorAll('[data-sel-eq]').forEach((b) => {
      b.addEventListener('click', () => {
        heroSelectedRef = { source: 'equip', slot: b.getAttribute('data-sel-eq') };
        openHeroModal();
      });
    });

    body.querySelectorAll('[data-sel-bag]').forEach((b) => {
      b.addEventListener('click', () => {
        heroSelectedRef = { source: 'bag', uid: b.getAttribute('data-sel-bag') };
        openHeroModal();
      });
    });

    body.querySelectorAll('[data-pick-path]').forEach((b) => {
      b.addEventListener('click', () => {
        state.path = b.getAttribute('data-pick-path');
        sfx.playQi();
        saveState();
        refreshHUD();
        openHeroModal();
      });
    });

    body.querySelector('#btn-toggle-titles')?.addEventListener('click', () => {
      heroShowTitlesDrawer = !heroShowTitlesDrawer;
      openHeroModal();
    });
    body.querySelector('#btn-close-titles')?.addEventListener('click', () => {
      heroShowTitlesDrawer = false;
      openHeroModal();
    });

    body.querySelectorAll('[data-wear-title]').forEach((b) => {
      b.addEventListener('click', () => {
        state.equippedTitleRank = Number(b.getAttribute('data-wear-title'));
        sfx.playQi();
        saveState();
        refreshHUD();
        openHeroModal();
      });
    });

    body.querySelector('#btn-goto-forge')?.addEventListener('click', () => openAbodeModal('forge'));

    body.querySelector('#btn-auto-equip-best')?.addEventListener('click', () => {
      let swapped = 0;
      for (const sl of EQUIP_SLOTS) {
        let bestIdx = -1;
        let bestVal = calcItemVal(state.equipped[sl.id]);
        for (let i = 0; i < state.bag.length; i++) {
          if (state.bag[i].slot === sl.id) {
            const v = calcItemVal(state.bag[i]);
            if (v > bestVal) {
              bestVal = v;
              bestIdx = i;
            }
          }
        }
        if (bestIdx >= 0) {
          const newItem = state.bag.splice(bestIdx, 1)[0];
          if (state.equipped[sl.id]) state.bag.push(state.equipped[sl.id]);
          state.equipped[sl.id] = newItem;
          heroSelectedRef = { source: 'equip', slot: sl.id };
          swapped++;
        }
      }
      if (swapped > 0) {
        player.maxHp = calcHeroStats().maxHp;
        player.hp = player.maxHp;
        sfx.playBreakthroughSuccess();
        toast(`⚡ Đã tự động trang bị ${swapped} Pháp Bảo mạnh nhất!`);
        saveState();
        refreshHUD();
        openHeroModal();
      } else {
        toast('Các Pháp Bảo đang mặc trên người đều đã là mạnh nhất!');
      }
    });

    body.querySelectorAll('[data-enh-slot]').forEach((b) => {
      b.addEventListener('click', () => {
        const slotId = b.getAttribute('data-enh-slot');
        const item = state.equipped[slotId];
        if (!item || (item.enh || 0) >= 15) return;
        const cost = Math.floor(45 * Math.pow(1.45, item.enh || 0));
        if (state.stones < cost) { toast('Không đủ Linh Thạch để Cường Hóa!'); return; }
        state.stones -= cost;
        item.enh = (item.enh || 0) + 1;
        heroSelectedRef = { source: 'equip', slot: slotId };
        sfx.playRefine(true);
        saveState();
        refreshHUD();
        openHeroModal();
      });
    });

    body.querySelectorAll('[data-unequip-slot]').forEach((b) => {
      b.addEventListener('click', () => {
        const slotId = b.getAttribute('data-unequip-slot');
        const item = state.equipped[slotId];
        if (!item) return;
        if (state.bag.length >= 36) { toast('Hành trang đã đầy 36 ô!'); return; }
        state.equipped[slotId] = null;
        state.bag.push(item);
        heroSelectedRef = { source: 'bag', uid: item.uid };
        player.maxHp = calcHeroStats().maxHp;
        player.hp = Math.min(player.hp, player.maxHp);
        sfx.playUiClick();
        saveState();
        refreshHUD();
        openHeroModal();
      });
    });

    body.querySelectorAll('[data-equip-uid]').forEach((b) => {
      b.addEventListener('click', () => {
        const idx = state.bag.findIndex((x) => x.uid === b.getAttribute('data-equip-uid'));
        if (idx < 0) return;
        const item = state.bag.splice(idx, 1)[0];
        if (state.equipped[item.slot]) state.bag.push(state.equipped[item.slot]);
        state.equipped[item.slot] = item;
        heroSelectedRef = { source: 'equip', slot: item.slot };
        player.maxHp = calcHeroStats().maxHp;
        player.hp = player.maxHp;
        sfx.playQi();
        saveState();
        refreshHUD();
        openHeroModal();
      });
    });

    body.querySelectorAll('[data-sell-uid]').forEach((b) => {
      b.addEventListener('click', () => {
        const idx = state.bag.findIndex((x) => x.uid === b.getAttribute('data-sell-uid'));
        if (idx < 0) return;
        const item = state.bag.splice(idx, 1)[0];
        const gain = calcItemSellStone(item);
        state.stones += gain;
        heroSelectedRef = null;
        toast(`♻ Tách [${item.name}] nhận +${fmtNum(gain)} Linh Thạch!`);
        saveState();
        refreshHUD();
        openHeroModal();
      });
    });

    body.querySelector('#btn-sell-low')?.addEventListener('click', () => {
      let gain = 0;
      let count = 0;
      state.bag = state.bag.filter((it) => {
        const eqVal = calcItemVal(state.equipped[it.slot]);
        const isWeakerOrLow = it.rarity <= 1 && calcItemVal(it) <= eqVal;
        if (isWeakerOrLow) {
          gain += calcItemSellStone(it);
          count++;
          return false;
        }
        return true;
      });
      if (count === 0) {
        toast('Không có đồ Phàm/Linh dư yếu hơn trang bị đang mặc!');
        return;
      }
      heroSelectedRef = null;
      state.stones += gain;
      toast(`♻ Đã tách ${count} món dư nhận +${fmtNum(gain)} Linh Thạch!`);
      saveState();
      refreshHUD();
      openHeroModal();
    });
  });
}

// 2. MODAL KỸ NĂNG & TÂM PHÁP (TRỰC QUAN, RÕ SÁT THƯƠNG, CÓ NÚT THI TRIỂN NGAY)
function openSkillsModal() {
  openModal('📖 TÀNG KINH CÁC • TUYỆT KỸ & TÂM PHÁP', (body) => {
    const st = calcHeroStats();

    const renderSkillCard = (sk, idx) => {
      const lv = state.skills[sk.id] || 0;
      const cost = Math.floor(sk.costStone * Math.pow(1.65, lv));
      const isAct = sk.type === 'active';
      const badge = isAct ? `Ô Phím ${idx + 1}` : 'Bị động';
      const magicMul = (state.path === 'magic' ? 1.45 : 1.0) * (1 + Math.max(0, lv - 1) * 0.22);

      let statLine = '';
      if (isAct) {
        const estDmg = Math.floor(st.atk * (sk.dmgMul || 1) * magicMul);
        if (sk.healPct) {
          const pctHeal = Math.round((sk.healPct + Math.max(0, lv - 1) * 0.04) * 100);
          statLine = `💚 Hồi ${pctHeal}% Máu • ⚔ Công xung kích ~${fmtNum(estDmg)} • ⏱ Hồi: ${sk.cooldown}s`;
        } else {
          statLine = `⚔ Uy lực: ~${fmtNum(estDmg)} sát thương • ⏱ Hồi chiêu: ${sk.cooldown}s`;
        }
      } else {
        statLine = lv > 0 ? `✦ Đang kích hoạt hiệu lực Cấp ${lv}` : '🔒 Chưa lĩnh ngộ';
      }

      return `
        <div class="pixel-slot p-2.5 flex items-center justify-between gap-2.5" style="border-color:${lv > 0 ? sk.color : '#524329'}">
          <div class="flex items-center gap-2.5 min-w-0">
            <img src="${getPixelIconDataUrl(sk.icon || 'skill', 3)}" class="w-11 h-11 shrink-0 border-2 bg-[#0b0b10] p-1 ${lv === 0 ? 'opacity-50' : ''}" style="border-color:${sk.color}" />
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-1.5">
                <span class="font-black text-xs" style="color:${sk.color}">${sk.name}</span>
                <span class="px-1.5 py-0.5 bg-black/60 border border-[#8a682d]/60 text-[10px] text-[#fde047] font-bold">${badge} • ${lv > 0 ? `Cấp ${lv}` : 'Chưa học'}</span>
              </div>
              <div class="text-[11px] text-[#e4e4e7] mt-0.5">${sk.desc}</div>
              <div class="text-[10.5px] text-[#6ee7b7] font-bold mt-0.5">${statLine}</div>
            </div>
          </div>
          <div class="flex flex-col sm:flex-row items-end sm:items-center gap-1.5 shrink-0">
            ${isAct && lv > 0 ? `<button type="button" data-test-sk="${sk.id}" class="pixel-btn px-2.5 py-1.5 text-[11px] text-[#fde047]">⚡ Dùng</button>` : ''}
            <button type="button" data-up-sk="${sk.id}" class="pixel-btn-gold px-3 py-1.5 text-xs">
              ${lv === 0 ? '🔓 Học' : '⬆ Nâng'} (${fmtNum(cost)})
            </button>
          </div>
        </div>
      `;
    };

    const actives = SKILLS.slice(0, 4).map((s, i) => renderSkillCard(s, i)).join('');
    const passives = SKILLS.slice(4).map((s, i) => renderSkillCard(s, i + 4)).join('');

    body.innerHTML = `
      <div class="space-y-3">
        <div class="flex items-center justify-between bg-black/40 border border-[#524329] px-3 py-1.5 text-xs">
          <span class="text-[#d4d4d8]">Bấm các nút <b class="text-[#fde047]">1 • 2 • 3 • 4</b> góc dưới phải màn hình để tung chiêu ngay khi giao chiến!</span>
          <span class="text-[#6ee7b7] font-extrabold shrink-0">💎 ${fmtNum(state.stones)} Linh Thạch</span>
        </div>
        <div>
          <div class="text-xs font-extrabold text-[#f7e2a4] mb-1.5">⚡ 4 TUYỆT KỸ CHỦ ĐỘNG (TRANG BỊ TRÊN CỤM NÚT GÓC PHẢI DƯỚI):</div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">${actives}</div>
        </div>
        <div>
          <div class="text-xs font-extrabold text-[#6ee7b7] mb-1.5">🧘 2 TÂM PHÁP HỘ THÂN (TỰ ĐỘNG CỘNG CHỈ SỐ VĨNH VIỄN):</div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">${passives}</div>
        </div>
      </div>
    `;

    body.querySelectorAll('[data-test-sk]').forEach((b) => {
      b.addEventListener('click', () => {
        const sid = b.getAttribute('data-test-sk');
        closeModal();
        player.skillCds[sid] = 0;
        castSkill(sid);
      });
    });

    body.querySelectorAll('[data-up-sk]').forEach((b) => {
      b.addEventListener('click', () => {
        const sk = SKILLS.find((s) => s.id === b.getAttribute('data-up-sk'));
        const lv = state.skills[sk.id] || 0;
        const cost = Math.floor(sk.costStone * Math.pow(1.65, lv));
        if (state.stones < cost) { toast('Chưa đủ Linh Thạch!'); return; }
        state.stones -= cost;
        state.skills[sk.id] = lv + 1;
        sfx.playRefine(true);
        toast(lv === 0 ? `🎉 Đã mở khóa [${sk.name}] vào nút kỹ năng!` : `⬆ Nâng [${sk.name}] lên Cấp ${lv + 1}!`);
        saveState();
        refreshHUD();
        syncActionCooldownUI();
        openSkillsModal();
      });
    });
  });
}

// 3. MODAL ĐỘNG PHỦ PHÂN 3 TAB RÕ RÀNG (DƯỢC VIÊN | ĐAN LÔ | RÈN KHÍ)
function openAbodeModal(tab = 'pill') {
  openModal('🔥 ĐỘNG PHỦ SẢN XUẤT: LINH THẢO • ĐAN DƯỢC • PHÁP BẢO', (body) => {
    const herbReady = state.plots.some((p) => p.herbId && Date.now() >= p.readyAt);
    const tabBar = `
      <div class="modal-tab-bar">
        <button data-atab="herb" class="modal-tab-btn ${tab === 'herb' ? 'active' : ''}">🌿 1. Dược Viên ${herbReady ? '●' : ''}</button>
        <button data-atab="pill" class="modal-tab-btn ${tab === 'pill' ? 'active' : ''}">💊 2. Đan Lô Canh Lửa</button>
        <button data-atab="forge" class="modal-tab-btn ${tab === 'forge' ? 'active' : ''}">⚒ 3. Khí Đỉnh Đúc Đồ</button>
      </div>
    `;

    const herbStock = `<div class="pixel-slot p-2 mb-2.5 flex flex-wrap items-center justify-between gap-1.5 text-xs">
      <span class="font-bold text-[#a1a1aa]">Kho Linh Thảo hiện có:</span>
      <div class="flex flex-wrap gap-1.5">
        ${HERBS.map((h) => `<span class="px-2 py-0.5 bg-black/50 border border-[#8a682d]/60 text-[11px]" style="color:${h.color}">${h.name}: <b>${state.herbs[h.id] || 0}</b></span>`).join('')}
      </div>
    </div>`;

    if (tab === 'herb') {
      const plotsHtml = state.plots.map((pl, idx) => {
        if (!pl.herbId) {
          const opts = HERBS.map((h) => `<button data-plant="${idx}:${h.id}" class="pixel-btn px-2 py-1 text-[11px]" style="color:${h.color}">+ ${h.name} (${h.seedCost} đá • ${h.growSec}s)</button>`).join('');
          return `
            <div class="pixel-slot p-3 space-y-2">
              <div class="text-xs font-extrabold text-[#f7e2a4]">🌱 Ô Linh Điền #${idx + 1} (Đang trống)</div>
              <div class="flex flex-wrap gap-1.5">${opts}</div>
            </div>
          `;
        }
        const h = HERBS.find((x) => x.id === pl.herbId);
        const rem = Math.max(0, Math.ceil((pl.readyAt - Date.now()) / 1000));
        return `
          <div class="pixel-slot p-3 flex items-center justify-between gap-2">
            <div>
              <div class="text-xs font-black" style="color:${h.color}">🌿 Ô #${idx + 1}: ${h.name}</div>
              <div class="text-xs text-[#d4d4d8] mt-0.5">${rem === 0 ? '✨ Đã chín! Thu hoạch được 2–3 cây' : `⏳ Còn ${rem} giây nữa chín...`}</div>
            </div>
            ${rem === 0
              ? `<button data-harvest="${idx}" class="pixel-btn-gold px-3.5 py-1.5 text-xs">Thu Hoạch</button>`
              : `<button data-refresh-abode="herb" class="pixel-btn px-2.5 py-1 text-xs">Cập nhật giờ</button>`}
          </div>
        `;
      }).join('');

      body.innerHTML = `${tabBar}${herbStock}<div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">${plotsHtml}</div>`;
    } else if (tab === 'pill') {
      const pillsHtml = PILL_RECIPES.map((rc) => {
        const h = HERBS.find((x) => x.id === rc.herbId);
        const count = state.pills[rc.id] || 0;
        return `
          <div class="pixel-slot p-2.5 flex items-center justify-between gap-2">
            <div class="min-w-0">
              <div class="font-black text-xs text-[#f7e2a4]">${rc.name} <span class="text-[#6ee7b7]">(Trong túi: ${count})</span></div>
              <div class="text-xs text-[#e4e4e7] mt-0.5">${rc.effectText}</div>
              <div class="text-[11px] text-[#a1a1aa]">Nguyên liệu: ${state.herbs[rc.herbId] || 0}/${rc.herbNeed} ${h.name} + ${rc.stoneCost} Linh thạch</div>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
              <button data-brew="${rc.id}" class="pixel-btn-gold px-2.5 py-1.5 text-xs">🔥 Luyện</button>
              ${count > 0 ? `<button data-eat-pill="${rc.id}" class="pixel-btn px-2.5 py-1.5 text-xs text-[#6ee7b7]">Uống</button>` : ''}
            </div>
          </div>
        `;
      }).join('');

      body.innerHTML = `
        ${tabBar}${herbStock}
        <div class="pixel-slot p-2.5 mb-2.5 space-y-1.5 border-[#f97316]">
          <div class="flex items-center justify-between text-xs">
            <span class="font-extrabold text-[#fb923c]">🔥 HỎA HẦU ĐAN LÔ (Canh vạch cam chạy vào Ô VÀNG ở giữa rồi bấm Luyện để nổ x2 Đan!)</span>
            <span id="flame-status" class="font-mono text-[#fde047] font-bold">Hoàng Kim</span>
          </div>
          <div class="relative w-full h-4 bg-[#14141b] border border-[#8a682d] overflow-hidden">
            <div class="absolute inset-y-0 left-[38%] w-[24%] bg-[#d4b06a]/35 border-x-2 border-[#f7e2a4]"></div>
            <div id="flame-cursor" class="absolute inset-y-0 w-3 bg-[#fb923c]" style="left:50%"></div>
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">${pillsHtml}</div>
      `;

      let flamePos = 50, flameDir = 1;
      let lastFlameT = performance.now();
      const cursorEl = body.querySelector('#flame-cursor');
      const statusEl = body.querySelector('#flame-status');
      function stepFlame(nowT = performance.now()) {
        const dtSec = Math.min(0.05, Math.max(0, (nowT - lastFlameT) / 1000));
        lastFlameT = nowT;
        flamePos += flameDir * 52 * dtSec;
        if (flamePos >= 96) { flamePos = 96; flameDir = -1; }
        if (flamePos <= 2) { flamePos = 2; flameDir = 1; }
        if (cursorEl) cursorEl.style.left = flamePos + '%';
        if (statusEl) statusEl.textContent = (flamePos >= 38 && flamePos <= 62) ? '★ X2 ĐAN CỰC PHẨM!' : 'Lửa thường (x1)';
        furnaceAnimId = requestAnimationFrame(stepFlame);
      }
      furnaceAnimId = requestAnimationFrame(stepFlame);

      body.querySelectorAll('[data-brew]').forEach((b) => {
        b.addEventListener('click', () => {
          const rc = PILL_RECIPES.find((r) => r.id === b.getAttribute('data-brew'));
          if ((state.herbs[rc.herbId] || 0) < rc.herbNeed || state.stones < rc.stoneCost) {
            toast('Chưa đủ Linh Thảo hoặc Linh Thạch! Qua Tab 1 Dược Viên trồng thêm nhé.'); return;
          }
          state.herbs[rc.herbId] -= rc.herbNeed; state.stones -= rc.stoneCost;
          const isGreat = flamePos >= 38 && flamePos <= 62;
          const amt = isGreat ? 2 : 1;
          state.pills[rc.id] = (state.pills[rc.id] || 0) + amt;
          state.stats.pillsMade += amt;
          sfx.playRefine(isGreat);
          toast(isGreat ? `🔥 HỎA HẦU HOÀNG KIM! Nổ x2 viên ${rc.name}!` : `Luyện được +1 viên ${rc.name}.`);
          saveState(); refreshHUD(); openAbodeModal('pill');
        });
      });

      body.querySelectorAll('[data-eat-pill]').forEach((b) => {
        b.addEventListener('click', () => {
          const id = b.getAttribute('data-eat-pill');
          if ((state.pills[id] || 0) <= 0) return;
          state.pills[id]--;
          const st = calcHeroStats();
          if (id === 'pill_exp') state.exp += Math.floor(st.realm.maxExp * 0.45);
          else if (id === 'pill_trib') state.tribBonusNext = Math.min(50, state.tribBonusNext + 20);
          else if (id === 'pill_atk') { state.permAtk += 25; state.permHp += 120; }
          else if (id === 'pill_qi') state.permQi += 15;
          sfx.playQi(); saveState(); refreshHUD(); openAbodeModal('pill');
        });
      });
    } else {
      const forgeCost = Math.floor(110 * Math.pow(1.22, Math.floor(state.levelIndex / 2)));
      body.innerHTML = `
        ${tabBar}
        <div class="pixel-slot p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div class="flex items-center gap-3">
            <img src="${getPixelIconDataUrl('forge', 3)}" class="w-14 h-14 border-2 border-[#d4b06a] bg-[#0b0b10] p-1.5" />
            <div class="space-y-1">
              <div class="text-sm font-black text-[#f7e2a4]">⚒ KHÍ ĐỈNH ĐÚC PHÁP BẢO THEO CẢNH GIỚI</div>
              <div class="text-xs text-[#e4e4e7]">Mỗi lần khai đỉnh rèn ngẫu nhiên 1 trong 6 món Pháp Bảo có chỉ số khớp với cảnh giới hiện tại của bạn.</div>
              <div class="text-[11px] text-[#a1a1aa]">Tỷ lệ phẩm chất: <span class="text-[#9ca3af]">Phàm 25%</span> • <span class="text-[#34d399]">Linh 27%</span> • <span class="text-[#c084fc]">Tiên 24%</span> • <span class="text-[#fde047] font-bold">Thần Khí Hoàng Kim [Z] 24%</span></div>
            </div>
          </div>
          <button id="btn-forge-eq" class="pixel-btn-gold px-5 py-2.5 text-xs shrink-0">🔥 Đúc Ngay (${fmtNum(forgeCost)} Linh thạch)</button>
        </div>
      `;

      body.querySelector('#btn-forge-eq')?.addEventListener('click', () => {
        if (state.stones < forgeCost || state.bag.length >= 36) { toast('Thiếu Linh Thạch hoặc đầy túi đồ!'); return; }
        state.stones -= forgeCost;
        const eq = createRandomEquip(3, false);
        state.bag.push(eq);
        sfx.playRefine(eq.rarity >= 2);
        toast(`⚒ Khai đỉnh đúc được [${RARITIES[eq.rarity].name}] ${eq.name}!`);
        saveState(); refreshHUD(); openAbodeModal('forge');
      });
    }

    body.querySelectorAll('[data-atab]').forEach((b) => {
      b.addEventListener('click', () => openAbodeModal(b.getAttribute('data-atab')));
    });
    body.querySelectorAll('[data-plant]').forEach((b) => {
      b.addEventListener('click', () => {
        const [idx, hid] = b.getAttribute('data-plant').split(':');
        const h = HERBS.find((x) => x.id === hid);
        if (state.stones < h.seedCost) { toast('Không đủ Linh Thạch!'); return; }
        state.stones -= h.seedCost;
        state.plots[Number(idx)] = { herbId: hid, readyAt: Date.now() + h.growSec * 1000 };
        saveState(); refreshHUD(); openAbodeModal('herb');
      });
    });
    body.querySelectorAll('[data-harvest]').forEach((b) => {
      b.addEventListener('click', () => {
        const idx = Number(b.getAttribute('data-harvest'));
        const pl = state.plots[idx];
        if (!pl || !pl.herbId || Date.now() < pl.readyAt) return;
        const amt = 2 + Math.floor(Math.random() * 2);
        state.herbs[pl.herbId] = (state.herbs[pl.herbId] || 0) + amt;
        state.stats.herbsHarvested += amt;
        state.plots[idx] = { herbId: null, readyAt: 0 };
        sfx.playRefine(false); saveState(); refreshHUD(); openAbodeModal('herb');
      });
    });
    body.querySelectorAll('[data-refresh-abode]').forEach((b) => b.addEventListener('click', () => openAbodeModal('herb')));
  });
}

// 4. MODAL ĐỒNG HÀNH GỘP 2 TAB TRỰC QUAN (ĐẠO LỮ HỢP KÍCH | LINH THÚ BAY)
function openCompanionAndPetModal(tab = 'companion') {
  openModal('🤝 ĐỒNG HÀNH TU TIÊN • ĐẠO LỮ & LINH THÚ', (body) => {
    const tabBar = `
      <div class="modal-tab-bar">
        <button data-ctab="companion" class="modal-tab-btn ${tab === 'companion' ? 'active' : ''}">🧚 1. Đạo Lữ Tổ Đội (Hợp Kích Kỹ)</button>
        <button data-ctab="pet" class="modal-tab-btn ${tab === 'pet' ? 'active' : ''}">🦊 2. Linh Thú Bay Hộ Chủ</button>
      </div>
    `;

    if (tab === 'companion') {
      const html = COMPANIONS.map((c) => {
        const lv = state.companions[c.id] || 0;
        const isAct = state.activeCompanion === c.id;
        const upCost = Math.floor(c.costVal * Math.pow(1.55, lv));
        const costUnit = c.costType === 'jade' ? 'Tiên Ngọc' : 'Linh Thạch';
        return `
          <div class="pixel-slot p-3 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 ${isAct ? 'ring-2 ring-[#f7e2a4]' : ''}">
            <div class="flex items-center gap-3 min-w-0">
              <img src="${getHiBitPortraitUrl('companion', c.id)}" class="w-12 h-14 object-contain border border-[#8a682d] bg-[#090910] p-1 shrink-0" />
              <div class="min-w-0 space-y-0.5">
                <div class="flex items-center gap-2">
                  <span class="font-black text-sm" style="color:${c.color}">${c.name}</span>
                  <span class="px-1.5 py-0.2 bg-black/50 border border-[#8a682d] text-[10.5px] text-[#fde047] font-bold">
                    ${lv > 0 ? `Thân Mật Cấp ${lv}` : 'Chưa kết duyên'}
                  </span>
                </div>
                <div class="text-[11px] font-bold text-[#a1a1aa]">${c.role}</div>
                <div class="text-xs text-[#e4e4e7]">${c.passiveBonusDesc}</div>
              </div>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
              <button data-buy-comp="${c.id}" class="pixel-btn-gold px-2.5 py-1.5 text-xs">
                ${lv === 0 ? 'Kết Duyên' : 'Tăng Cấp'} (${fmtNum(upCost)} ${costUnit})
              </button>
              ${lv > 0 ? `<button data-act-comp="${c.id}" class="${isAct ? 'pixel-btn' : 'pixel-btn-gold'} px-2.5 py-1.5 text-xs">${isAct ? 'Đang đi cùng' : 'Gọi đi cùng'}</button>` : ''}
            </div>
          </div>
        `;
      }).join('');

      body.innerHTML = `${tabBar}<div class="space-y-2"><div class="text-xs text-[#d4d4d8]">Đạo Lữ chạy sát bên bạn trên mọi bản đồ và tự tung <b>⚡ Hợp Kích Kỹ</b> mỗi 9 giây giao tranh:</div>${html}</div>`;
    } else {
      const listHtml = SPIRIT_BEASTS.map((p) => {
        const stars = state.pets[p.id] || 0;
        const isAct = state.activePet === p.id;
        return `
          <div class="pixel-slot p-2.5 flex items-center justify-between gap-2 ${isAct ? 'ring-2 ring-[#f7e2a4]' : ''}">
            <div class="flex items-center gap-2.5 min-w-0">
              <img src="${getHiBitPortraitUrl('pet', p.id)}" class="w-10 h-10 object-contain border border-[#8a682d] bg-[#090910] p-1 shrink-0" />
              <div>
                <div class="font-extrabold text-xs" style="color:${RARITIES[p.rarity].color}">${p.name} ${stars > 0 ? `<span class="text-[#fde047]">★${stars}</span>` : '(Chưa ấp nở)'}</div>
                <div class="text-[11px] text-[#d4d4d8]">${p.desc}</div>
              </div>
            </div>
            ${stars > 0 ? `<button data-pet-act="${p.id}" class="${isAct ? 'pixel-btn' : 'pixel-btn-gold'} px-2.5 py-1 text-xs shrink-0">${isAct ? 'Đang bay theo' : 'Cho bay theo'}</button>` : ''}
          </div>
        `;
      }).join('');

      body.innerHTML = `
        ${tabBar}
        <div class="space-y-2.5">
          <div class="pixel-slot p-2.5 flex flex-wrap items-center justify-between gap-2">
            <span class="text-xs font-bold text-[#f7e2a4]">🥚 Ấp Trứng Linh Thú (Trùng loài tự động Dung Hợp lên Sao ★):</span>
            <div class="flex gap-2">
              <button id="hatch-st" class="pixel-btn px-2.5 py-1 text-xs">Ấp Thường (280 Đá)</button>
              <button id="hatch-jd" class="pixel-btn-gold px-2.5 py-1 text-xs">Ấp Hoàng Kim [Z] (50 Ngọc)</button>
            </div>
          </div>
          <div class="grid grid-cols-1 gap-2">${listHtml}</div>
        </div>
      `;

      const hatch = (gold) => {
        if (gold && state.jade < 50) { toast('Chưa đủ 50 Tiên Ngọc!'); return; }
        if (!gold && state.stones < 280) { toast('Chưa đủ 280 Linh Thạch!'); return; }
        if (gold) state.jade -= 50; else state.stones -= 280;
        const picked = (gold && Math.random() < 0.35) ? SPIRIT_BEASTS[4] : SPIRIT_BEASTS[Math.floor(Math.random() * 4)];
        state.pets[picked.id] = (state.pets[picked.id] || 0) + 1;
        if (!state.activePet) state.activePet = picked.id;
        sfx.playBreakthroughSuccess();
        toast(`🐣 Ấp nở ${picked.name} (★${state.pets[picked.id]})!`);
        saveState(); refreshHUD(); openCompanionAndPetModal('pet');
      };
      body.querySelector('#hatch-st')?.addEventListener('click', () => hatch(false));
      body.querySelector('#hatch-jd')?.addEventListener('click', () => hatch(true));
      body.querySelectorAll('[data-pet-act]').forEach((b) => {
        b.addEventListener('click', () => { state.activePet = b.getAttribute('data-pet-act'); saveState(); refreshHUD(); openCompanionAndPetModal('pet'); });
      });
    }

    body.querySelectorAll('[data-ctab]').forEach((b) => {
      b.addEventListener('click', () => openCompanionAndPetModal(b.getAttribute('data-ctab')));
    });
    body.querySelectorAll('[data-buy-comp]').forEach((b) => {
      b.addEventListener('click', () => {
        const c = COMPANIONS.find((x) => x.id === b.getAttribute('data-buy-comp'));
        const lv = state.companions[c.id] || 0;
        const cost = Math.floor(c.costVal * Math.pow(1.55, lv));
        if (c.costType === 'jade') {
          if (state.jade < cost) { toast('Chưa đủ Tiên Ngọc!'); return; }
          state.jade -= cost;
        } else {
          if (state.stones < cost) { toast('Chưa đủ Linh Thạch!'); return; }
          state.stones -= cost;
        }
        state.companions[c.id] = lv + 1;
        if (!state.activeCompanion) state.activeCompanion = c.id;
        sfx.playBreakthroughSuccess();
        toast(`🤝 ${c.name} đạt Thân Mật Cấp ${lv + 1}!`);
        saveState(); refreshHUD(); openCompanionAndPetModal('companion');
      });
    });
    body.querySelectorAll('[data-act-comp]').forEach((b) => {
      b.addEventListener('click', () => {
        state.activeCompanion = b.getAttribute('data-act-comp');
        sfx.playQi(); saveState(); refreshHUD(); openCompanionAndPetModal('companion');
      });
    });
  });
}

// 5. MODAL LÔI ĐÀI 1V1 & DANH HIỆU PHÁT SÁNG
function openDuelModal() {
  openModal('⚔ LÔI ĐÀI ĐẤU PHÁP 1V1 • ĐOẠT DANH HIỆU PHÁT SÁNG', (body) => {
    const rows = DUEL_RIVALS.map((r) => {
      const cleared = state.duelClearedRank >= r.rank;
      const wearing = state.equippedTitleRank === r.rank;
      return `
        <div class="pixel-slot p-2.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 ${wearing ? 'ring-2 ring-[#f7e2a4]' : ''}">
          <div class="flex items-center gap-2.5 min-w-0">
            <img src="${getHiBitPortraitUrl('rival', r.sprite)}" class="w-11 h-12 object-contain border border-[#8a682d] bg-[#090910] p-1 shrink-0" />
            <div>
              <div class="text-xs font-black text-[#f2efe6]">Bậc ${r.rank}: ${r.name} <span class="text-[#a1a1aa] font-normal">(${r.realmText})</span></div>
              <div class="text-xs font-extrabold mt-0.5" style="color:${r.titleColor}">Danh hiệu: « ${r.title} » (+${Math.round(r.bonusAtkPct * 100)}% Công kích)</div>
              <div class="text-[11px] text-[#d4d4d8]">HP: ${fmtNum(r.hp)} • Thưởng: +${r.rewardJade} Tiên Ngọc, +${fmtNum(r.rewardStone)} Linh Thạch</div>
            </div>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            ${cleared ? `<button data-wear-title="${r.rank}" class="${wearing ? 'pixel-btn' : 'pixel-btn-gold'} px-2.5 py-1 text-xs">${wearing ? 'Đang đeo' : 'Đeo'}</button>` : ''}
            <button data-fight-rival="${r.rank}" class="pixel-btn-gold px-3 py-1.5 text-xs">${cleared ? 'Tái Đấu' : 'Tỷ Thí 1v1'}</button>
          </div>
        </div>
      `;
    }).join('');

    body.innerHTML = `<div class="space-y-2"><div class="text-xs text-[#d4d4d8]">Cao Thủ AI biết <b>Lướt Tàn Ảnh</b> & bắn <b>Tam Tuyệt Kiếm Khí</b>. Chiến thắng để mở khóa Danh Hiệu treo phát sáng trên đầu:</div>${rows}</div>`;
    body.querySelectorAll('[data-wear-title]').forEach((b) => {
      b.addEventListener('click', () => { state.equippedTitleRank = Number(b.getAttribute('data-wear-title')); sfx.playQi(); saveState(); refreshHUD(); openDuelModal(); });
    });
    body.querySelectorAll('[data-fight-rival]').forEach((b) => {
      b.addEventListener('click', () => enterHuntingZone('duel', Number(b.getAttribute('data-fight-rival'))));
    });
  });
}

// 6. MODAL BẢN ĐỒ ĐI SĂN TỔNG HỢP (4 THẺ CHẾ ĐỘ ĐẶC SẮC + 6 VÙNG ĐẤT)
function openMapSelectModal() {
  openModal('🌀 CHỌN CHẾ ĐỘ CHIẾN ĐẤU & BẢN ĐỒ ĐI CẢNH', (body) => {
    const mapsHtml = DUNGEONS.map((d) => `
      <div class="pixel-slot p-2.5 flex items-center justify-between gap-2">
        <div class="flex items-center gap-2.5 min-w-0">
          <img src="${getHiBitPortraitUrl('monster', d.sprite)}" class="w-11 h-10 object-contain border border-[#8a682d] bg-[#090910] p-1 shrink-0" />
          <div>
            <div class="font-extrabold text-xs text-[#f7e2a4]">${d.name} <span class="text-[#6ee7b7] font-normal">(${d.recRealm})</span></div>
            <div class="text-[11px] text-[#d4d4d8]">${d.monsterName} • HP: ${fmtNum(d.hp)} • Thưởng: +${fmtNum(d.stone)} Đá</div>
          </div>
        </div>
        <button data-enter-map="${d.id}" class="pixel-btn-gold px-3 py-1.5 text-xs shrink-0">Đi Cảnh</button>
      </div>
    `).join('');

    body.innerHTML = `
      <div class="space-y-3">
        <div class="text-xs font-extrabold text-[#f7e2a4]">🔥 4 ĐẤU TRƯỜNG & BÍ CẢNH ĐẶC SẮC:</div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div class="pixel-slot p-2.5 flex items-center justify-between border-[#c084fc]">
            <div class="flex items-center gap-2.5">
              <img src="${getPixelIconDataUrl('roguelike', 3)}" class="w-9 h-9" />
              <div>
                <div class="font-black text-xs text-[#e9d5ff]">🌌 HƯ KHÔNG BÍ CẢNH (ROGUELIKE)</div>
                <div class="text-[11px] text-[#d4d4d8]">10 phòng • Chọn 3 Thẻ Cơ Duyên mỗi phòng!</div>
              </div>
            </div>
            <button id="go-void-btn" class="pixel-btn-gold px-3 py-1.5 text-xs shrink-0">Vào Ngay</button>
          </div>

          <div class="pixel-slot p-2.5 flex items-center justify-between border-[#fb7185]">
            <div class="flex items-center gap-2.5">
              <img src="${getPixelIconDataUrl('duel', 3)}" class="w-9 h-9" />
              <div>
                <div class="font-black text-xs text-[#fda4af]">⚔ LÔI ĐÀI ĐẤU PHÁP 1V1</div>
                <div class="text-[11px] text-[#d4d4d8]">Solo 6 Cao Thủ • Đoạt Danh Hiệu Phát Sáng!</div>
              </div>
            </div>
            <button id="go-duel-btn" class="pixel-btn-gold px-3 py-1.5 text-xs shrink-0">Tỷ Thí</button>
          </div>

          <div class="pixel-slot p-2.5 flex items-center justify-between border-[#d4b06a]">
            <div class="flex items-center gap-2.5">
              <img src="${getPixelIconDataUrl('tower', 3)}" class="w-9 h-9" />
              <div>
                <div class="font-black text-xs text-[#f7e2a4]">🏯 THÁP TRẤN YÊU • TẦNG ${state.towerFloor}</div>
                <div class="text-[11px] text-[#d4d4d8]">Vượt tháp 100 tầng nhận Tiên Ngọc!</div>
              </div>
            </div>
            <button id="go-tower-btn" class="pixel-btn-gold px-3 py-1.5 text-xs shrink-0">Leo Tháp</button>
          </div>

          <div class="pixel-slot p-2.5 flex items-center justify-between border-[#e11d48]">
            <div class="flex items-center gap-2.5">
              <img src="${getPixelIconDataUrl('boss', 3)}" class="w-9 h-9" />
              <div>
                <div class="font-black text-xs text-[#fda4af]">🐉 HẮC LONG MA TÔN [ĐẠI BOSS]</div>
                <div class="text-[11px] text-[#fecdd3]">Săn Boss Thế Giới rớt Rương Thần Khí [Z]!</div>
              </div>
            </div>
            <button id="go-boss-btn" class="pixel-btn-gold px-3 py-1.5 text-xs shrink-0">Săn Boss</button>
          </div>
        </div>

        <div class="text-xs font-extrabold text-[#6ee7b7]">🗺 6 VÙNG ĐẤT ĐI CẢNH SĂN QUÁI LUYỆN CẤP:</div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">${mapsHtml}</div>
      </div>
    `;

    body.querySelector('#go-void-btn').addEventListener('click', () => enterHuntingZone('void'));
    body.querySelector('#go-duel-btn').addEventListener('click', openDuelModal);
    body.querySelector('#go-tower-btn').addEventListener('click', () => enterHuntingZone('tower'));
    body.querySelector('#go-boss-btn').addEventListener('click', () => enterHuntingZone('boss'));
    body.querySelectorAll('[data-enter-map]').forEach((b) => {
      b.addEventListener('click', () => enterHuntingZone('dungeon', Number(b.getAttribute('data-enter-map'))));
    });
  });
}

// 7. MODAL TÔNG MÔN RIÊNG GỌN GÀNG
function openSectModal() {
  openModal('⛩ TAM ĐẠI TÔNG MÔN • BÁI SƯ & NHẬN BỔNG LỘC', (body) => {
    const canClaim = state.sectId && (Date.now() - state.lastSectClaim >= 60_000);
    const sectsHtml = SECTS.map((s) => {
      const joined = state.sectId === s.id;
      return `
        <div class="pixel-slot p-3 flex items-center justify-between gap-3 ${joined ? 'ring-2 ring-[#f7e2a4]' : ''}">
          <div>
            <div class="font-black text-sm text-[#f7e2a4]">${joined ? '★ ' : ''}${s.name}</div>
            <div class="text-xs text-[#e4e4e7] mt-0.5">${s.bonusDesc}</div>
          </div>
          <button data-join-sect="${s.id}" class="${joined ? 'pixel-btn' : 'pixel-btn-gold'} px-3 py-1.5 text-xs shrink-0">${joined ? 'Đệ tử bản môn' : 'Bái nhập'}</button>
        </div>
      `;
    }).join('');

    const elderUrl = getHiBitPortraitUrl('npc', 'elder');
    body.innerHTML = `
      <div class="space-y-3">
        ${elderUrl ? `
          <div class="pixel-slot p-2.5 flex items-center gap-3 border-[#d4b06a]">
            <img src="${elderUrl}" class="w-12 h-12 object-contain border border-[#8a682d] bg-[#090910] p-1 shrink-0" />
            <div class="text-xs text-[#e4e4e7]">
              <b class="text-[#f7e2a4]">Thanh Vân Chưởng Môn:</b> “Đạo hữu chọn một trong Tam Đại Tông Môn để thọ nhận tâm pháp hộ tông và lĩnh bổng lộc Linh Thạch, Tiên Ngọc định kỳ!”
            </div>
          </div>` : ''}
        ${state.sectId ? `
          <div class="pixel-slot p-2.5 flex items-center justify-between border-[#34d399]">
            <span class="text-xs text-[#6ee7b7] font-bold">🎁 Bổng lộc Tông Môn dành cho đệ tử (Nhận mỗi 60 giây):</span>
            <button id="btn-claim-sect-sal" class="${canClaim ? 'pixel-btn-gold' : 'pixel-btn'} px-3 py-1 text-xs">${canClaim ? 'Nhận Bổng Lộc Ngay!' : 'Đang hồi kỳ phát...'}</button>
          </div>` : ''}
        <div class="grid grid-cols-1 gap-2.5">${sectsHtml}</div>
      </div>
    `;

    body.querySelectorAll('[data-join-sect]').forEach((b) => {
      b.addEventListener('click', () => { state.sectId = b.getAttribute('data-join-sect'); sfx.playQi(); toast('Bái nhập Tông Môn thành công!'); saveState(); refreshHUD(); openSectModal(); });
    });
    body.querySelector('#btn-claim-sect-sal')?.addEventListener('click', () => {
      if (Date.now() - state.lastSectClaim < 60_000) { toast('Chưa tới kỳ phát bổng lộc tiếp theo!'); return; }
      state.lastSectClaim = Date.now();
      state.stones += 320;
      state.jade += (state.sectId === 'zelda_dien' ? 25 : 12);
      sfx.playRefine(true);
      toast('Nhận bổng lộc Tông Môn: +320 Linh Thạch & Tiên Ngọc!');
      saveState(); refreshHUD(); openSectModal();
    });
  });
}

// 8. MODAL NHIỆM VỤ ĐẠO LỘ & NHẬP GIFTCODE ZELDA PHONE
function openQuestGiftModal() {
  openModal('🎁 NHIỆM VỤ ĐẠO LỘ & GIFTCODE ZELDA PHONE', (body) => {
    const questsHtml = QUEST_LIST.map((q) => {
      const claimed = state.claimedQuests.includes(q.id);
      const done = q.check(state);
      return `
        <div class="pixel-slot p-2.5 flex items-center justify-between gap-2 ${claimed ? 'opacity-45' : ''}">
          <div class="text-xs">
            <div class="font-bold text-[#f2efe6]">${q.text}</div>
            <div class="text-[11px] text-[#f7e2a4] mt-0.5">Thưởng: +${q.rewardJade} Tiên Ngọc • +${fmtNum(q.rewardStone)} Linh Thạch</div>
          </div>
          ${claimed
            ? `<span class="text-[11px] text-[#6ee7b7] font-bold shrink-0">✓ Đã nhận</span>`
            : (done ? `<button data-claim-q="${q.id}" class="pixel-btn-gold px-3 py-1 text-xs shrink-0">Nhận Quà</button>` : `<span class="text-[11px] text-[#a1a1aa] shrink-0">Đang làm</span>`)}
        </div>
      `;
    }).join('');

    const elderUrl = getHiBitPortraitUrl('npc', 'elder');
    body.innerHTML = `
      <div class="space-y-3">
        <div class="pixel-slot p-3 flex flex-wrap items-center justify-between gap-2 border-[#d4b06a]">
          <div class="flex items-center gap-2.5">
            ${elderUrl ? `<img src="${elderUrl}" class="w-11 h-11 object-contain border border-[#8a682d] bg-[#090910] p-1 shrink-0" />` : ''}
            <div>
              <div class="text-xs font-black text-[#f7e2a4]">🎁 NHẬP MÃ QUÀ TẶNG (GIFTCODE):</div>
              <div class="text-[11px] text-[#a1a1aa]">Mã tân thủ shop: <b class="text-[#6ee7b7]">ZELDAPHONE</b> • <b class="text-[#6ee7b7]">CUUTHIEN999</b> • <b class="text-[#6ee7b7]">KIMDAN888</b></div>
            </div>
          </div>
          <div class="flex gap-1.5">
            <input id="code-in" type="text" placeholder="Nhập mã code..." class="bg-[#08080b] border-2 border-[#8a682d] px-2.5 py-1 text-xs text-white uppercase w-40" />
            <button id="code-btn" class="pixel-btn-gold px-3.5 py-1 text-xs">Đổi Quà</button>
          </div>
        </div>
        <div class="text-xs font-extrabold text-[#6ee7b7]">📌 CHUỖI NHIỆM VỤ ĐẠO LỘ:</div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">${questsHtml}</div>
      </div>
    `;

    body.querySelectorAll('[data-claim-q]').forEach((b) => {
      b.addEventListener('click', () => {
        const q = QUEST_LIST.find((x) => x.id === b.getAttribute('data-claim-q'));
        if (!q || state.claimedQuests.includes(q.id) || !q.check(state)) return;
        state.claimedQuests.push(q.id); state.jade += q.rewardJade; state.stones += q.rewardStone;
        sfx.playBreakthroughSuccess(); saveState(); refreshHUD(); openQuestGiftModal();
      });
    });

    body.querySelector('#code-btn').addEventListener('click', () => {
      const c = (body.querySelector('#code-in').value || '').trim().toUpperCase();
      if (!c || state.usedCodes.includes(c) || !GIFTCODES[c]) { toast('Mã Giftcode không hợp lệ hoặc đã nhận rồi!'); return; }
      const rw = GIFTCODES[c];
      state.usedCodes.push(c);
      if (rw.jade) state.jade += rw.jade;
      if (rw.stones) state.stones += rw.stones;
      if (rw.pillTrib) state.pills.pill_trib = (state.pills.pill_trib || 0) + rw.pillTrib;
      if (rw.relicZ) state.bag.push({ uid: 'z_relic_' + Date.now(), slot: 'relic', name: 'Pháp Luân Hoàng Kim [Z]', rarity: 3, level: 5, enh: 3, baseVal: 110 });
      sfx.playBreakthroughSuccess(); toast(rw.msg); saveState(); refreshHUD(); openQuestGiftModal();
    });
  });
}

// 9. MODAL CÀI ĐẶT, ÂM THANH & TỰ ĐỘNG CẬP NHẬT (CHUẨN HỆ SINH THÁI ZELDA PHONE)
function openSettingsAndUpdateModal() {
  openModal('⚙ CÀI ĐẶT • ÂM THANH & TỰ ĐỘNG CẬP NHẬT', (body) => {
    body.innerHTML = `
      <div class="space-y-3">
        <!-- Khối Logo & Tự Động Cập Nhật chuẩn ZELDA PHONE -->
        <div class="pixel-slot p-3.5 space-y-2.5 border-[#d4b06a]">
          <div class="flex flex-wrap items-center justify-between gap-2.5">
            <div class="flex items-center gap-3">
              <img src="./icon.png" alt="Icon" class="w-12 h-12 border border-[#f7e2a4] bg-[#0b0b0d] object-contain shrink-0" />
              <img src="./assets/game-logo.png" alt="Cửu Thiên Pixel" class="h-12 w-auto object-contain hidden sm:block shrink-0" />
              <div>
                <div class="text-sm font-black text-[#f7e2a4]">Cửu Thiên Pixel • Bản v${WEB_VERSION}</div>
                <div class="text-[11px] text-[#6ee7b7]">Kênh tự cập nhật ZELDA PHONE • ${appInfo.lastCheckText}</div>
              </div>
            </div>
            <button id="btn-check-upd-now" class="pixel-btn-gold px-3.5 py-1.5 text-xs">🔄 Kiểm tra bản mới</button>
          </div>

          <div class="text-xs text-[#d4d4d8] leading-relaxed">
            Tự động nhận bản cập nhật mới từ máy chủ <b>ZELDA PHONE</b> ngay trong nền game (cả gói tính năng OTA lẫn bản cài đặt APK mới) mà <b>giữ nguyên 100% dữ liệu nhân vật đang tu luyện</b>.
          </div>

          <div class="flex flex-wrap gap-2 pt-1">
            <button id="btn-show-whatsnew" class="pixel-btn px-3 py-1 text-xs text-[#f7e2a4]">✨ Xem Có gì mới (v${WEB_VERSION})</button>
            <button id="btn-demo-upd-popup" class="pixel-btn px-3 py-1 text-xs text-[#6ee7b7]">🚀 Xem thử Popup Khi Có Bản Mới</button>
          </div>
        </div>

        <!-- Khối Âm Thanh, Tốc Độ Nhịp Game & Điều Khiển -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div class="pixel-slot p-3 flex items-center justify-between gap-2">
            <div>
              <div class="text-xs font-extrabold text-[#f2efe6]">🎵 Nhạc & SFX</div>
              <div class="text-[11px] text-[#a1a1aa]">Nhạc+SFX / Chỉ SFX / Tắt</div>
            </div>
            <button id="btn-modal-sound" class="pixel-btn-gold px-2.5 py-1.5 text-xs shrink-0">${sfx.getModeLabel()}</button>
          </div>

          <div class="pixel-slot p-3 flex items-center justify-between gap-2">
            <div>
              <div class="text-xs font-extrabold text-[#6ee7b7]">⏱ Nhịp độ Game</div>
              <div class="text-[11px] text-[#a1a1aa]">Chỉnh tốc độ di chuyển & chiến đấu</div>
            </div>
            <button id="btn-modal-speed" class="pixel-btn-gold px-2.5 py-1.5 text-xs shrink-0">${getSpeedLabel(state.gameSpeed || 1.0)}</button>
          </div>

          <div class="pixel-slot p-3 flex items-center justify-between gap-2">
            <div>
              <div class="text-xs font-extrabold text-[#fda4af]">↺ Tu lại từ đầu</div>
              <div class="text-[11px] text-[#a1a1aa]">Xóa dữ liệu thử nghiệm</div>
            </div>
            <button id="btn-reset-all" class="pixel-btn px-2.5 py-1.5 text-xs text-[#fda4af] shrink-0">Tạo lại</button>
          </div>
        </div>

        <!-- Bảng Phím Tắt Nhanh -->
        <div class="pixel-slot p-2.5 text-[11px] text-[#a1a1aa] flex flex-wrap justify-between gap-2">
          <span>🎮 Di chuyển: <b class="text-[#f2efe6]">D-Pad / WASD</b></span>
          <span>⚔ Trảm kiếm: <b class="text-[#f2efe6]">J / Space</b></span>
          <span>💨 Lướt né: <b class="text-[#f2efe6]">K / Shift</b></span>
          <span>🔥 Hóa Thần: <b class="text-[#f2efe6]">Phím R</b></span>
          <span>✨ Tuyệt kỹ: <b class="text-[#f2efe6]">Phím 1–4</b></span>
        </div>
      </div>
    `;

    body.querySelector('#btn-check-upd-now').addEventListener('click', async () => {
      await checkForUpdates(true);
      openSettingsAndUpdateModal();
    });
    body.querySelector('#btn-show-whatsnew').addEventListener('click', () => showWhatsNewDialog());
    body.querySelector('#btn-demo-upd-popup').addEventListener('click', () => previewUpdatePopupDemo());
    body.querySelector('#btn-modal-sound').addEventListener('click', () => {
      sfx.cycleMode();
      openSettingsAndUpdateModal();
    });
    body.querySelector('#btn-modal-speed').addEventListener('click', () => {
      const cur = state.gameSpeed || 1.0;
      state.gameSpeed = cur === 1.0 ? 0.8 : (cur <= 0.82 ? 1.25 : 1.0);
      sfx.playUiClick();
      saveState();
      toast(`Đã chuyển nhịp độ game sang: ${getSpeedLabel(state.gameSpeed)}`);
      openSettingsAndUpdateModal();
    });
    body.querySelector('#btn-reset-all').addEventListener('click', () => {
      if (confirm('Bạn có chắc muốn tạo lại nhân vật mới từ đầu không?')) {
        localStorage.removeItem(SAVE_KEY);
        state = createDefaultState();
        enterHub(true);
        refreshHUD();
        closeModal();
        toast('Đã khởi tạo lại hành trình Tu Tiên mới!');
      }
    });
  });
}

function openEncounterModal() {
  if (!activeEncounter) return;
  const enc = activeEncounter;
  openModal('✨ KỲ NGỘ TIÊN DUYÊN', (body) => {
    body.innerHTML = `
      <div class="space-y-3">
        <div class="pixel-slot p-3"><div class="font-extrabold text-sm text-[#f7e2a4]">${enc.title}</div><div class="text-xs text-[#f2efe6] mt-1">${enc.desc}</div></div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button id="enc-a" class="pixel-btn-gold p-2.5 text-left text-xs font-bold">👉 ${enc.optA.label}</button>
          <button id="enc-b" class="pixel-btn p-2.5 text-left text-xs font-bold text-[#6ee7b7]">👉 ${enc.optB.label}</button>
        </div>
      </div>
    `;
    const choose = (opt) => {
      const st = calcHeroStats();
      if (opt.expPct) state.exp += Math.floor(st.realm.maxExp * opt.expPct);
      if (opt.stones) state.stones += opt.stones;
      if (opt.jade) state.jade += opt.jade;
      if (opt.pillId) state.pills[opt.pillId] = (state.pills[opt.pillId] || 0) + 1;
      if (opt.equipDrop && state.bag.length < 36) state.bag.push(createRandomEquip(2, false));
      activeEncounter = null;
      document.getElementById('btn-encounter').classList.add('hidden');
      sfx.playBreakthroughSuccess(); toast(opt.rewardText); saveState(); refreshHUD(); closeModal();
    };
    body.querySelector('#enc-a').addEventListener('click', () => choose(enc.optA));
    body.querySelector('#enc-b').addEventListener('click', () => choose(enc.optB));
  });
}

// ============================================================================
// GẮN SỰ KIỆN GIAO DIỆN & KHỞI ĐỘNG KÊNH TỰ ĐỘNG CẬP NHẬT
// ============================================================================
function bindUI() {
  setupVirtualJoystick();

  const bindCombatBtn = (id, fn, holdable = false) => {
    const el = document.getElementById(id);
    if (!el) return;
    let lastTriggerAt = 0;
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      lastTriggerAt = Date.now();
      if (holdable) holdingAttack = true;
      fn();
    });
    el.addEventListener('click', (e) => {
      e.preventDefault();
      if (Date.now() - lastTriggerAt > 260) fn();
    });
  };

  bindCombatBtn('btn-atk', triggerBasicAttack, true);
  window.addEventListener('pointerup', () => { holdingAttack = false; });
  window.addEventListener('pointercancel', () => { holdingAttack = false; });

  bindCombatBtn('btn-dash', triggerDash);
  bindCombatBtn('btn-rage', triggerRageTransform);
  bindCombatBtn('btn-sk-1', () => castSkill('sword_rain'));
  bindCombatBtn('btn-sk-2', () => castSkill('thunder_palm'));
  bindCombatBtn('btn-sk-3', () => castSkill('lotus_heal'));
  bindCombatBtn('btn-sk-4', () => castSkill('crimson_flame'));

  document.getElementById('btn-interact').addEventListener('click', triggerInteract);
  document.getElementById('btn-top-trib')?.addEventListener('click', startActionTribulation);
  document.getElementById('btn-open-maps').addEventListener('click', openMapSelectModal);
  document.getElementById('btn-return-hub').addEventListener('click', () => {
    toast('Thu kiếm ngự phong trở về Động Phủ!');
    enterHub(true);
  });

  // 6 Ô Dock Tính Năng Trực Quan Ở Giữa Đáy + Hồ Sơ Góc Trái
  document.getElementById('card-hero-profile').addEventListener('click', () => openHeroModal('equip'));
  document.getElementById('dock-hero').addEventListener('click', () => openHeroModal('equip'));
  document.getElementById('dock-skills').addEventListener('click', openSkillsModal);
  document.getElementById('dock-abode').addEventListener('click', () => openAbodeModal('pill'));
  document.getElementById('dock-companion').addEventListener('click', () => openCompanionAndPetModal('companion'));
  document.getElementById('dock-duel').addEventListener('click', openDuelModal);
  document.getElementById('dock-sect').addEventListener('click', openSectModal);

  // Nút Tiện Ích Góc Phải Trên
  document.getElementById('btn-quests-gift').addEventListener('click', openQuestGiftModal);
  document.getElementById('btn-settings').addEventListener('click', openSettingsAndUpdateModal);

  document.getElementById('btn-autopilot').addEventListener('click', () => {
    state.autoPilot = !state.autoPilot;
    if (state.autoPilot && currentZone.type === 'hub') {
      enterHuntingZone('dungeon', Math.min(DUNGEONS.length - 1, Math.floor(state.levelIndex / 4)));
    }
    saveState();
    refreshHUD();
  });

  document.getElementById('btn-encounter').addEventListener('click', openEncounterModal);

  document.getElementById('modal-close').addEventListener('click', () => {
    if (document.getElementById('modal-overlay').dataset.locked === '1') return;
    closeModal();
  });
  document.getElementById('modal-overlay').addEventListener('click', (e) => {
    if (e.target.id === 'modal-overlay' && e.currentTarget.dataset.locked !== '1') closeModal();
  });

  // Màn hình Logo Khai Mở Tiên Giới: chạm 1 cái vào ngay hoặc tự mở nhẹ nhàng sau 1.45s
  const introEl = document.getElementById('intro-splash');
  if (introEl) {
    let dismissed = false;
    const hideIntro = () => {
      if (dismissed) return;
      dismissed = true;
      introEl.classList.add('opacity-0', 'pointer-events-none');
      setTimeout(() => introEl.classList.add('hidden'), 520);
    };
    introEl.addEventListener('pointerdown', () => { sfx.init(); hideIntro(); });
    setTimeout(hideIntro, 1500);
  }
}

populateStaticIcons();
bindUI();
enterHub(true);
refreshHUD();

// Nạp trọn bộ 26 Sprite Pixel Art 16-Bit mới từ Gemini (tách nền trong suốt 151KB siêu nhẹ)
loadGeminiPixelSprites(() => {
  refreshHUD();
});

// Khởi động hệ thống Tự Động Cập Nhật trong game chuẩn ZELDA PHONE
initAutoUpdater({
  toast,
  openUpdateDialog: (title, html, bindFn) => {
    openModal(title, (body) => {
      body.innerHTML = html;
      if (bindFn) bindFn(body, closeModal);
    });
  }
});

requestAnimationFrame(mainLoop);
