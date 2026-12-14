// ============================================================================
// CỬU THIÊN PIXEL - CƠ SỞ DỮ LIỆU CẢNH GIỚI, PHÁP BẢO, ĐAN DƯỢC & BÍ CẢNH
// ============================================================================

export const MAJOR_REALMS = [
  { id: 0, name: 'Phàm Nhân', spriteStage: 1, swords: 0, baseRate: 98, atkMul: 1.0, qiBase: 8 },
  { id: 1, name: 'Luyện Khí', spriteStage: 1, swords: 1, baseRate: 90, atkMul: 1.8, qiBase: 22 },
  { id: 2, name: 'Trúc Cơ', spriteStage: 1, swords: 2, baseRate: 80, atkMul: 3.4, qiBase: 60 },
  { id: 3, name: 'Kim Đan', spriteStage: 2, swords: 3, baseRate: 70, atkMul: 6.5, qiBase: 165 },
  { id: 4, name: 'Nguyên Anh', spriteStage: 2, swords: 4, baseRate: 62, atkMul: 12.5, qiBase: 450 },
  { id: 5, name: 'Hóa Thần', spriteStage: 3, swords: 5, baseRate: 55, atkMul: 25.0, qiBase: 1200 },
  { id: 6, name: 'Luyện Hư', spriteStage: 3, swords: 5, baseRate: 50, atkMul: 50.0, qiBase: 3200 },
  { id: 7, name: 'Hợp Thể', spriteStage: 3, swords: 6, baseRate: 45, atkMul: 98.0, qiBase: 8500 },
  { id: 8, name: 'Đại Thừa', spriteStage: 3, swords: 6, baseRate: 40, atkMul: 195.0, qiBase: 22000 },
  { id: 9, name: 'Độ Kiếp Tiên', spriteStage: 3, swords: 7, baseRate: 35, atkMul: 400.0, qiBase: 60000 }
];

export const SUB_REALMS = ['Sơ Kỳ', 'Trung Kỳ', 'Hậu Kỳ', 'Viên Mãn'];

export function getRealmInfo(levelIndex) {
  const clamped = Math.min(levelIndex, MAJOR_REALMS.length * 4 - 1);
  const majorIdx = Math.floor(clamped / 4);
  const subIdx = clamped % 4;
  const major = MAJOR_REALMS[majorIdx];
  const isMajorTribulation = (subIdx === 3); // Đỉnh viên mãn lên đại cảnh giới mới -> Độ Thiên Kiếp 9 đạo!
  const maxExp = Math.floor(100 * Math.pow(1.46, clamped));
  const successRate = isMajorTribulation ? major.baseRate : Math.min(98, major.baseRate + 15);
  return {
    levelIndex: clamped,
    majorIdx,
    subIdx,
    major,
    fullName: `${major.name} • ${SUB_REALMS[subIdx]}`,
    shortBadge: major.name.toUpperCase(),
    isMajorTribulation,
    maxExp,
    baseSuccessRate: successRate,
    qiPerSec: Math.floor(major.qiBase * (1 + subIdx * 0.32)),
    baseAtk: Math.floor(24 * Math.pow(1.34, clamped)),
    baseHp: Math.floor(220 * Math.pow(1.35, clamped)),
    baseDef: Math.floor(8 * Math.pow(1.3, clamped))
  };
}

