// ============================================================================
// CỬU THIÊN PIXEL - THƯ VIỆN PIXEL ART ARPG (DI CHUYỂN, CHÉM KIẾM, CÔNG TRÌNH)
// ============================================================================

export const PAL = {
  '.': null,
  'K': '#060608', // Viền đen tuyền
  'D': '#111116', // Đen huyền thiết
  'M': '#1e202b', // Xám tối giáp
  'S': '#333d52', // Lam xám đạo bào
  'L': '#5c6d8c', // Lam sáng nổi khối
  'A': '#a3b1c6', // Thép bạc
  'W': '#f2efe6', // Trắng ngà Ivory ZELDA
  'C': '#d9cfc1', // Kem tối
  'H': '#18161b', // Tóc đen
  'g': '#8a682d', // Vàng đồng sẫm
  'G': '#d4b06a', // Vàng kim ZELDA Logo Gold
  'Y': '#f7e2a4', // Vàng kim sáng
  'U': '#fff9db', // Lõi sáng trắng kim
  'j': '#064e3b', // Ngọc bích sẫm
  'J': '#10b981', // Ngọc bích linh khí
  'E': '#6ee7b7', // Ngọc sáng
  'r': '#5c111f', // Đỏ huyết sẫm
  'R': '#e11d48', // Đỏ yêu ma
  'F': '#fb7185', // Hồng hỏa diệm
  'O': '#f97316', // Cam lửa đan lô
  'p': '#3b1554', // Tím hư không
  'P': '#a855f7', // Tím lôi kiếp
  'V': '#e9d5ff', // Tím nhạt tia chớp
  'B': '#38bdf8'  // Hàn băng lam
};

// Nhân vật Cấp 1 (Phàm Nhân -> Trúc Cơ): Đứng & Bước Chạy 2 Frame (18x21)
export const SPR_HERO_1_IDLE = [
  ".......KKKK.......",
  "......KHHHHK..KK..",
  ".....KHHHHHHKKAAK.",
  ".....KHWWWWWHKAAK.",
  ".....KWWKWWKWKAK..",
  "......KWWWWWKAK...",
  ".....KKSSSSSKK....",
  "....KSSSLWLSSSK...",
  "...KSSSSLWLSSSSK..",
  "...KSSKSSSSSKSSK..",
  "...KWWKGGGGGKWWK..",
  "....KKSSSSSSSKK...",
  "....KSSSSSSSSSK...",
  "....KSSSL.LSSSK...",
  "...KSSSSL.LSSSSK..",
  "...KSSSSL.LSSSSK..",
  "...KSSSK...KSSSK..",
  "...KSSSK...KSSSK..",
  "....KDDK...KDDK...",
  "...KDDDK...KDDDK..",
  "...KKKKK...KKKKK.."
];

export const SPR_HERO_1_RUN = [
  ".......KKKK.......",
  "......KHHHHK..KK..",
  ".....KHHHHHHKKAAK.",
  ".....KHWWWWWHKAAK.",
  ".....KWWKWWKWKAK..",
  "......KWWWWWKAK...",
  ".....KKSSSSSKK....",
  "...KKSSSLWLSSSKK..",
  "..KWWSSSLWLSSSWWK.",
  "...KK.KGGGGGK..KK.",
  "......KSSSSSK.....",
  ".....KSSSSSSSK....",
  "....KSSSL.LSSSK...",
  "...KSSSK...KSSSK..",
  "..KSSSK.....KSSSK.",
  "..KDDK.......KDDK.",
  ".KDDDK.......KDDDK",
  ".KKKKK.......KKKKK"
];

// Nhân vật Cấp 2 (Kim Đan -> Nguyên Anh): Huyền Y Hoàng Kim
export const SPR_HERO_2_IDLE = [
  ".........KKKK.........",
  "........KGYYGK........",
  ".......KHHHHHHK.......",
  ".......KHWWWWWHK......",
  ".......KWWKWWKWK......",
  "........KWWWWWK.......",
  "....KKKKGGGGGGKKKK....",
  "...KGYYGDDDDDDGYYGK...",
  "...KGGDDDDGYGDDDDGGK..",
  "..KDDDDDDDGWGDDDDDDDK.",
  "..KDDKDDDDGYGDDDDKDDK.",
  "..KWWKGGGGYYYGGGGKWWK.",
  "...KKDDDDDDDDDDDDDKK..",
  "....KDDDDDGJGDDDDDK...",
  "...KDDDDDDGJGDDDDDDK..",
  "...KDDDDDG...GDDDDDK..",
  "..KDDDDDDG...GDDDDDDK.",
  "..KKKKKKKK...KKKKKKKK.",
  "....KDDDK.....KDDDK...",
  "....KKKKK.....KKKKK..."
];

export const SPR_HERO_2_RUN = [
  ".........KKKK.........",
  "........KGYYGK........",
  ".......KHHHHHHK.......",
  ".......KHWWWWWHK......",
  ".......KWWKWWKWK......",
  "........KWWWWWK.......",
  "....KKKKGGGGGGKKKK....",
  "..KKGYYGDDDDDDGYYGKK..",
  ".KWWGGDDDDGYGDDDDGGWWK",
  "..KK..KGGGGYYGGGGK.KK.",
  "......KDDDDDDDDDDK....",
  ".....KDDDDGJGDDDDDK...",
  "....KDDDDG...GDDDDDK..",
  "...KDDDDG.....GDDDDDK.",
  "..KKKKKK.......KKKKKK.",
  "..KDDDK.........KDDDK.",
  "..KKKKK.........KKKKK."
];

