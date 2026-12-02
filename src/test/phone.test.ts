import { describe, expect, it } from "vitest";
import { isPhoneUserAgent } from "@/lib/phone";

const ANDROID_PHONE =
  "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36";
const IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";
const ANDROID_TABLET =
  "Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";
const WINDOWS_DESKTOP =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";
const MAC_DESKTOP =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";

describe("isPhoneUserAgent", () => {
  it("accepts an Android phone", () => {
    expect(isPhoneUserAgent(ANDROID_PHONE)).toBe(true);
  });

  it("accepts an iPhone", () => {
    expect(isPhoneUserAgent(IPHONE)).toBe(true);
  });

  it("rejects an Android tablet", () => {
    expect(isPhoneUserAgent(ANDROID_TABLET)).toBe(false);
  });

  it("rejects a Windows desktop", () => {
    expect(isPhoneUserAgent(WINDOWS_DESKTOP)).toBe(false);
  });

  it("rejects a Mac desktop", () => {
    expect(isPhoneUserAgent(MAC_DESKTOP)).toBe(false);
  });
});