export const CULTIVATION_PATHS = {
  sword: {
    id: 'sword',
    name: 'Kiếm Tu',
    color: '#f7e2a4',
    desc: '+30% Tỷ lệ Bạo kích, +35% Công kích Phi Kiếm, thêm 1 Phi Kiếm bay hộ thể.',
    atkBonus: 0.35,
    hpBonus: 0,
    qiBonus: 0.1,
    critBonus: 30,
    tribBonus: 0
  },
  body: {
    id: 'body',
    name: 'Thể Tu',
    color: '#fb923c',
    desc: '+50% Sinh lực & Phòng thủ, phản chấn 25% sát thương quái, +12% tỷ lệ Độ Kiếp.',
    atkBonus: 0.15,
    hpBonus: 0.5,
    qiBonus: 0.05,
    critBonus: 8,
    tribBonus: 12
  },
  magic: {
    id: 'magic',
    name: 'Pháp Tu',
    color: '#6ee7b7',
    desc: '+35% Tốc độ hấp thụ Linh Khí, +45% Sát thương Kỹ năng Ngũ Hành.',
    atkBonus: 0.2,
    hpBonus: 0.15,
    qiBonus: 0.35,
    critBonus: 15,
    tribBonus: 5
  }
};

export const EQUIP_SLOTS = [
  { id: 'weapon', name: 'Phi Kiếm', icon: 'weapon', statType: 'atk' },
  { id: 'armor', name: 'Đạo Bào', icon: 'armor', statType: 'hp' },
  { id: 'amulet', name: 'Hộ Phù', icon: 'amulet', statType: 'def' },
  { id: 'ring', name: 'Linh Giới', icon: 'ring', statType: 'atk' },
  { id: 'seal', name: 'Pháp Ấn', icon: 'seal', statType: 'hp' },
  { id: 'relic', name: 'Bản Mệnh [Z]', icon: 'relic_z', statType: 'all' }
];

export const RARITIES = [
  { id: 0, name: 'Phàm Phẩm', color: '#9ca3af', mul: 1.0 },
  { id: 1, name: 'Linh Phẩm', color: '#34d399', mul: 1.65 },
  { id: 2, name: 'Tiên Phẩm', color: '#c084fc', mul: 2.6 },
  { id: 3, name: 'Thần Khí [Z]', color: '#f7e2a4', mul: 4.2 }
];

export const ITEM_NAMES = {
  weapon: ['Thanh Phong Kiếm', 'Hàn Thiết Kiếm', 'Tử Điện Phi Kiếm', 'Hoàng Kim Thần Kiếm [Z]'],
  armor: ['Thanh Vân Đạo Bào', 'Huyền Thiết Giáp', 'Tử Kim Tiên Y', 'Hắc Kim Hoàng Bào [Z]'],
  amulet: ['Bình An Ngọc Bội', 'Tụ Linh Hộ Phù', 'Càn Khôn Ngọc Giản', 'Chân Long Thần Phù [Z]'],
  ring: ['Thiết Chỉ Hoàn', 'Thanh Ngọc Giới', 'Không Gian Tiên Giới', 'Cửu Thiên Thần Giới [Z]'],
  seal: ['Trấn Yêu Ấn', 'Ngũ Lôi Pháp Ấn', 'Phiên Thiên Tiên Ấn', 'Thái Cực Hoàng Ấn [Z]'],
  relic: ['Linh Châu Hộ Thể', 'Thanh Liên Bảo Đăng', 'Hỗn Độn Chung', 'Pháp Luân Hoàng Kim [Z]']
};