// Nhân vật Cấp 3 (Hóa Thần -> Độ Kiếp Chân Tiên [Z])
export const SPR_HERO_3_IDLE = [
  ".........KKKKKK.........",
  "........KGYUUYGK........",
  ".......KGYGGGGYGK.......",
  "......KWWWWWWWWWWK......",
  "......KWWGGGGGGWWK......",
  "......KWWWYWWYWWWK......",
  ".....KWWKCWWWWCKWWK.....",
  "...KKKKKGGGGGGGGKKKKK...",
  "..KGYUUGWWWWWWWWGUUYGK..",
  ".KGGWWWGWWDGGDWWGWWWGGK.",
  ".KWWWWWGWWDYYDWWGWWWWWK.",
  "KWWKWWGGGGYUUYGGGGWWKWWK",
  "..KK.KWWWWDDDDWWWWK.KK..",
  ".....KWWWWDDDDWWWWK.....",
  "....KWWWWWDYYDWWWWWK....",
  "....KWWWWGD..DGWWWWK....",
  "...KWWWWG.K..K.GWWWWK...",
  "..KWWWWG..K..K..GWWWWK..",
  "..KKKKKK........KKKKKK..",
  "....KGGK........KGGK....",
  "....KKKK........KKKK...."
];

export const SPR_HERO_3_RUN = [
  ".........KKKKKK.........",
  "........KGYUUYGK........",
  ".......KGYGGGGYGK.......",
  "......KWWWWWWWWWWK......",
  "......KWWGGGGGGWWK......",
  "......KWWWYWWYWWWK......",
  ".....KWWKCWWWWCKWWK.....",
  "..KKKKKKGGGGGGGGKKKKKK..",
  ".KWWYUUGWWWWWWWWGUUYWWK.",
  "..KK..KGGGGYUUYGGGGK.KK.",
  ".....KWWWWDDDDWWWWK.....",
  "....KWWWWWDYYDWWWWWK....",
  "...KWWWWG.....GWWWWWK...",
  "..KWWWWG.......GWWWWWK..",
  "..KKKKK.........KKKKKK..",
  "..KGGK...........KGGK...",
  "..KKKK...........KKKK..."
];

// Hiệu ứng vệt chém Lưỡi Liềm Kiếm Khí (14x18)
export const SPR_SLASH_ARC = [
  "..GGGG........",
  "....GYYGG.....",
  "......GYYYGG..",
  "........GYYUYG",
  ".........GYUUY",
  "..........GUUY",
  "..........GUUY",
  "..........GUUY",
  "..........GUUY",
  "..........GUUY",
  ".........GYUUY",
  "........GYYUYG",
  "......GYYYGG..",
  "....GYYGG.....",
  "..GGGG........"
];

export const SPR_SWORD_V = [
  "..Y..",
  ".GYG.",
  ".GYG.",
  ".GYG.",
  ".GYG.",
  ".GYG.",
  ".GYG.",
  "KYYYK",
  "KGGGK",
  "..W..",
  "..W..",
  ".KYK.",
  "..K.."
];

export const SPR_SWORD_H = [
  ".......KK....",
  ".....KKGYKK..",
  "KWWGGYYYYYYYK",
  ".....KKGYKK..",
  ".......KK...."
];

// Công trình Pixel trong Động Phủ (Town HUB NPCs / Stations)
export const HUB_STRUCTURES = {
  // Đan Lô Bát Quái Khổng Lồ (22x22)
  furnace_big: [
    ".........OOOO.........",
    "........OOYYOO........",
    ".........OYYO.........",
    ".....KKKKKKKKKKKK.....",
    "....KGYYYYYYYYYYGK....",
    "....KGGGGGGGGGGGGK....",
    "...KKOOOOOOOOOOOOKK...",
    "..KOOYYYYYYYYYYYYOOK..",
    ".KOOYGGDDDDDDDDGGYOOK.",
    ".KOOYGDYYYYYYYYDGYOOK.",
    ".KOOYGDYUUUUUUYDGYOOK.",
    ".KOOYGDYYYYYYYYDGYOOK.",
    ".KOOYGGDDDDDDDDGGYOOK.",
    "..KOOOOOOOOOOOOOOOOk..",
    "...KKGGGGGGGGGGGGKK...",
    "....KGGK......KGGK....",
    "...KGGK........KGGK...",
    "..KGGK..........KGGK..",
    "..KKKK..........KKKK.."
  ],
  // Bia Đá Độ Kiếp Đài (18x24)
  trib_altar: [
    ".......KKKK.......",
    "......KGYYGK......",
    ".....KGYYYYGK.....",
    "....KGYYUUYYGK....",
    "....KGYDDDDYGK....",
    "....KGYDYYDYGK....",
    "....KGYDYYDYGK....",
    "....KGYDUUDYGK....",
    "....KGYDYYDYGK....",
    "....KGYDYYDYGK....",
    "....KGYDDDDYGK....",
    "...KKGGGGGGGGKK...",
    "..KMMMMMMMMMMMMK..",
    ".KMMGGGGGGGGGGMMK.",
    "KMMMMMMMMMMMMMMMMK",
    "KKKKKKKKKKKKKKKKKK"
  ],
  // Trưởng Lão Tông Môn NPC (16x21)
  elder_npc: [
    ".....KKKKKK.....",
    "....KWWWWWWK....",
    "...KWWWWWWWWK...",
    "...KWWKWWKWWK...",
    "...KWWWWWWWWK...",
    "....KWWWWWWK....",
    "...KKGGGGGGKK...",
    "..KGGWWWWWWGGK..",
    ".KGGWGGGGGGWGGK.",
    ".KWWWGWWWWGWWWK.",
    "..KK.KWWWWK.KK..",
    ".....KWWWWK.....",
    "....KWWWWWWK....",
    "....KWWGGWWK....",
    "...KWWG..GWWK...",
    "...KKKK..KKKK..."
  ],
  // Cổng Xoáy Bí Cảnh (20x18)
  portal_gate: [
    ".....KKKKKKKKKK.....",
    "...KKGGGGGGGGGGKK...",
    "..KGGPPPPPPPPPPGGK..",
    ".KGGPPVVVVVVVVPPGGK.",
    ".KGPPUUUUUUUUUUPPGK.",
    "KGPPVVPPPPPPPPVVPPGK",
    "KGPPVPPVVVVVVPPVPPGK",
    "KGPPVPVUUUUUUPVVPPGK",
    "KGPPVPVUUUUUUPVVPPGK",
    "KGPPVPVUUUUUUPVVPPGK",
    "KGPPVPPVVVVVVPPVPPGK",
    "KGPPVVPPPPPPPPVVPPGK",
    ".KGPPUUUUUUUUUUPPGK.",
    ".KGGPPVVVVVVVVPPGGK.",
    "..KGGPPPPPPPPPPGGK..",
    ".KKKKKKKKKKKKKKKKKK.",
    "KGGGGGGGGGGGGGGGGGGK",
    "KKKKKKKKKKKKKKKKKKKK"
  ],
  // Đài Tỷ Thí Đấu Pháp 1v1 (20x18)
  duel_arena_statue: [
    "....YY........FF....",
    "...GYYG......RFFR...",
    "....GYYG....RFFR....",
    ".....GYYG..RFFR.....",
    "......GYYGRFFR......",
    ".......GYYYYR.......",
    "......RFFGGYYG......",
    ".....RFFR..GYYG.....",
    "....KKKK....KKKK....",
    "...KGGGGGGGGGGGGK...",
    "..KGYYYYYYYYYYYYGK..",
    "..KGGGGDDDDDDGGGGK..",
    ".KMMMMMDDDDDDMMMMMK.",
    ".KMMGGGGGGGGGGGGMMK.",
    "KMMMMMMMMMMMMMMMMMMK",
    "KKKKKKKKKKKKKKKKKKKK"
  ]
};

