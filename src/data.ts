export interface Word {
  k: string;
  e: string;
  p: string;
  qType?: 'type' | 'choice';
}

export const allData: Word[] = [
  { k: "목적", e: "a purpose", p: "명사" },
  { k: "방문", e: "a visit", p: "명사" },
  { k: "관광", e: "sightseeing", p: "명사" },
  { k: "체류", e: "a stay", p: "명사" },
  { k: "기간", e: "a duration", p: "명사" },
  { k: "직업", e: "an occupation", p: "명사" },
  { k: "직업", e: "a job", p: "명사" },
  { k: "숙소", e: "an accommodation", p: "명사" },
  { k: "호텔", e: "a hotel", p: "명사" },
  { k: "귀국 항공권", e: "a return ticket", p: "명사" },
  { k: "신고하다", e: "declare", p: "동사" },
  { k: "세관 신고", e: "a declaration", p: "명사" },
  { k: "지문", e: "a fingerprint", p: "명사" },
  { k: "최종 목적지", e: "a final destination", p: "명사" },
  { k: "주소", e: "an address", p: "명사" }
];

export const shuffle = <T,>(arr: T[]): T[] => {
  return [...arr].sort(() => Math.random() - 0.5);
};
