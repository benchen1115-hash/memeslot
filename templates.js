/**
 * MemeSlot Template Schema
 * slot coordinates are percentages (0-100) relative to canvas.
 * time in seconds.
 */
export const TEMPLATES = [
  {
    id: "drake-reel",
    name: "Drake 直式迷因",
    description: "經典上下兩格反應圖，直式短片版",
    category: "reel",
    aspectRatio: "9:16",
    outputType: "image",
    width: 1080,
    height: 1920,
    background: { type: "gradient", value: ["#f7c948", "#f08a24"] },
    overlay: null,
    slots: [
      {
        id: "top",
        label: "上格｜不要這個",
        type: "image",
        accept: "image/*",
        suggestedRatio: "4:3",
        hint: "放「拒絕/不要」的照片",
        x: 52, y: 2, w: 46, h: 46, rotation: 0,
        startTime: 0, endTime: 0,
        fit: "cover",
        shape: "rect",
        borderRadius: 8,
        panelColor: "#f4d88a"
      },
      {
        id: "bottom",
        label: "下格｜就是這個",
        type: "image",
        accept: "image/*",
        suggestedRatio: "4:3",
        hint: "放「喜歡/推推」的照片",
        x: 52, y: 52, w: 46, h: 46, rotation: 0,
        startTime: 0, endTime: 0,
        fit: "cover",
        shape: "rect",
        borderRadius: 8,
        panelColor: "#f4d88a"
      }
    ],
    labels: [
      { text: "Nah...", x: 6, y: 26, size: 7, color: "#1a1a1a", weight: 800, align: "left" },
      { text: "YES!", x: 6, y: 76, size: 8, color: "#1a1a1a", weight: 900, align: "left" }
    ],
    watermark: { text: "MemeSlot", x: 50, y: 97, size: 2.2, color: "rgba(0,0,0,0.28)", align: "center" }
  },
  {
    id: "this-is-fine",
    name: "This Is Fine 貼文",
    description: "一切都很好梗圖，方形貼文",
    category: "post",
    aspectRatio: "1:1",
    outputType: "image",
    width: 1080,
    height: 1080,
    background: { type: "gradient", value: ["#ffecd2", "#fcb69f"] },
    overlay: null,
    slots: [
      {
        id: "face",
        label: "主角照片",
        type: "image",
        accept: "image/*",
        suggestedRatio: "1:1",
        hint: "放你的臉或寵物，越淡定越好笑",
        x: 25, y: 18, w: 50, h: 50, rotation: 0,
        startTime: 0, endTime: 0,
        fit: "cover",
        shape: "circle",
        borderRadius: 999
      }
    ],
    labels: [
      { text: "THIS IS FINE.", x: 50, y: 86, size: 8, color: "#2d1b0e", weight: 900, align: "center" },
      { text: "🔥", x: 12, y: 30, size: 8, color: "#000", weight: 400, align: "center" },
      { text: "🔥", x: 82, y: 38, size: 10, color: "#000", weight: 400, align: "center" },
      { text: "🔥", x: 18, y: 72, size: 7, color: "#000", weight: 400, align: "center" }
    ],
    watermark: { text: "MemeSlot", x: 50, y: 96, size: 2.8, color: "rgba(45,27,14,0.3)", align: "center" }
  },
  {
    id: "movie-poster",
    name: "電影海報主角",
    description: "橫式電影名場面，你就是主角",
    category: "movie",
    aspectRatio: "16:9",
    outputType: "image",
    width: 1920,
    height: 1080,
    background: { type: "gradient", value: ["#0f0c29", "#302b63", "#24243e"] },
    overlay: { type: "vignette" },
    slots: [
      {
        id: "hero",
        label: "主角照",
        type: "image",
        accept: "image/*",
        suggestedRatio: "3:4 人像",
        hint: "建議半身或全身人像照",
        x: 8, y: 10, w: 34, h: 78, rotation: -1,
        startTime: 0, endTime: 0,
        fit: "cover",
        shape: "rect",
        borderRadius: 6
      },
      {
        id: "scene",
        label: "場景照",
        type: "image",
        accept: "image/*",
        suggestedRatio: "16:9 橫式",
        hint: "放背景場景或對手戲照片",
        x: 48, y: 18, w: 46, h: 52, rotation: 1,
        startTime: 0, endTime: 0,
        fit: "cover",
        shape: "rect",
        borderRadius: 6
      }
    ],
    labels: [
      { text: "THE MEME", x: 73, y: 82, size: 6, color: "#f5e6c8", weight: 900, align: "center", font: "Georgia, serif", letterSpacing: 6 },
      { text: "A FILM BY YOU", x: 73, y: 90, size: 2.2, color: "#d4c4a0", weight: 400, align: "center", font: "Georgia, serif", letterSpacing: 4 },
      { text: "COMING SOON", x: 73, y: 14, size: 2, color: "#d4c4a0", weight: 600, align: "center", font: "Georgia, serif", letterSpacing: 6 }
    ],
    watermark: { text: "MemeSlot", x: 95, y: 96, size: 1.6, color: "rgba(245,230,200,0.35)", align: "right" }
  },
  {
    id: "breaking-news",
    name: "突發新聞貼文",
    description: "重大消息就是你，4:5 貼文",
    category: "post",
    aspectRatio: "4:5",
    outputType: "image",
    width: 1080,
    height: 1350,
    background: { type: "gradient", value: ["#8b0000", "#cc0000"] },
    overlay: null,
    slots: [
      {
        id: "news-photo",
        label: "新聞主圖",
        type: "image",
        accept: "image/*",
        suggestedRatio: "4:3",
        hint: "放當事人照片，越認真越好笑",
        x: 5, y: 16, w: 90, h: 52, rotation: 0,
        startTime: 0, endTime: 0,
        fit: "cover",
        shape: "rect",
        borderRadius: 2
      }
    ],
    labels: [
      { text: "BREAKING NEWS", x: 50, y: 10, size: 6.5, color: "#ffffff", weight: 900, align: "center", letterSpacing: 2 },
      { text: "突發：這個人也太好笑了", x: 50, y: 78, size: 4.2, color: "#ffffff", weight: 800, align: "center" },
      { text: "專家表示：真的笑不活", x: 50, y: 85, size: 2.6, color: "#ffe0e0", weight: 500, align: "center" },
      { text: "LIVE", x: 10, y: 10, size: 3, color: "#ff0000", weight: 900, align: "left", bg: "#ffffff", bgPad: 1 }
    ],
    watermark: { text: "MemeSlot", x: 50, y: 96, size: 2.2, color: "rgba(255,255,255,0.35)", align: "center" }
  },
  {
    id: "reel-reaction",
    name: "短片反應模板",
    description: "上影片下字幕反應，直式短片",
    category: "reel",
    aspectRatio: "9:16",
    outputType: "video",
    duration: 5,
    fps: 30,
    background: { type: "gradient", value: ["#141e30", "#243b55"] },
    overlay: null,
    slots: [
      {
        id: "clip",
        label: "主影片",
        type: "video",
        accept: "video/*",
        suggestedRatio: "9:16 直式",
        hint: "上傳一段短影片（建議 5 秒內）",
        x: 5, y: 8, w: 90, h: 62, rotation: 0,
        startTime: 0, endTime: 5,
        fit: "cover",
        shape: "rect",
        borderRadius: 16
      },
      {
        id: "reaction",
        label: "反應照片",
        type: "image",
        accept: "image/*",
        suggestedRatio: "1:1",
        hint: "放你的反應臉（會出現在下方）",
        x: 30, y: 73, w: 40, h: 22, rotation: 0,
        startTime: 0, endTime: 5,
        fit: "cover",
        shape: "circle",
        borderRadius: 999
      }
    ],
    labels: [
      { text: "我的反應 👇", x: 50, y: 71, size: 3.2, color: "#ffffff", weight: 700, align: "center" }
    ],
    watermark: { text: "MemeSlot", x: 50, y: 97, size: 2, color: "rgba(255,255,255,0.3)", align: "center" }
  },
  {
    id: "movie-subtitle",
    name: "電影字幕名場面",
    description: "橫式電影截圖加字幕感",
    category: "movie",
    aspectRatio: "16:9",
    outputType: "image",
    width: 1920,
    height: 1080,
    background: { type: "color", value: "#000000" },
    overlay: { type: "letterbox" },
    slots: [
      {
        id: "scene",
        label: "場景照片",
        type: "image",
        accept: "image/*",
        suggestedRatio: "16:9 橫式",
        hint: "放一張有戲劇張力的照片",
        x: 0, y: 10, w: 100, h: 80, rotation: 0,
        startTime: 0, endTime: 0,
        fit: "cover",
        shape: "rect",
        borderRadius: 0
      }
    ],
    labels: [
      { text: "「 當你以為今天沒事了... 」", x: 50, y: 82, size: 3.2, color: "#ffffff", weight: 600, align: "center", font: "\"Noto Sans TC\", sans-serif" },
      { text: "- MemeSlot Pictures -", x: 50, y: 6, size: 1.8, color: "rgba(255,255,255,0.55)", weight: 400, align: "center", letterSpacing: 6 }
    ],
    watermark: { text: "MemeSlot", x: 95, y: 96, size: 1.5, color: "rgba(255,255,255,0.35)", align: "right" }
  },
  {
    id: "post-vs",
    name: "左右對決貼文",
    description: "兩張照片正面對決，4:5 貼文",
    category: "post",
    aspectRatio: "4:5",
    outputType: "image",
    width: 1080,
    height: 1350,
    background: { type: "gradient", value: ["#1a1a2e", "#16213e"] },
    overlay: null,
    slots: [
      {
        id: "left",
        label: "左邊選手",
        type: "image",
        accept: "image/*",
        suggestedRatio: "3:4 人像",
        hint: "放第一位選手/選項",
        x: 3, y: 18, w: 44, h: 58, rotation: -2,
        startTime: 0, endTime: 0,
        fit: "cover",
        shape: "rect",
        borderRadius: 10
      },
      {
        id: "right",
        label: "右邊選手",
        type: "image",
        accept: "image/*",
        suggestedRatio: "3:4 人像",
        hint: "放第二位選手/選項",
        x: 53, y: 18, w: 44, h: 58, rotation: 2,
        startTime: 0, endTime: 0,
        fit: "cover",
        shape: "rect",
        borderRadius: 10
      }
    ],
    labels: [
      { text: "誰贏？", x: 50, y: 11, size: 7, color: "#ffffff", weight: 900, align: "center" },
      { text: "VS", x: 50, y: 50, size: 8, color: "#ff4757", weight: 900, align: "center", stroke: "#ffffff", strokeWidth: 1.5 }
    ],
    watermark: { text: "MemeSlot", x: 50, y: 96, size: 2.2, color: "rgba(255,255,255,0.3)", align: "center" }
  },
  {
    id: "square-quote",
    name: "金句迷因圖",
    description: "一張圖配大字，方形迷因",
    category: "post",
    aspectRatio: "1:1",
    outputType: "image",
    width: 1080,
    height: 1080,
    background: { type: "color", value: "#111111" },
    overlay: { type: "bottom-fade" },
    slots: [
      {
        id: "bg",
        label: "背景照片",
        type: "image",
        accept: "image/*",
        suggestedRatio: "1:1 方形",
        hint: "放任何照片當底圖",
        x: 0, y: 0, w: 100, h: 100, rotation: 0,
        startTime: 0, endTime: 0,
        fit: "cover",
        shape: "rect",
        borderRadius: 0
      }
    ],
    labels: [
      { text: "當我說「沒事」的時候", x: 50, y: 78, size: 4.8, color: "#ffffff", weight: 900, align: "center" },
      { text: "其實真的沒事", x: 50, y: 87, size: 3.2, color: "#f0f0f0", weight: 500, align: "center" }
    ],
    watermark: { text: "MemeSlot", x: 93, y: 96, size: 2.5, color: "rgba(255,255,255,0.4)", align: "right" }
  }
];

export const CATEGORIES = [
  { id: "all", label: "全部" },
  { id: "reel", label: "直式短片" },
  { id: "post", label: "貼文梗圖" },
  { id: "movie", label: "橫式電影" }
];

export function getTemplateById(id) {
  return TEMPLATES.find(t => t.id === id);
}