export const SKILLS = [
  {
    id: 'sword_rain',
    name: 'Vạn Kiếm Quy Tông',
    icon: 'sk_sword_rain',
    element: 'Kim',
    color: '#f7e2a4',
    cooldown: 5,
    dmgMul: 2.6,
    costStone: 80,
    type: 'active',
    desc: 'Triệu hồi mưa phi kiếm hoàng kim trút xuống mục tiêu.'
  },
  {
    id: 'thunder_palm',
    name: 'Cửu Thiên Lôi Pháp',
    icon: 'sk_thunder',
    element: 'Lôi',
    color: '#c084fc',
    cooldown: 7,
    dmgMul: 3.4,
    costStone: 160,
    type: 'active',
    desc: 'Giáng thiên lôi tím xuyên phá hộ giáp và làm choáng yêu thú.'
  },
  {
    id: 'lotus_heal',
    name: 'Thanh Liên Hồi Xuân',
    icon: 'sk_lotus_heal',
    element: 'Mộc',
    color: '#34d399',
    cooldown: 9,
    healPct: 0.38,
    dmgMul: 1.2,
    costStone: 220,
    type: 'active',
    desc: 'Hồi ngay 38% Sinh lực tối đa và đẩy lùi kẻ địch áp sát.'
  },
  {
    id: 'crimson_flame',
    name: 'Phần Thiên Hỏa Long',
    icon: 'sk_fire_dragon',
    element: 'Hỏa',
    color: '#fb7185',
    cooldown: 11,
    dmgMul: 4.8,
    costStone: 350,
    type: 'active',
    desc: 'Phóng Cự Hỏa Long xuyên bản đồ thiêu đốt hàng loạt quái.'
  },
  {
    id: 'qi_art',
    name: 'Thái Thượng Tụ Linh Quyết',
    icon: 'skill',
    element: 'Tâm Pháp',
    color: '#6ee7b7',
    costStone: 120,
    type: 'passive_qi',
    desc: 'Bị động: Mỗi cấp tăng +18% tốc độ hấp thụ Linh Khí.'
  },
  {
    id: 'golden_body',
    name: 'Bất Diệt Kim Thân Quyết',
    icon: 'armor',
    element: 'Tâm Pháp',
    color: '#d4b06a',
    costStone: 150,
    type: 'passive_stat',
    desc: 'Bị động: Mỗi cấp tăng +15% Công kích & Sinh lực cơ bản.'
  }
];

export const HERBS = [
  { id: 'tu_khi', name: 'Tụ Khí Thảo', growSec: 8, seedCost: 15, color: '#6ee7b7' },
  { id: 'huyet_lien', name: 'Huyết Liên Hoa', growSec: 14, seedCost: 35, color: '#fb7185' },
  { id: 'tu_duong', name: 'Tử Dương Thảo', growSec: 22, seedCost: 75, color: '#c084fc' },
  { id: 'thien_loi', name: 'Thiên Lôi Quả', growSec: 32, seedCost: 140, color: '#f7e2a4' }
];

export const PILL_RECIPES = [
  {
    id: 'pill_exp',
    name: 'Tụ Khí Linh Đan',
    herbId: 'tu_khi',
    herbNeed: 2,
    stoneCost: 30,
    desc: 'Uống tăng ngay lượng lớn Tu Vi cảnh giới hiện tại.',
    effectText: '+45% Thanh Tu Vi'
  },
  {
    id: 'pill_trib',
    name: 'Độ Kiếp Kim Đan',
    herbId: 'thien_loi',
    herbNeed: 1,
    stoneCost: 90,
    desc: 'Tăng +20% tỷ lệ thành công cho lần Độ Kiếp tiếp theo.',
    effectText: '+20% Tỷ lệ Độ Kiếp'
  },
  {
    id: 'pill_atk',
    name: 'Long Lực Tiên Đan',
    herbId: 'huyet_lien',
    herbNeed: 2,
    stoneCost: 80,
    desc: 'Tẩy tủy kinh mạch, tăng vĩnh viễn +25 Công kích & +120 Máu.',
    effectText: '+25 Công, +120 Máu vĩnh viễn'
  },
  {
    id: 'pill_qi',
    name: 'Tử Dương Chân Đan',
    herbId: 'tu_duong',
    herbNeed: 2,
    stoneCost: 140,
    desc: 'Khai mở đan điền, tăng vĩnh viễn +15 Linh Khí/giây.',
    effectText: '+15 Linh Khí/giây vĩnh viễn'
  }
];