// 3 Vị Đạo Lữ Đồng Hành Pixel (16x20)
export const COMPANION_SPRITES = {
  // Bạch Tuyết Kiếm Tiên (Áo trắng lam băng tuyết)
  ice_fairy: [
    ".....KKKKKK.....",
    "....KHHHHHHK....",
    "...KHHWWWWWHK...",
    "...KHWKWWKWHK...",
    "...KHHWWWWWHK...",
    "..KHH.KWWWK.HHK.",
    "..KH.KKBBBKK.HK.",
    "....KWWBBBWWK...",
    "...KWWWBUBWWWK..",
    "...KWWKBBBKWWK..",
    "....KKWWWWWKK...",
    "....KWWBBBWWK...",
    "...KWWWWBWWWWK..",
    "...KWWWB.BWWWK..",
    "..KWWWB...BWWWK.",
    "..KKKKK...KKKKK."
  ],
  // Tiểu Đan Sư Linh Nhi (Áo ngọc lục bích cầm hồ lô đan)
  alchemist_girl: [
    "...KK..KKKK..KK.",
    "..KHHKKHHHHKKHHK",
    "..KHHHWWWWWWWHHK",
    "...KHHWKWWKWHHK.",
    "....KHWWWWWWWHK.",
    ".....KKJJJJKK...",
    "....KJJEEEEJJK..",
    "...KJJEEYYEEJJK.",
    "...KWWKGGGGKWWK.",
    "....KKJJJJJJKK..",
    "....KJJEEEEJJK..",
    "...KJJEE..EEJJK.",
    "...KJJJK..KJJJK.",
    "...KKKK....KKKK."
  ],
  // Kim Cương Hộ Pháp [Z] (Giáp Hoàng Kim Khôi Ngô)
  golden_monk: [
    ".....KKKKKK.....",
    "....KGGGGGGK....",
    "....KWWWWWWK....",
    "....KWKWWKWK....",
    "....KWWWWWWK....",
    "..KKKGGGGGGKKK..",
    ".KGYYGDDDDGYYGK.",
    ".KGGDDGYYGDDGGK.",
    ".KWWKGGGGGGKWWK.",
    "..KKDDDDDDDDKK..",
    "...KDDGYYGDDK...",
    "..KDDDG..GDDDK..",
    "..KGGK....KGGK..",
    "..KKKK....KKKK.."
  ]
};

// Cao Thủ Đối Thủ Lôi Đài 1v1 (18x21)
export const RIVAL_SPRITES = {
  rival_crimson: [
    ".......KKKK.......",
    "......KRRRRK......",
    ".....KHHHHHHK.....",
    ".....KHWWWWWHK....",
    ".....KWFRRRFWK....",
    "......KWWWWWK.....",
    "...KKKKRRRRRRKKKK.",
    "..KRFFRDDDDDDRFFRK",
    "..KRRDDDDFFDDDDRRK",
    "..KWWKRRRRRRRRKWWK",
    "...KKDDDDDDDDDDKK.",
    "....KDDDDRRDDDDK..",
    "...KDDDDK..KDDDDK.",
    "..KDDDDK....KDDDDK",
    "..KKKKK......KKKKK"
  ],
  rival_thunder: [
    ".......KKKK.......",
    "......KPVVPK......",
    ".....KHHHHHHK.....",
    ".....KHWWWWWHK....",
    ".....KWPVVVPWK....",
    "......KWWWWWK.....",
    "...KKKKPPPPPPKKKK.",
    "..KPVVPDDDDDDPVVPK",
    "..KPPDDDDVVDDDDPPK",
    "..KWWKPPPPPPPPKWWK",
    "...KKDDDDDDDDDDKK.",
    "....KDDDDPPDDDDK..",
    "...KDDDDK..KDDDDK.",
    "..KDDDDK....KDDDDK",
    "..KKKKK......KKKKK"
  ],
  rival_sovereign: [
    "......KKKKKK......",
    ".....KGYUUYGK.....",
    "....KWWWWWWWWK....",
    "....KWKYYYYKWK....",
    "....KWWWWWWWWK....",
    "..KKKKGGGGGGKKKK..",
    ".KGYYGDDDDDDGYYGK.",
    ".KGGDDGYYYYGDDGGK.",
    ".KWWKGGGGGGGGKWWK.",
    "..KKDDDDDDDDDDKK..",
    "...KDDDDYYDDDDK...",
    "..KDDDDG..GDDDDK..",
    ".KGGGGK....KGGGGK.",
    ".KKKKK......KKKKK."
  ]
};

