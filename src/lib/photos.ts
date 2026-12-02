import { supabase } from "@/integrations/supabase/client";

export type Photo = { id: string; url: string; caption: string | null };

export const photosQueryKey = ["photos"] as const;

export async function fetchPhotos(): Promise<Photo[]> {
  const { data, error } = await supabase
    .from("photos")
    .select("id, path, caption")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map((p) => ({ id: p.id, url: p.path, caption: p.caption }));
}

export function isImageUrl(value: string): boolean {
  try {
    const u = new URL(value.trim());
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}

/** Picks a random photo, avoiding the one just shown when possible. */
export function pickRandom<T extends { id: string }>(list: T[], lastId?: string): T | undefined {
  const pool = list.length > 1 && lastId ? list.filter((p) => p.id !== lastId) : list;
  return pool[Math.floor(Math.random() * pool.length)];
}

type CommonsPage = { title: string; imageinfo?: { thumburl?: string; url: string; mime: string }[] };

/** Fetches a random free photo of the given group/idol from Wikimedia Commons. */
export async function fetchInternetPhoto(
  member: string,
  group: string,
): Promise<{ url: string; caption: string } | null> {
  const name = member === group ? member : `${member} ${group}`;
  const norm = (t: string) => t.toLowerCase().replace(/[^a-z0-9]/g, "");
  const key = norm(member);
  const params = new URLSearchParams({
    action: "query",
    format: "json",
    origin: "*",
    generator: "search",
    gsrsearch: `${name} filetype:bitmap`,
    gsrnamespace: "6",
    gsrlimit: "40",
    prop: "imageinfo",
    iiprop: "url|mime",
    iiurlwidth: "900",
  });
  const res = await fetch(`https://commons.wikimedia.org/w/api.php?${params.toString()}`);
  if (!res.ok) return null;
  const json = (await res.json()) as { query?: { pages?: Record<string, CommonsPage> } };
  const pages = Object.values(json.query?.pages ?? {}).filter((p) => {
    const info = p.imageinfo?.[0];
    return (
      info &&
      info.mime.startsWith("image/") &&
      !/logo|album|cover|sign/i.test(p.title) &&
      norm(p.title).includes(key) &&
      norm(p.title).includes(norm(group))
    );
  });
  const page = pages[Math.floor(Math.random() * pages.length)];
  const info = page?.imageinfo?.[0];
  if (!info) return null;
  return { url: info.thumburl ?? info.url, caption: member === group ? member : `${member} · ${group}` };
}

/** Members of the user's favorite groups; a solo artist lists themself. */
export const MEMBERS: Record<string, string[]> = {
  "Stray Kids": ["Bang Chan", "Lee Know", "Changbin", "Hyunjin", "Han Jisung", "Felix", "Seungmin", "I.N"],
  BTS: ["RM", "Jin", "Suga", "J-Hope", "Jimin", "V", "Jungkook"],
  ATEEZ: ["Hongjoong", "Seonghwa", "Yunho", "Yeosang", "San", "Mingi", "Wooyoung", "Jongho"],
  "G-Dragon": ["G-Dragon"],
  Astro: ["Cha Eun-woo", "MJ", "Jinjin", "Moonbin", "Rocky", "Yoon San-ha"],
  SEVENTEEN: ["S.Coups", "Jeonghan", "Joshua", "Jun", "Hoshi", "Wonwoo", "Woozi", "DK", "Mingyu", "The8", "Seungkwan", "Vernon", "Dino"],
  SHINee: ["Onew", "Key", "Minho", "Taemin", "Jonghyun"],
  NCT: ["Taeyong", "Jaehyun", "Doyoung", "Mark", "Haechan", "Jaemin", "Jeno", "Johnny", "Yuta", "Jungwoo"],
  EXO: ["Baekhyun", "Chanyeol", "Kai", "D.O.", "Suho", "Sehun", "Xiumin", "Chen", "Lay"],
  BTOB: ["Eunkwang", "Minhyuk", "Changsub", "Hyunsik", "Peniel", "Sungjae"],
  TXT: ["Yeonjun", "Soobin", "Beomgyu", "Taehyun", "Huening Kai"],
  RIIZE: ["Shotaro", "Eunseok", "Sungchan", "Wonbin", "Sohee", "Anton"],
  BIGBANG: ["Taeyang", "Daesung", "T.O.P"],
};