export const SPIRIT_BEASTS = [
  { id: 'turtle', name: 'Huyền Quy Linh Thú', rarity: 1, atkPct: 0.18, hpBonusPct: 0.2, desc: 'Linh quy hộ chủ, tăng 20% Sinh lực và phun thủy tiễn.' },
  { id: 'tiger', name: 'Bạch Hổ Chiến Linh', rarity: 2, atkPct: 0.32, hpBonusPct: 0.08, desc: 'Chúa tể sơn lâm, phóng kiếm khí hàn băng cực mạnh.' },
  { id: 'phoenix', name: 'Thanh Loan Tiên Điểu', rarity: 2, atkPct: 0.28, qiBonusPct: 0.22, desc: 'Chim thần tiên giới, tăng 22% tốc độ Tụ Linh và phun chân hỏa.' },
  { id: 'fox', name: 'Cửu Vĩ Thiên Hồ', rarity: 2, atkPct: 0.35, critBonus: 12, desc: 'Hồ ly chín đuôi, tăng +12% Bạo kích và bắn mị hỏa.' },
  { id: 'z_qilin', name: 'Hoàng Kim Kỳ Lân [Z]', rarity: 3, atkPct: 0.6, hpBonusPct: 0.25, qiBonusPct: 0.25, desc: 'Thần thú tối thượng ZELDA PHONE: +25% Máu, +25% Tụ Linh, bắn Lôi Kim Pháo!' }
];

export const DUNGEONS = [
  { id: 0, name: 'Rừng Hắc Phong', recRealm: 'Phàm Nhân+', sprite: 'wolf', monsterName: 'Hắc Phong Yêu Lang', hp: 190, atk: 18, stone: 38, exp: 42, dropTier: 0 },
  { id: 1, name: 'Hang Huyết Dực', recRealm: 'Luyện Khí+', sprite: 'bat', monsterName: 'Huyết Dực Yêu Dơi', hp: 560, atk: 44, stone: 95, exp: 110, dropTier: 1 },
  { id: 2, name: 'Đầm Độc Xà Tinh', recRealm: 'Trúc Cơ+', sprite: 'snake', monsterName: 'Huyết Nhãn Xà Tinh', hp: 1850, atk: 115, stone: 240, exp: 290, dropTier: 1 },
  { id: 3, name: 'Cổ Điện Khôi Lỗi', recRealm: 'Kim Đan+', sprite: 'golem', monsterName: 'Kim Giáp Khôi Lỗi', hp: 6400, atk: 310, stone: 620, exp: 780, dropTier: 2 },
  { id: 4, name: 'Hỏa Diệm Sơn Mạch', recRealm: 'Nguyên Anh+', sprite: 'qilin_demon', monsterName: 'Xích Viêm Ma Thú', hp: 24000, atk: 880, stone: 1650, exp: 2200, dropTier: 2 },
  { id: 5, name: 'Thâm Uyên Ma Long', recRealm: 'Hóa Thần+', sprite: 'dragon', monsterName: 'Hắc Long Phân Thân', hp: 95000, atk: 2400, stone: 4800, exp: 6500, dropTier: 3 }
];

export const SECTS = [
  { id: 'kiem_tong', name: 'Thanh Vân Kiếm Tông', bonusDesc: '+20% Sát thương Kiếm & nhận 200 Linh thạch/lần bổng lộc', atkPct: 0.2, qiPct: 0 },
  { id: 'dan_coc', name: 'Vạn Được Đan Cốc', bonusDesc: '+25% Tốc độ hấp thụ Linh Khí & +10% tỷ lệ Đan Cực Phẩm', atkPct: 0.05, qiPct: 0.25 },
  { id: 'zelda_dien', name: 'Cửu Thiên Hoàng Điện [Z]', bonusDesc: '+15% Công kích, +15% Tụ Linh & thưởng Tiên Ngọc mỗi kỳ', atkPct: 0.15, qiPct: 0.15 }
];