// 6 Loài Yêu Thú & Đại Boss (Nổi khối rõ nét trên nền đêm)
export const MONSTER_SPRITES = {
  wolf: [
    "...KK.......KK......",
    "..KSSK.....KSSK.....",
    "..KSRSK...KSSSK.....",
    ".KSSSSSKKKSSSSSKK...",
    "KSSSRRLLLLLSSSSSSK..",
    "KSSSSSSSSLLSSSSSSSK.",
    "KWWKSSSSSSSSSSSSSSKK",
    ".KK.KMMMMMMMMMMMMKSK",
    "....KMMMMKMMMMMMK.KK",
    "....KSSSK.KSSSSSK...",
    "...KSSSK...KSSSK....",
    "...KSSK.....KSSK....",
    "..KWWK......KWWK....",
    "..KKK.......KKK....."
  ],
  bat: [
    ".KK..............KK.",
    "KppKK..........KKppK",
    "KpPPpKK..KK..KKpPPpK",
    "KpPVVppKKMMKKppVVPpK",
    "KpPPpKMMMMMMMMKpPPpK",
    "KppK.KMMFFMMFFK.KppK",
    ".KK..KMMMMMMMMK..KK.",
    "......KMMWWMMK......",
    ".......KKKKKK......."
  ],
  snake: [
    "......KKKKKKKK......",
    "....KKjJJJJJJjKK....",
    "...KjJEEEEEEEEJjK...",
    "..KjJERRJJEJRRJEjK..",
    "..KjJEFRJJEJRFJEjK..",
    "..KjJJJJJJJJJJJJjK..",
    "...KjJKKKKKKKKJjK...",
    "..KRFK..KjJJjK..K...",
    ".KRK....KjEEjK......",
    "........KjEEjK......",
    "......KKjJEEJjKK....",
    "....KKjJJJEEJJJjKK..",
    "...KjJEEEEEEEEEEJjK.",
    "...KjJJKKKKKKKKJJjK.",
    "..KjJJK..KjJJjKKJjK.",
    "..KjJJKKKKjEEEjJJjK.",
    "...KjJJJJJJEEEJJJjK.",
    "....KKjJJJJJJJJjKK..",
    "......KKKKKKKKKK...."
  ],
  golem: [
    "......KKKKKKKKKK......",
    ".....KGGGGGGGGGGK.....",
    "....KMMMMMMMMMMMMK....",
    "....KMMUUUUUUUUUMK....",
    "...KKMMMMMMMMMMMMKK...",
    ".KKGMMMMMMMMMMMMMMGKK.",
    "KGGMMMGMMMMMMMMGMMMGKK",
    "KMMMMMGYGMMMMGYGMMMMMK",
    "KMMMMMMGYYYYYYGMMMMMMK",
    "KMMKMMMGYYUUYYGMMMKMMK",
    "KMMKMMMGYYYYYYGMMMKMMK",
    "KGGKMMMMGGGGGGMMMMKGGK",
    "KKKKMMMMMMMMMMMMMMKKKK",
    "...KGGGGGGGGGGGGGGK...",
    "...KMMMMMMKKMMMMMMK...",
    "...KMMMMMK..KMMMMMK...",
    "...KMMMMMK..KMMMMMK...",
    "...KGGGGGK..KGGGGGK...",
    "...KMMMMMK..KMMMMMK...",
    "..KKKKKKKK..KKKKKKKK.."
  ],
  qilin_demon: [
    "...KK....KKKK.........",
    "..KYYK..KRRRRK........",
    "...KGGKKRFFFRRKK......",
    "..KRRRRRRUURRRRRKK....",
    ".KRFFRRRRRRRRRRRFFK...",
    ".KRRRRRRRRRRRRRRRRRK..",
    "..KKKKRRRRRRRRRRRRRKK.",
    ".....KRRRRFFRRRRRRRRK.",
    "....KRRRRRFFRRRRRRRRK.",
    "....KRRRRK..KRRRRRRK..",
    "...KRRRRK....KRRRRK...",
    "...KYYYK......KYYYK...",
    "...KKKK.......KKKK...."
  ],
  dragon: [
    "....KK..................KK....",
    "...KYYK................KYYK...",
    "..KGYYGK......KK......KGYYGK..",
    "...KGGK.....KKRRKK.....KGGK...",
    ".KK.KKGRKKKKRRRRRRKKKKRGKK.KK.",
    "KrrK..KGRRRRMMMMMMRRRRGK..KrrK",
    "KrFRKKKMMMMRMMMMMMRMMMMKKKRFrK",
    "KrFFRRMMMMMMYYMMYYMMMMMMRRFFrK",
    "KrFRRRrKMMMMMYYYYMMMMMKrRRRFrK",
    "KrFRRr..KMMMMKKKKMMMMK..rRRFrK",
    "KrFRK...KMMKFFFFFFKMMK...KRFrK",
    "KrrK...KMMMK.KKKK.KMMMK...KrrK",
    ".KK....KMMMGYYYYYYGMMMK....KK.",
    "......KMMMMGGGGGGGGMMMMK......",
    ".....KMMMMMGYYYYYYGMMMMMK.....",
    "....KMMMMMMGGGGGGGGMMMMMMK....",
    "...KMMMMMKMMMMMMMMMMKMMMMMK...",
    "..KMMMMK..KMMMMMMMMK..KMMMMK..",
    "..KGGGK....KGGGGGGK....KGGGK..",
    "..KKKK......KKKKKK......KKKK.."
  ]
};

