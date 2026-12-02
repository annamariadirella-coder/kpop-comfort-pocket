import { supabase } from "@/integrations/supabase/client";

export type Photo = { id: string; url: string; caption: string | null; path?: string };

/** Uploaded photos are saved in photos.path as "storage:<file path>". */
export const STORAGE_PREFIX = "storage:";
export const PHOTO_BUCKET = "favorite-photos";

export const photosQueryKey = ["photos"] as const;

export async function fetchPhotos(): Promise<Photo[]> {
  const { data, error } = await supabase
    .from("photos")
    .select("id, path, caption")
    .order("created_at", { ascending: false });
  if (error) throw error;
  const rows = data ?? [];
  const stored = rows.filter((r) => r.path.startsWith(STORAGE_PREFIX)).map((r) => r.path.slice(STORAGE_PREFIX.length));
  const signed = new Map<string, string>();
  if (stored.length > 0) {
    const { data: urls } = await supabase.storage.from(PHOTO_BUCKET).createSignedUrls(stored, 60 * 60 * 24);
    for (const u of urls ?? []) if (u.path && u.signedUrl) signed.set(u.path, u.signedUrl);
  }
  return rows.map((p) => ({
    id: p.id,
    path: p.path,
    url: p.path.startsWith(STORAGE_PREFIX) ? (signed.get(p.path.slice(STORAGE_PREFIX.length)) ?? "") : p.path,
    caption: p.caption,
  }));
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