export const RANDOM_ENCOUNTERS = [
  {
    title: 'Cao Nhân Ẩn Thế Truyền Công',
    desc: 'Một vị lão đạo nhân râu bạc ngồi bên vách đá vẫy gọi bạn lại gần bàn luận đạo pháp.',
    optA: { label: 'Cung kính hành lễ thỉnh giáo', rewardText: 'Lão đạo mỉm cười truyền ngay 1 luồng chân khí tinh thuần!', expPct: 0.55, jade: 15 },
    optB: { label: 'Dâng 1 chén trà linh thảo', rewardText: 'Lão đạo tặng lại túi Linh Thạch hậu hĩnh!', stones: 320, jade: 25 }
  },
  {
    title: 'Hang Cổ Dưới Vực Sâu',
    desc: 'Một tia hào quang hoàng kim lóe lên từ khe vực sâu phủ đầy mây mù phía dưới.',
    optA: { label: 'Ngự kiếm lao xuống thám hiểm', rewardText: 'Nhặt được 1 Pháp Bảo cổ đại còn nguyên linh tính!', equipDrop: true, jade: 10 },
    optB: { label: 'Thu gom Linh Thạch quanh miệng vực', rewardText: 'An toàn thu về lượng lớn Linh Thạch lộ thiên!', stones: 420 }
  },
  {
    title: 'Thương Nhân Hắc Thị Bí Ẩn',
    desc: 'Thương nhân đeo mặt nạ đồng xuất hiện trong làn sương, bày bán hộp gấm niêm phong ấn chữ Z.',
    optA: { label: 'Mở hộp gấm cầu cơ duyên', rewardText: 'Hộp gấm tỏa sáng, bên trong có Độ Kiếp Kim Đan & Tiên Ngọc!', pillId: 'pill_trib', jade: 30 },
    optB: { label: 'Trao đổi tin tức tu chân giới', rewardText: 'Tâm cảnh thông suốt, tu vi tăng vọt!', expPct: 0.45, stones: 180 }
  }
];

export const QUEST_LIST = [
  { id: 'q1', text: 'Chạm tụ linh hoặc ngồi thiền đạt Luyện Khí • Sơ Kỳ', check: (s) => s.levelIndex >= 4, rewardJade: 50, rewardStone: 200 },
  { id: 'q2', text: 'Rèn hoặc mặc ít nhất 1 Pháp Bảo bất kỳ', check: (s) => Object.values(s.equipped).some(Boolean), rewardJade: 60, rewardStone: 300 },
  { id: 'q3', text: 'Chiến thắng 3 yêu thú trong Bí Cảnh', check: (s) => s.stats.kills >= 3, rewardJade: 80, rewardStone: 450 },
  { id: 'q4', text: 'Thu hoạch Linh Thảo hoặc luyện thành công 1 mẻ Đan', check: (s) => s.stats.pillsMade >= 1 || s.stats.herbsHarvested >= 1, rewardJade: 80, rewardStone: 500 },
  { id: 'q5', text: 'Ấp nở 1 Linh Thú đồng hành đầu tiên', check: (s) => Object.keys(s.pets).length >= 1, rewardJade: 100, rewardStone: 700 },
  { id: 'q6', text: 'Vượt tầng 3 Tháp Trấn Yêu', check: (s) => s.towerFloor > 3, rewardJade: 120, rewardStone: 1000 },
  { id: 'q7', text: 'Độ Kiếp thành công lên đại cảnh giới Trúc Cơ', check: (s) => s.levelIndex >= 8, rewardJade: 200, rewardStone: 2000 },
  { id: 'q8', text: 'Độ Kiếp thành công lên đại cảnh giới Kim Đan', check: (s) => s.levelIndex >= 12, rewardJade: 350, rewardStone: 5000 }
];