export const PET_SPRITES = {
  turtle: [
    "....KKKK....",
    "..KKjJJjKK..",
    ".KjJGGGGJjK.",
    "KjJGEEEEGJjK",
    "KjJJGGGGJJjK",
    "KKKKKKKKKKKK",
    ".KJJKKKKJJK.",
    ".KKKK..KKKK."
  ],
  tiger: [
    ".KK......KK.",
    "KWWKKKKKKWWK",
    "KWKWWKKWWKWK",
    "KWWWWBBWWWWK",
    ".KWWKKKKWWK.",
    "..KWWWWWWK..",
    ".KWWK..KWWK.",
    ".KKK....KKK."
  ],
  phoenix: [
    ".....YY.....",
    ".OO.OYYO.OO.",
    "OOFFYYYYFFOO",
    ".OFFUUUUFFO.",
    "..OOYYYYOO..",
    "...O.YY.O...",
    "....O..O...."
  ],
  fox: [
    ".KK......KK.",
    "KFFK....KFFK",
    "KFFFKKKKFFFK",
    "KWWWFWWFWWWK",
    ".KWWWWWWWWK.",
    "..KFFFFFFK..",
    ".KFFWWWWFFK.",
    "..KKKKKKKK.."
  ],
  z_qilin: [
    "..YY....YY..",
    ".GYYGGGGYYG.",
    ".GYYUUUUYYG.",
    "KGYYYYYYYYGK",
    "KGYGGGGGGYGK",
    ".KGGGGGGGGK.",
    ".KYYK..KYYK.",
    ".KKK....KKK."
  ]
};

