export const assets = "/assets/mango-sky/";

export const chapters = [
  { id: "start", en: "Mango Sky", th: "Mango Sky" },
  { id: "dawn", en: "Before dawn, he hears his mother calling.", th: "ก่อนฟ้าสาง เขาได้ยินเสียงแม่เรียก" },
  { id: "terraces", image: "terraces", focus: "24%", en: "He crosses the rice fields alone.", th: "เขาข้ามทุ่งนาไปตามลำพัง" },
  { id: "market", image: "aisle", focus: "24%", en: "Above the clatter of the market, he hears her again.", th: "ท่ามกลางเสียงจอแจในตลาด เขาได้ยินเสียงแม่อีกครั้ง" },
  { id: "river", image: "river", focus: "33%", en: "Run home, little elephant.", th: "วิ่งกลับบ้านนะ เจ้าช้างน้อย" },
] as const;

export const copy = {
  en: {
    platform: "Coming to iPhone", language: "Language", play: "Watch gameplay", close: "Close",
    scroll: "Explore the story", top: "Back to top", navigation: "Story scenes",
    story: "A little elephant sets out to find his family.",
    video: "A little elephant breaks out of camp, somersaults and jumps across bamboo bridges in the rice terraces.",
  },
  th: {
    platform: "พบกันเร็ว ๆ นี้บน iPhone", language: "ภาษา", play: "ชมเกมเพลย์", close: "ปิด",
    scroll: "ติดตามเรื่องราว", top: "กลับขึ้นด้านบน", navigation: "ฉากในเรื่อง",
    story: "ช้างน้อยออกเดินทางตามหาครอบครัว",
    video: "ช้างน้อยหนีออกจากปางช้าง ตีลังกา และกระโดดข้ามสะพานไม้ไผ่กลางนาขั้นบันได",
  },
};

export type Language = keyof typeof copy;
export type Labels = typeof copy[Language];