export const GIFTCODES = {
  'ZELDAPHONE': { jade: 300, stones: 1500, relicZ: true, msg: 'Nhận quà thương hiệu ZELDA PHONE: 300 Tiên Ngọc, 1.500 Linh Thạch & Pháp Luân Hoàng Kim [Z]!' },
  'CUUTHIEN999': { jade: 200, stones: 1000, pillTrib: 2, msg: 'Nhận quà Tân Thủ Cửu Thiên: 200 Tiên Ngọc, 1.000 Linh Thạch & 2 Độ Kiếp Kim Đan!' },
  'KIMDAN888': { jade: 188, stones: 1888, msg: 'Nhận lộc Kim Đan: 188 Tiên Ngọc & 1.888 Linh Thạch!' }
};

// ==================== 1. 9 THẺ CƠ DUYÊN HƯ KHÔNG BÍ CẢNH (ROGUELIKE) ====================
export const ROGUELIKE_CARDS = [
  {
    id: 'split_sword',
    name: 'Phân Ảnh Phi Kiếm',
    color: '#f7e2a4',
    icon: 'sk_sword_rain',
    desc: 'Mỗi nhát TRẢM phóng thêm +2 đạo Phi Kiếm song song xuyên kẻ địch.'
  },
  {
    id: 'fire_dash',
    name: 'Hỏa Lưu Thần Bộ',
    color: '#fb7185',
    icon: 'sk_fire_dragon',
    desc: 'Mỗi lần bấm LƯỚT để lại 3 cột chân hỏa thiêu đốt quái đuổi theo!'
  },
  {
    id: 'chain_lightning',
    name: 'Thiên Lôi Cảm Ứng',
    color: '#c084fc',
    icon: 'sk_thunder',
    desc: 'Đòn Bạo Kích có 45% cơ hội tự giáng 1 tia Thiên Lôi nổ lan và làm choáng.'
  },
  {
    id: 'vamp_blade',
    name: 'Huyết Kiếm Hấp Tinh',
    color: '#34d399',
    icon: 'sk_lotus_heal',
    desc: 'Mọi đòn kiếm chuyển hóa 8% sát thương gây ra thành Sinh Lực hồi phục.'
  },
  {
    id: 'giant_power',
    name: 'Bá Vương Cự Kiếm',
    color: '#fde047',
    icon: 'atk_combo',
    desc: 'Tăng ngay +55% Sát thương trong chuyến thám hiểm Hư Không này.'
  },
  {
    id: 'wind_step',
    name: 'Thần Hành Phong Vũ',
    color: '#38bdf8',
    icon: 'dash_boot',
    desc: 'Tăng +35% Tốc độ di chuyển & giảm 45% thời gian hồi Ngự Kiếm Lướt.'
  },
  {
    id: 'rage_surge',
    name: 'Cuồng Ý Hóa Thần',
    color: '#fb923c',
    icon: 'sk_rage',
    desc: 'Tốc độ tích đầy Nộ Hóa Thần nhanh gấp đôi & kéo dài thêm +4 giây biến hình!'
  },
  {
    id: 'jade_shield',
    name: 'Bất Hoại Kim Chung',
    color: '#6ee7b7',
    icon: 'armor',
    desc: 'Tăng +65% Sinh lực tối đa trong Hư Không & hồi đầy 100% Máu ngay lập tức.'
  },
  {
    id: 'zelda_fortune',
    name: 'Hoàng Kim Khí Vận [Z]',
    color: '#f7e2a4',
    icon: 'relic_z',
    desc: '+30% Tỷ lệ Bạo kích & quái Hư Không rớt gấp đôi Linh Thạch!'
  }
];