export const PIXEL_ICONS = {
  breakthrough: [
    ".....YY.....",
    "....YYYY....",
    "...YYY......",
    "..YYYYYY....",
    "....YYYYY...",
    ".....YYY....",
    "....YYY.....",
    "...YY.......",
    "..G..GG..G..",
    ".GGGGGGGGGG.",
    "..GGGGGGGG..",
    "....GGGG...."
  ],
  skill: [
    "..GGGGGGGG..",
    ".GEEEEEEEEG.",
    ".GEjJJJJjEG.",
    ".GEjYYYYjEG.",
    ".GEjJJJJjEG.",
    ".GEjYYYYjEG.",
    ".GEjJJJJjEG.",
    ".GEjYYYYjEG.",
    ".GEjJJJJjEG.",
    ".GEEEEEEEEG.",
    "..GGGGGGGG..",
    "....G..G...."
  ],
  weapon: [
    ".....YY.....",
    "....GYYG....",
    "....GYYG....",
    "....GYYG....",
    "....GYYG....",
    "....GYYG....",
    "....GYYG....",
    "..GGGGGGGG..",
    "...GGGGGG...",
    ".....WW.....",
    ".....WW.....",
    "....GGGG...."
  ],
  armor: [
    "..GGG..GGG..",
    ".GYYGGGGYYG.",
    "GYYDDDDDDYYG",
    "GGDDDDDDDDGG",
    "..DDGYYGDD..",
    "..DDGYYGDD..",
    "..DDGGGGDD..",
    "..DDDDDDDD..",
    ".DDDD..DDDD.",
    ".GGGG..GGGG.",
    "............",
    "............"
  ],
  amulet: [
    ".....GG.....",
    "....G..G....",
    "...GGGGGG...",
    "..GEEEEEGg..",
    "..GEJJJJEG..",
    "..GEJYYJEG..",
    "..GEJJJJEG..",
    "..GEEEEEEG..",
    "...GGGGGG...",
    "....R..R....",
    "....R..R....",
    "............"
  ],
  ring: [
    "....YYYY....",
    "...YUUUUY...",
    "....YYYY....",
    "..GGGGGGGG..",
    ".GG......GG.",
    "GG........GG",
    "GG........GG",
    "GG........GG",
    ".GG......GG.",
    "..GGGGGGGG..",
    "............",
    "............"
  ],
  seal: [
    "....GGGG....",
    "...GYYYYG...",
    "....GGGG....",
    "..GGGGGGGG..",
    "..GYYYYYYG..",
    "..GYDDDDYG..",
    "..GYYYYYYG..",
    ".GGGGGGGGGG.",
    ".GUUUUUUUUG.",
    ".GGGGGGGGGG.",
    "............",
    "............"
  ],
  relic_z: [
    "..GGGGGGGG..",
    ".GYYYYYYYYG.",
    "GYDDDDDDDDYG",
    "GYDUUUUUUDYG",
    "GYDDDDDUUDYG",
    "GYDDDDUUDDYG",
    "GYDDDUUDDDYG",
    "GYDDUUDDDDYG",
    "GYDUUUUUUDYG",
    "GYDDDDDDDDYG",
    ".GYYYYYYYYG.",
    "..GGGGGGGG.."
  ],
  furnace: [
    ".....OO.....",
    "....OYYO....",
    "..GGGGGGGG..",
    "...OOOOOO...",
    "..OOYYYYOO..",
    ".OOOYUUYOOO.",
    ".OOOYYYYOOO.",
    "..OOOOOOOO..",
    "...GGGGGG...",
    "..GG....GG..",
    ".GG......GG.",
    "............"
  ],
  forge: [
    "..GGGGGGGG..",
    ".GYYYYYYYYG.",
    ".GYYYYYYYYG.",
    "..GGGGGGGG..",
    ".....WW.....",
    ".....WW.....",
    ".....WW.....",
    ".....WW.....",
    ".AAAAAAAAAA.",
    "..AAAAAAAA..",
    "...AAAAAA...",
    ".AAAAAAAAAA."
  ],
  pet: [
    "..YY....YY..",
    ".YYYY..YYYY.",
    "..YY.YY.YY..",
    "....YYYY....",
    "............",
    "...GGGGGG...",
    "..GYYYYYYG..",
    ".GYYYYYYYYG.",
    ".GYYYYYYYYG.",
    "..GGGGGGGG..",
    "............",
    "............"
  ],
  dungeon: [
    "...PPPPPP...",
    "..PVVVVVVP..",
    ".PVPPPPPPVP.",
    "PVPPVVVVPPVP",
    "PVPVUUUUUPVP",
    "PVPVUUUUUPVP",
    "PVPPVVVVPPVP",
    ".PVPPPPPPVP.",
    "..PVVVVVVP..",
    "...PPPPPP...",
    "............",
    "............"
  ],
  tower: [
    ".....YY.....",
    "...GGGGGG...",
    "....DDDD....",
    "..GGGGGGGG..",
    "...DDYYDD...",
    ".GGGGGGGGGG.",
    "..DDDYYDDD..",
    "GGGGGGGGGGGG",
    ".DDDDYYDDDD.",
    ".DDDDYYDDDD.",
    "GGGGGGGGGGGG",
    "............"
  ],
  boss: [
    ".YY......YY.",
    "GYYG....GYYG",
    ".GGRRRRRRGG.",
    ".RFFFFFFFFR.",
    "RFFYYFFYYFFR",
    "RFFYYFFYYFFR",
    "RFFFFFFFFFFR",
    ".RRWWRRWWRR.",
    "..RRRRRRRR..",
    "...R.RR.R...",
    "............",
    "............"
  ],
  sect: [
    "..YY....YY..",
    "GGGGGGGGGGGG",
    ".GGGGGGGGGG.",
    "..WW....WW..",
    ".GGGGGGGGGG.",
    "..WW....WW..",
    "..WW.YY.WW..",
    "..WW.YY.WW..",
    "..WW....WW..",
    "..WW....WW..",
    ".GGGGGGGGGG.",
    "............"
  ],
  bag_z: [
    "...GGGGGG...",
    "....YYYY....",
    "..GGGGGGGG..",
    ".GGDDDDDDGG.",
    "GGDYYYYYYDGG",
    "GGDDDDYYDDGG",
    "GGDDDYYDDDGG",
    "GGDDYYDDDDGG",
    "GGDYYYYYYDGG",
    ".GGDDDDDDGG.",
    "..GGGGGGGG..",
    "............"
  ],

  // ==================== BỘ ICON KỸ NĂNG & NÚT ĐIỀU KHIỂN PIXEL 16x16 ====================
  // Nút TRẢM KIẾM chính (16x16): Thần kiếm chém vệt trăng lưỡi liềm vàng rực
  atk_combo: [
    ".........YYYYYY.",
    ".......YYUUUUUUY",
    ".....YYUUYYYYGYY",
    "....YUYYG....GY.",
    "...YUYG.....GY..",
    "..YUYG.....GY...",
    "..YUG.....GYU...",
    ".GYUG....GYU....",
    ".GYUG...GYU.....",
    "..GYU..GYU......",
    "...GYKKYU.......",
    "..KKGGGGKK......",
    ".KYYYYYYYYK.....",
    "..KKGGGGKK......",
    ".KWWK..KGGK.....",
    ".KKKK...KK......"
  ],

  // Nút NGỰ KIẾM LƯỚT (16x16): Hài Tiên có cánh vàng & vệt gió lam ngọc
  dash_boot: [
    ".........YY.....",
    "..BBBB..YYYY....",
    "......BGYYUYY...",
    ".BBBB.GYYUUYY...",
    ".....GGYYUYY....",
    "..BB.GYYYYG.....",
    ".....GYYGGGG....",
    "....GYYGDDDDK...",
    ".BB.GYYGDDDDK...",
    "....GYYGDDDDK...",
    "....GYYGDDDDDDK.",
    "...KGYYGGGGGGYYK",
    "..KGYYYYYYYYYYYK",
    "..KGGGGGGGGGGGGK",
    "..KKKKKKKKKKKKKK",
    "................"
  ],

  // Chiêu 1: VẠN KIẾM QUY TÔNG (16x16) - 3 thanh phi kiếm hoàng kim trút xuống
  sk_sword_rain: [
    "..Y....YY....Y..",
    "..Y....YY....Y..",
    ".GYG..GYYG..GYG.",
    ".GYG..GYYG..GYG.",
    "KYYYK.GYYG.KYYYK",
    ".GYG.KYYYYK.GYG.",
    ".GYG..GUUG..GYG.",
    ".GUU..GUUG..UUG.",
    "..Y...GUUG...Y..",
    "......GUUG......",
    "...Y..GYYG..Y...",
    "..YYY..YY..YYY..",
    "...Y...UU...Y...",
    ".......UU.......",
    "......YYYY......",
    ".......YY......."
  ],

  // Chiêu 2: CỬU THIÊN LÔI PHÁP (16x16) - Lôi cầu tím & tia sét hoàng kim
  sk_thunder: [
    "....PPPPPPPP....",
    "..PPVVVVVVVVPP..",
    ".PVVPYYYYYYPVVP.",
    ".PVPYUUUUUUYPVP.",
    "PVPYUUYYYYPPPVVP",
    "PVPYUYY..PVVVVVP",
    "PVPYUUUUYYPPPPVP",
    "PVPPYYYYUYYPPPVP",
    ".PVPP..YYUYPVVP.",
    ".PVVPP.YUYYPVVP.",
    "..PPVVYYUYYPPP..",
    "....PPYUYYPP....",
    ".....YYUY.......",
    "....YYUU........",
    "...YYYY.........",
    "...YY..........."
  ],

  // Chiêu 3: THANH LIÊN HỒI XUÂN (16x16) - Bông sen ngọc bích & ấn chữ thập sinh mệnh
  sk_lotus_heal: [
    "......UUUU......",
    "......UUEU......",
    "....UUUUUUUU....",
    "....UEEEEEUU....",
    "......UUEU......",
    "......UUUU......",
    ".......EE.......",
    "..JJ..JEEJ..JJ..",
    ".JEEEJEEEEJEEEJ.",
    ".JEEEEEEEEEEEEJ.",
    "..JEEEJYYJEEEJ..",
    "..jJJEGUUYGJJj..",
    "...jJJGGGGJJj...",
    "..GGGGYYYYGGGG..",
    "...GGGGGGGGGG...",
    ".....GGGGGG....."
  ],

  // Chiêu 4: PHẦN THIÊN HỎA LONG (16x16) - Đầu Hỏa Long phun lửa hoàng kim
  sk_fire_dragon: [
    "..YY........OO..",
    ".GYYG..RR..OOYO.",
    "..GGRRRRRROOYYYO",
    "..RFFFFFFFFOYYUO",
    ".RFFYYYYFFFFOYYO",
    "RFFYYUUYYFFFFOO.",
    "RFFYYYYFFFFFFR..",
    "RFFFFFFFFUUFFRR.",
    ".RRRRRRFUUFFFRR.",
    "..RWWWRFFFFFFR..",
    "...R..RWWWRR....",
    "....OOYYYYOO....",
    "...OOYYUUYYOO...",
    "..OOFFYYYYFFOO..",
    "...OOFFFFFFOO...",
    ".....OOOOOO....."
  ],

  // Nub Bát Quái Hoàng Kim ở giữa Cần Gạt Pixel (16x16)
  joy_knob: [
    "....KKKKKKKK....",
    "..KKGGGGGGGGKK..",
    ".KGYYYYYYYYYYGK.",
    ".KGYUUUUUUUUYGK.",
    "KGYUUGDDDDGUUYGK",
    "KGYUGDYYYYDGUYGK",
    "KGYUGDDDYYDGUYGK",
    "KGYUGDDYYDDGUYGK",
    "KGYUGDYYDDDGUYGK",
    "KGYUGDYYYYDGUYGK",
    "KGYUUGDDDDGUUYGK",
    ".KGYUUUUUUUUYGK.",
    ".KGYYYYYYYYYYGK.",
    "..KKGGGGGGGGKK..",
    "....KKKKKKKK....",
    "................"
  ],

  // Nút NỘ BIẾN HÌNH HÓA THẦN [R] (16x16): Pháp Luân Hỏa Kim & Ấn Chiến Thần
  sk_rage: [
    "......OOOO......",
    "....OOYYYYOO....",
    "...OYYUUUUYYO...",
    "..OYUUYYYYUUYO..",
    ".OYUYYDDDDYYUYO.",
    ".OYUYDYYYYDYUYO.",
    "OYUUYDDDYYDUUUYO",
    "OYUUYDDYYDDUUUYO",
    "OYUUYDYYDDDUUUYO",
    "OYUUYDYYYYDUUUYO",
    ".OYUYDDDDDDYUYO.",
    ".OYUYYYYYYYYUYO.",
    "..OYUUUUUUUUYO..",
    "...OYYYYYYYYO...",
    "....OOOOOOOO....",
    "................"
  ],

  // Icon Đạo Lữ Đồng Hành (16x16)
  companion: [
    "................",
    "...GGGG..BBBB...",
    "..GYYYYGBBBBB...",
    "..GYWWYGBWWWWB..",
    "..GYYYYGBWWWWB..",
    "...GGGG..BBBB...",
    "..GGGGGGGGGGGG..",
    ".GYYYYGGGGEEEBB.",
    ".GYDDYG..BEEEBB.",
    "..GYYG....BBBB..",
    "..G..G....B..B..",
    "................",
    "................",
    "................",
    "................",
    "................"
  ],

  // Icon Lôi Đài Đấu Pháp 1v1 (16x16)
  duel: [
    "YY............FF",
    "YYY..........FFF",
    ".YYY........FFF.",
    "..YYY......FFF..",
    "...YYY....FFF...",
    "....YYY..FFF....",
    ".....YYYFFF.....",
    "......YYYY......",
    ".....FFYYYY.....",
    "....FFF..YYY....",
    "...GG......GG...",
    "..GGGG....GGGG..",
    ".GG..........GG.",
    "GG............GG",
    "................",
    "................"
  ],

  // Icon Hư Không Bí Cảnh Chọn Thẻ Cơ Duyên (16x16)
  roguelike: [
    "..GGGGGGGGGGGG..",
    ".GYYYYYYYYYYYYG.",
    ".GYPPPPPPPPPPYG.",
    ".GYPVVVVVVVVPYG.",
    ".GYPVPPYYPPVVYG.",
    ".GYPVPYUUYPPVYG.",
    ".GYPVPYYYYPPVYG.",
    ".GYPVPPYYPPVVYG.",
    ".GYPVPPPPPPPVYG.",
    ".GYPVPPYYPPVVYG.",
    ".GYPVVVVVVVVPYG.",
    ".GYPPPPPPPPPPYG.",
    ".GYYYYYYYYYYYYG.",
    "..GGGGGGGGGGGG..",
    "................",
    "................"
  ],

  // Icon Hộp Quà & Nhiệm Vụ (16x16)
  quest_gift: [
    "...YY......YY...",
    "..GYYG....GYYG..",
    "...GYYGGGGYYG...",
    ".GGGGYYYYYYGGGG.",
    ".GRRRRRYYRRRRRG.",
    ".GGGGYYYYYYGGGG.",
    "..GRRRRYYRRRRG..",
    "..GRRRRYYRRRRG..",
    "..GRRRRYYRRRRG..",
    "..GGGGUUUUUGGG..",
    "..GRRRRYYRRRRG..",
    "..GRRRRYYRRRRG..",
    "..GRRRRYYRRRRG..",
    "..GGGGGGGGGGGG..",
    "................",
    "................"
  ],

  // Icon Bánh Răng Cài Đặt & Cập Nhật (16x16)
  gear_set: [
    "......GGGG......",
    "......GYYG......",
    "..GG.GGYYGG.GG..",
    ".GYYGYYYYYYGYYG.",
    "..GYYYYYYYYYYG..",
    "..GYYGDDDDGYYG..",
    "GGYYGDYYYYDGYYGG",
    "GYYYGDYUUYDGYYYG",
    "GYYYGDYUUYDGYYYG",
    "GGYYGDYYYYDGYYGG",
    "..GYYGDDDDGYYG..",
    "..GYYYYYYYYYYG..",
    ".GYYGYYYYYYGYYG.",
    "..GG.GGYYGG.GG..",
    "......GYYG......",
    "......GGGG......"
  ]
};

