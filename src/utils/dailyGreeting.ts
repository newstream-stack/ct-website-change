export interface DailyGreetingContent {
  id: string;
  verse: string;
  reference: string;
  prayer: string;
  themeLabel: string;
  accent: 'red' | 'gold' | 'teal' | 'ink';
}

export interface DailyOccasion {
  label: string;
  detail: string;
  isHoliday: boolean;
}

export interface TimeGreeting {
  salutation: string;
  subtitle: string;
}

const DAILY_VERSES: DailyGreetingContent[] = [
  {
    id: 'v1',
    verse: '耶和華是我的牧者，我必不致缺乏。祂使我躺臥在青草地上，領我在可安歇的水邊。',
    reference: '詩篇 23:1-2',
    prayer: '主啊，今天無論行程多滿，求祢讓我的心先安歇在祢裡面。',
    themeLabel: '安息與引領',
    accent: 'teal',
  },
  {
    id: 'v2',
    verse: '你要專心仰賴耶和華，不可倚靠自己的聰明，在你一切所行的事上都要認定祂，祂必指引你的路。',
    reference: '箴言 3:5-6',
    prayer: '在需要做決定的時刻，求祢賜下清明的眼光與信靠的勇氣。',
    themeLabel: '智慧與方向',
    accent: 'gold',
  },
  {
    id: 'v3',
    verse: '但那等候耶和華的必從新得力。他們必如鷹展翅上騰；他們奔跑卻不困倦，行走卻不疲乏。',
    reference: '以賽亞書 40:31',
    prayer: '把我的疲憊交在祢手中，求祢今天重新加添力量。',
    themeLabel: '重新得力',
    accent: 'red',
  },
  {
    id: 'v4',
    verse: '應當一無掛慮，只要凡事藉著禱告、祈求，和感謝，將你們所要的告訴神。',
    reference: '腓立比書 4:6',
    prayer: '願感恩取代焦慮，讓祢出人意外的平安保守今天的心懷意念。',
    themeLabel: '交託與平安',
    accent: 'ink',
  },
  {
    id: 'v5',
    verse: '我們曉得萬事都互相效力，叫愛神的人得益處，就是按祂旨意被召的人。',
    reference: '羅馬書 8:28',
    prayer: '即使眼前的拼圖還沒完整，我仍相信祢正編織美好的計畫。',
    themeLabel: '盼望與信靠',
    accent: 'gold',
  },
  {
    id: 'v6',
    verse: '你不要害怕，因為我與你同在；不要驚惶，因為我是你的神。我必堅固你，我必幫助你。',
    reference: '以賽亞書 41:10',
    prayer: '謝謝祢不離不棄的同在，讓我今天能挺直腰桿勇敢前行。',
    themeLabel: '同在與剛強',
    accent: 'red',
  },
  {
    id: 'v7',
    verse: '喜樂的心乃是良藥；憂傷的靈使骨枯乾。',
    reference: '箴言 17:22',
    prayer: '求祢今天開啟我的眼睛，看見平凡日常裡微小卻真實的恩典。',
    themeLabel: '喜樂泉源',
    accent: 'teal',
  },
  {
    id: 'v8',
    verse: '愛是恆久忍耐，又有恩慈；愛是不嫉妒；愛是不自誇，不張狂。',
    reference: '哥林多前書 13:4',
    prayer: '今天面對身邊每一個人，求祢賜我多一點溫柔與耐心。',
    themeLabel: '愛的實踐',
    accent: 'red',
  },
  {
    id: 'v9',
    verse: '你的話是我腳前的燈，是我路上的光。',
    reference: '詩篇 119:105',
    prayer: '求祢的話語照亮我今天的每一步，不致迷失在喧囂之中。',
    themeLabel: '真理亮光',
    accent: 'gold',
  },
  {
    id: 'v10',
    verse: '凡勞苦擔重擔的人可以到我這裡來，我就使你們得安息。',
    reference: '馬太福音 11:28',
    prayer: '今天不靠自己硬撐，願把肩頭的重擔安放在祢的慈愛裡。',
    themeLabel: '卸下重擔',
    accent: 'ink',
  },
  {
    id: 'v11',
    verse: '耶和華的慈愛永不斷絕，祂的憐憫永不止息。每早晨，這都是新的；祢的誠實極其廣大！',
    reference: '耶利米哀歌 3:22-23',
    prayer: '感謝祢為今天預備全新的恩典，昨天已經過去，今天是新的開始。',
    themeLabel: '每晨更新',
    accent: 'teal',
  },
  {
    id: 'v12',
    verse: '無論做甚麼，都要從心裡做，像是給主做的，不是給人做的。',
    reference: '歌羅西書 3:23',
    prayer: '願我手所做的工作成為祝福，在職場與生活中見證祢的美善。',
    themeLabel: '職場召命',
    accent: 'ink',
  },
];