// ==================== 2. 3 ĐẠO LỮ / HỘ PHÁP ĐỒNG HÀNH (AI TỔ ĐỘI) ====================
export const COMPANIONS = [
  {
    id: 'ice_fairy',
    name: 'Bạch Tuyết Kiếm Tiên',
    role: 'Kiếm Khách Hàn Băng',
    color: '#38bdf8',
    costType: 'stones',
    costVal: 320,
    atkPct: 0.48,
    passiveBonusDesc: '+15% Công kích chủ nhân • Bắn Băng Kiếm làm chậm quái & Hợp Kích Băng Phong.',
    atkBonus: 0.15,
    hpBonus: 0
  },
  {
    id: 'alchemist_girl',
    name: 'Tiểu Đan Sư Linh Nhi',
    role: 'Y Tiên Hồi Phục',
    color: '#34d399',
    costType: 'stones',
    costVal: 550,
    atkPct: 0.35,
    passiveBonusDesc: '+20% Sinh lực chủ nhân • Ném Hỏa Đan nổ lan & cứ 6 giây hồi 16% Máu cho bạn!',
    atkBonus: 0.05,
    hpBonus: 0.2
  },
  {
    id: 'golden_monk',
    name: 'Kim Cương Hộ Pháp [Z]',
    role: 'Thần Tướng Hộ Vệ',
    color: '#f7e2a4',
    costType: 'jade',
    costVal: 90,
    atkPct: 0.72,
    passiveBonusDesc: '+25% Công & +25% Máu • Tung Hợp Kích Kim Cương Chấn Địa làm choáng cả đàn quái!',
    atkBonus: 0.25,
    hpBonus: 0.25
  }
];

// ==================== 3. 6 CAO THỦ LÔI ĐÀI 1V1 & DANH HIỆU PHÁT SÁNG ====================
export const DUEL_RIVALS = [
  {
    rank: 1,
    name: 'Thanh Phong Kiếm Khách',
    realmText: 'Luyện Khí Đỉnh Phong',
    sprite: 'rival_crimson',
    hp: 650,
    atk: 32,
    rewardJade: 40,
    rewardStone: 250,
    title: 'Tân Tú Kiếm Khách',
    titleColor: '#6ee7b7',
    bonusAtkPct: 0.06
  },
  {
    rank: 2,
    name: 'Xích Huyết Ma Quân',
    realmText: 'Trúc Cơ Hậu Kỳ',
    sprite: 'rival_crimson',
    hp: 2100,
    atk: 85,
    rewardJade: 70,
    rewardStone: 600,
    title: 'Trảm Ma Chân Quân',
    titleColor: '#fb7185',
    bonusAtkPct: 0.12
  },
  {
    rank: 3,
    name: 'Tử Điện Chân Nhân',
    realmText: 'Kim Đan Trung Kỳ',
    sprite: 'rival_thunder',
    hp: 6800,
    atk: 230,
    rewardJade: 110,
    rewardStone: 1500,
    title: 'Lôi Đình Bá Chủ',
    titleColor: '#c084fc',
    bonusAtkPct: 0.2
  },
  {
    rank: 4,
    name: 'Hàn Băng Tiên Tử',
    realmText: 'Nguyên Anh Sơ Kỳ',
    sprite: 'rival_thunder',
    hp: 22000,
    atk: 620,
    rewardJade: 160,
    rewardStone: 3800,
    title: 'Hàn Vân Kiếm Thánh',
    titleColor: '#38bdf8',
    bonusAtkPct: 0.3
  },
  {
    rank: 5,
    name: 'Vạn Kiếm Lão Tổ',
    realmText: 'Hóa Thần Viên Mãn',
    sprite: 'rival_sovereign',
    hp: 78000,
    atk: 1750,
    rewardJade: 250,
    rewardStone: 9000,
    title: 'Vạn Kiếm Độc Tôn',
    titleColor: '#fde047',
    bonusAtkPct: 0.42
  },
  {
    rank: 6,
    name: 'Cửu Thiên Chí Tôn [Z]',
    realmText: 'Độ Kiếp Chân Tiên',
    sprite: 'rival_sovereign',
    hp: 260000,
    atk: 4800,
    rewardJade: 500,
    rewardStone: 25000,
    title: '★ CHÍ TÔN HOÀNG KIM [Z] ★',
    titleColor: '#fff7d6',
    bonusAtkPct: 0.6
  }
];