// Vẽ Đế Bàn Di Chuyển D-Pad Bát Quái Pixel (40x40) có phát sáng hướng đang gạt!
export function drawPixelDpadBase(canvasEl, dirX = 0, dirY = 0) {
  const ctx = canvasEl.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const S = 3; // 40 * 3 = 120x120px
  ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);

  const p = (x, y, w, h, col) => {
    ctx.fillStyle = col;
    ctx.fillRect(x * S, y * S, w * S, h * S);
  };

  // Đế Bát Giác Bậc Thang Pixel (40x40)
  p(12, 1, 16, 38, '#060608');
  p(1, 12, 38, 16, '#060608');
  p(7, 4, 26, 32, '#060608');
  p(4, 7, 32, 26, '#060608');

  // Viền Vàng Đồng Bậc Thang
  p(12, 2, 16, 36, '#8a682d');
  p(2, 12, 36, 16, '#8a682d');
  p(8, 5, 24, 30, '#8a682d');
  p(5, 8, 30, 24, '#8a682d');

  // Lòng Đá Huyền Thiết Tối
  p(12, 3, 16, 34, '#13131b');
  p(3, 12, 34, 16, '#13131b');
  p(8, 6, 24, 28, '#13131b');
  p(6, 8, 28, 24, '#13131b');

  // Khung Chữ Thập D-Pad Chìm Ở Giữa
  p(15, 4, 10, 32, '#1d1d28');
  p(4, 15, 32, 10, '#1d1d28');
  p(15, 15, 10, 10, '#0d0d13');

  // 4 Mũi Tên Tam Giác Pixel (Sáng rực Vàng Kim khi người chơi nhấn hướng tương ứng!)
  const upCol = dirY < -0.25 ? '#fff9db' : '#d4b06a';
  const downCol = dirY > 0.25 ? '#fff9db' : '#d4b06a';
  const leftCol = dirX < -0.25 ? '#fff9db' : '#d4b06a';
  const rightCol = dirX > 0.25 ? '#fff9db' : '#d4b06a';

  // Mũi tên LÊN
  p(19, 6, 2, 1, upCol);
  p(18, 7, 4, 1, upCol);
  p(17, 8, 6, 2, upCol);
  if (dirY < -0.25) p(16, 5, 8, 6, 'rgba(247, 226, 164, 0.25)');

  // Mũi tên XUỐNG
  p(17, 30, 6, 2, downCol);
  p(18, 32, 4, 1, downCol);
  p(19, 33, 2, 1, downCol);
  if (dirY > 0.25) p(16, 29, 8, 6, 'rgba(247, 226, 164, 0.25)');

  // Mũi tên TRÁI
  p(6, 19, 1, 2, leftCol);
  p(7, 18, 1, 4, leftCol);
  p(8, 17, 2, 6, leftCol);
  if (dirX < -0.25) p(5, 16, 6, 8, 'rgba(247, 226, 164, 0.25)');

  // Mũi tên PHẢI
  p(30, 17, 2, 6, rightCol);
  p(32, 18, 1, 4, rightCol);
  p(33, 19, 1, 2, rightCol);
  if (dirX > 0.25) p(29, 16, 6, 8, 'rgba(247, 226, 164, 0.25)');

  // 4 Đinh tán vàng ở 4 góc chéo Bát Quái
  p(9, 9, 2, 2, '#d4b06a');
  p(29, 9, 2, 2, '#d4b06a');
  p(9, 29, 2, 2, '#d4b06a');
  p(29, 29, 2, 2, '#d4b06a');
}