// 固定公曆節日與教會重要日子
const FIXED_HOLIDAYS: Record<string, { label: string; detail: string }> = {
  '1-1': { label: '元旦新年', detail: '新的歲月，願恩典年年如新' },
  '2-14': { label: '情人節', detail: '願愛在彼此守望中更加深厚' },
  '2-28': { label: '和平紀念日', detail: '以寬恕與真理守望這片土地' },
  '3-8': { label: '婦女節', detail: '向生命中溫柔堅韌的她們致敬' },
  '4-4': { label: '兒童節', detail: '願每個孩子都在愛與祝福中成長' },
  '4-5': { label: '清明節', detail: '追思懷遠，珍惜眼前相聚時光' },
  '5-1': { label: '勞動節', detail: '感謝每一雙殷勤付出的雙手' },
  '8-8': { label: '父親節', detail: '感念默默扛起家庭的堅實背影' },
  '9-28': { label: '教師節', detail: '向點亮生命燈火的師長致謝' },
  '10-10': { label: '國慶日', detail: '為這片土地的平安與公義代禱' },
  '10-31': { label: '宗教改革紀念日', detail: '唯獨恩典、唯獨信心、唯獨聖經' },
  '12-24': { label: '平安夜', detail: '靜夜裡，真光降臨照亮世界' },
  '12-25': { label: '聖誕節', detail: '以馬內利——神與我們同在' },
  '12-31': { label: '歲末感恩', detail: '數算這一年走過的每一步恩典' },
};

// 二十四節氣近似公曆日期（精確度 ±1 天）
const SOLAR_TERMS: Array<{ month: number; day: number; name: string }> = [
  { month: 1, day: 5, name: '小寒' },
  { month: 1, day: 20, name: '大寒' },
  { month: 2, day: 4, name: '立春' },
  { month: 2, day: 19, name: '雨水' },
  { month: 3, day: 5, name: '驚蟄' },
  { month: 3, day: 20, name: '春分' },
  { month: 4, day: 4, name: '清明' },
  { month: 4, day: 20, name: '穀雨' },
  { month: 5, day: 5, name: '立夏' },
  { month: 5, day: 21, name: '小滿' },
  { month: 6, day: 5, name: '芒種' },
  { month: 6, day: 21, name: '夏至' },
  { month: 7, day: 7, name: '小暑' },
  { month: 7, day: 22, name: '大暑' },
  { month: 8, day: 7, name: '立秋' },
  { month: 8, day: 23, name: '處暑' },
  { month: 9, day: 7, name: '白露' },
  { month: 9, day: 23, name: '秋分' },
  { month: 10, day: 8, name: '寒露' },
  { month: 10, day: 23, name: '霜降' },
  { month: 11, day: 7, name: '立冬' },
  { month: 11, day: 22, name: '小雪' },
  { month: 12, day: 7, name: '大雪' },
  { month: 12, day: 21, name: '冬至' },
];