const iconUrlCache = new Map();

export function getPixelIconDataUrl(key, scale = 3) {
  const cacheKey = `${key}_${scale}`;
  if (iconUrlCache.has(cacheKey)) return iconUrlCache.get(cacheKey);
  const sprite = PIXEL_ICONS[key] || PIXEL_ICONS.bag_z;
  const h = sprite.length;
  const w = sprite[0].length;
  const c = document.createElement('canvas');
  c.width = w * scale;
  c.height = h * scale;
  const cx = c.getContext('2d');
  cx.imageSmoothingEnabled = false;
  for (let r = 0; r < h; r++) {
    for (let col = 0; col < sprite[r].length; col++) {
      const color = PAL[sprite[r][col]];
      if (!color) continue;
      cx.fillStyle = color;
      cx.fillRect(col * scale, r * scale, scale, scale);
    }
  }
  const url = c.toDataURL();
  iconUrlCache.set(cacheKey, url);
  return url;
}

export function drawMatrix(ctx, baseScale, sprite, ox, oy, mul = 1, flipX = false) {
  const h = sprite.length;
  const maxW = sprite[0].length;
  const step = baseScale * mul;
  for (let r = 0; r < h; r++) {
    const row = sprite[r];
    for (let c = 0; c < row.length; c++) {
      const color = PAL[row[c]];
      if (!color) continue;
      const dx = flipX ? (maxW - 1 - c) : c;
      ctx.fillStyle = color;
      ctx.fillRect(
        Math.floor((ox + dx * mul) * baseScale),
        Math.floor((oy + r * mul) * baseScale),
        Math.ceil(step),
        Math.ceil(step)
      );
    }
  }
}