// Anonymous Gregorian algorithm for Easter Sunday
function getEasterDate(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

function diffDays(a: Date, b: Date): number {
  const utcA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const utcB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((utcA - utcB) / 86_400_000);
}

function getNthWeekdayOfMonth(year: number, monthIndex: number, weekday: number, nth: number): number {
  const firstDay = new Date(year, monthIndex, 1).getDay();
  const offset = (weekday - firstDay + 7) % 7;
  return 1 + offset + (nth - 1) * 7;
}

function getAdventStartDate(year: number): Date {
  const christmas = new Date(year, 11, 25);
  const dayOfWeek = christmas.getDay();
  // Fourth Sunday before Christmas
  const daysBack = (dayOfWeek === 0 ? 7 : dayOfWeek) + 21;
  return new Date(year, 11, 25 - daysBack);
}

export function getTimeGreeting(date: Date = new Date()): TimeGreeting {
  const hour = date.getHours();
  if (hour >= 5 && hour < 11) {
    return { salutation: '早安', subtitle: '願恩典開啟你嶄新的一天' };
  }
  if (hour >= 11 && hour < 14) {
    return { salutation: '午安', subtitle: '在忙碌中給心靈留一點空白' };
  }
  if (hour >= 14 && hour < 18) {
    return { salutation: '午後安好', subtitle: '願平靜與力量伴你同行' };
  }
  if (hour >= 18 && hour < 22) {
    return { salutation: '晚安', subtitle: '把今天的辛勞與掛慮交託給主' };
  }
  return { salutation: '夜安', subtitle: '夜深了，願平安的應許陪你入睡' };
}

export function getDailyOccasion(date: Date = new Date()): DailyOccasion {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();

  // 1. 教會核心節日優先（例如復活節與清明同日時，優先顯示復活節）
  const easter = getEasterDate(year);
  const daysFromEaster = diffDays(date, easter);
  if (daysFromEaster === 0) {
    return { label: '復活節', detail: '祂已經復活了！生命勝過死亡的盼望', isHoliday: true };
  }
  if (daysFromEaster === -2) {
    return { label: '受難日', detail: '默想十架的犧牲與無盡的愛', isHoliday: true };
  }
  if (daysFromEaster === -7) {
    return { label: '棕枝主日', detail: '和散那！預備心進入受難週', isHoliday: true };
  }
  if (daysFromEaster === 49) {
    return { label: '五旬節', detail: '聖靈降臨，更新教會與信徒的生命', isHoliday: true };
  }

  // 2. 固定節日
  const fixed = FIXED_HOLIDAYS[`${month}-${day}`];
  if (fixed) {
    return { label: fixed.label, detail: fixed.detail, isHoliday: true };
  }

  // 3. 浮動重要節日（母親節、感恩節）
  if (month === 5 && day === getNthWeekdayOfMonth(year, 4, 0, 2)) {
    return { label: '母親節', detail: '感謝母親無條件的守望與愛', isHoliday: true };
  }
  if (month === 11 && day === getNthWeekdayOfMonth(year, 10, 4, 4)) {
    return { label: '感恩節', detail: '凡事謝恩，紀念這一年豐盛的供應', isHoliday: true };
  }

  // 4. 教會節期（預苦期、將臨期）
  if (daysFromEaster >= -46 && daysFromEaster < 0) {
    return { label: '預苦期', detail: '安靜省察、預備心迎接復活晨光', isHoliday: false };
  }

  const adventStart = getAdventStartDate(year);
  const daysFromAdvent = diffDays(date, adventStart);
  if (daysFromAdvent >= 0 && month === 12 && day < 24) {
    const week = Math.min(4, Math.floor(daysFromAdvent / 7) + 1);
    return { label: `將臨期第 ${week} 週`, detail: '點亮燭光，預備心迎接救主降生', isHoliday: false };
  }

  // 4. 當日節氣
  const exactTerm = SOLAR_TERMS.find((t) => t.month === month && t.day === day);
  if (exactTerm) {
    return { label: `節氣 · ${exactTerm.name}`, detail: '順應四時更迭，感受造物主的巧思', isHoliday: false };
  }

  // 5. 主日提醒
  if (date.getDay() === 0) {
    return { label: '主日安息', detail: '放下奔波，在敬拜中重新得力', isHoliday: false };
  }

  // 6. 一般平日：取最近已過的節氣作為季節感
  const passedTerms = SOLAR_TERMS.filter((t) => t.month < month || (t.month === month && t.day <= day));
  const currentTerm = passedTerms[passedTerms.length - 1] ?? SOLAR_TERMS[SOLAR_TERMS.length - 1];
  return { label: `${currentTerm.name}時節`, detail: '每日一句，與你同行', isHoliday: false };
}

export function getDayOfYear(date: Date = new Date()): number {
  const start = new Date(date.getFullYear(), 0, 0);
  return Math.max(1, diffDays(date, start));
}

export function getDailyVerse(date: Date = new Date(), offset = 0): DailyGreetingContent {
  const index = (getDayOfYear(date) + offset) % DAILY_VERSES.length;
  return DAILY_VERSES[(index + DAILY_VERSES.length) % DAILY_VERSES.length];
}

export function formatCardDate(date: Date = new Date()): {
  full: string;
  iso: string;
  dayNumber: string;
  monthWeekday: string;
} {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const weekday = date.toLocaleDateString('zh-TW', { weekday: 'short' });
  return {
    full: `${year} 年 ${date.getMonth() + 1} 月 ${date.getDate()} 日 ${weekday}`,
    iso: `${year}-${month}-${day}`,
    dayNumber: day,
    monthWeekday: `${year}.${month} · ${weekday}`,
  };
}

// 中文友好的 Canvas 自動換行
function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let current = '';
  for (const char of Array.from(text)) {
    const test = current + char;
    if (ctx.measureText(test).width > maxWidth && current.length > 0) {
      lines.push(current);
      current = char;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

const ACCENT_PALETTES: Record<
  DailyGreetingContent['accent'],
  { bgTop: string; bgBottom: string; badgeBg: string; badgeText: string; ink: string; muted: string; rule: string }
> = {
  red: {
    bgTop: '#9C1B23',
    bgBottom: '#5E0F14',
    badgeBg: '#FFFFFF',
    badgeText: '#9C1B23',
    ink: '#FFFFFF',
    muted: 'rgba(255,255,255,0.78)',
    rule: 'rgba(255,255,255,0.22)',
  },
  gold: {
    bgTop: '#F8F3EA',
    bgBottom: '#EDE3D2',
    badgeBg: '#A67C52',
    badgeText: '#FFFFFF',
    ink: '#181715',
    muted: 'rgba(24,23,21,0.68)',
    rule: 'rgba(24,23,21,0.14)',
  },
  teal: {
    bgTop: '#163837',
    bgBottom: '#0E2423',
    badgeBg: '#2A7B76',
    badgeText: '#FFFFFF',
    ink: '#FBF9F5',
    muted: 'rgba(251,249,245,0.75)',
    rule: 'rgba(251,249,245,0.2)',
  },
  ink: {
    bgTop: '#1C1B19',
    bgBottom: '#100F0E',
    badgeBg: '#9C1B23',
    badgeText: '#FFFFFF',
    ink: '#FBF9F5',
    muted: 'rgba(251,249,245,0.72)',
    rule: 'rgba(251,249,245,0.18)',
  },
};

export function renderDailyCardDataUrl(params: {
  date: Date;
  greeting: TimeGreeting;
  occasion: DailyOccasion;
  content: DailyGreetingContent;
}): string {
  const { date, greeting, occasion, content } = params;
  const width = 1080;
  const height = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const palette = ACCENT_PALETTES[content.accent];
  const dateInfo = formatCardDate(date);

  // 背景漸層
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, palette.bgTop);
  gradient.addColorStop(1, palette.bgBottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  // 內框細線
  ctx.strokeStyle = palette.rule;
  ctx.lineWidth = 2;
  ctx.strokeRect(56, 56, width - 112, height - 112);

  // 頂部日期與節期膠囊
  const padX = 110;
  ctx.fillStyle = palette.muted;
  ctx.font = '600 28px "Noto Sans TC", sans-serif';
  ctx.fillText(dateInfo.full, padX, 150);

  // 節日 / 節期 badge
  ctx.font = '700 26px "Noto Sans TC", sans-serif';
  const badgeText = occasion.label;
  const badgePaddingX = 28;
  const badgeW = ctx.measureText(badgeText).width + badgePaddingX * 2;
  const badgeH = 52;
  const badgeX = width - padX - badgeW;
  const badgeY = 112;
  ctx.fillStyle = palette.badgeBg;
  ctx.beginPath();
  ctx.roundRect(badgeX, badgeY, badgeW, badgeH, 26);
  ctx.fill();
  ctx.fillStyle = palette.badgeText;
  ctx.fillText(badgeText, badgeX + badgePaddingX, badgeY + 35);

  // 時段問候
  ctx.fillStyle = palette.ink;
  ctx.font = '900 68px "Noto Serif TC", serif';
  ctx.fillText(`${greeting.salutation}。`, padX, 290);

  ctx.fillStyle = palette.muted;
  ctx.font = '500 32px "Noto Sans TC", sans-serif';
  ctx.fillText(occasion.isHoliday ? occasion.detail : greeting.subtitle, padX, 348);

  // 分隔線
  ctx.strokeStyle = palette.rule;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, 415);
  ctx.lineTo(width - padX, 415);
  ctx.stroke();

  // 主題小標
  ctx.fillStyle = palette.muted;
  ctx.font = '700 26px "Noto Sans TC", sans-serif';
  ctx.fillText(`今日領受 · ${content.themeLabel}`, padX, 488);

  // 經文主體
  ctx.fillStyle = palette.ink;
  ctx.font = '700 48px "Noto Serif TC", serif';
  const verseLines = wrapText(ctx, `「${content.verse}」`, width - padX * 2);
  let y = 572;
  for (const line of verseLines) {
    ctx.fillText(line, padX, y);
    y += 78;
  }

  // 出處
  ctx.fillStyle = palette.muted;
  ctx.font = '600 30px "Noto Sans TC", sans-serif';
  ctx.fillText(`— ${content.reference}`, padX, y + 24);

  // 今日短禱區塊
  const prayerTop = Math.max(y + 110, 960);
  ctx.strokeStyle = palette.rule;
  ctx.beginPath();
  ctx.moveTo(padX, prayerTop);
  ctx.lineTo(padX + 72, prayerTop);
  ctx.stroke();

  ctx.fillStyle = palette.muted;
  ctx.font = '500 30px "Noto Sans TC", sans-serif';
  const prayerLines = wrapText(ctx, content.prayer, width - padX * 2);
  let py = prayerTop + 54;
  for (const line of prayerLines) {
    ctx.fillText(line, padX, py);
    py += 48;
  }

  // 底部品牌簽名
  ctx.strokeStyle = palette.rule;
  ctx.beginPath();
  ctx.moveTo(padX, height - 156);
  ctx.lineTo(width - padX, height - 156);
  ctx.stroke();

  ctx.fillStyle = palette.ink;
  ctx.font = '900 30px "Noto Serif TC", serif';
  ctx.fillText('IMPACT 基督教論壇報', padX, height - 98);

  ctx.fillStyle = palette.muted;
  ctx.font = '500 24px "Noto Sans TC", sans-serif';
  const footerRight = 'DAILY GRACE · 每日晨光';
  const rightW = ctx.measureText(footerRight).width;
  ctx.fillText(footerRight, width - padX - rightW, height - 98);

  return canvas.toDataURL('image/png');
}
