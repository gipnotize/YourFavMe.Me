import type { MarketCandidate } from "../types.js";

const mockFeed: MarketCandidate[] = [
  {
    marketHashName: "CS2 Case: Recoil Case",
    appid: 730,
    currency: "USD",
    aimPrice: 1.28,
    steamPrice: 1.94,
    volume24h: 760,
  },
  {
    marketHashName: "CS2 Case: Fracture Case",
    appid: 730,
    currency: "USD",
    aimPrice: 0.84,
    steamPrice: 1.15,
    volume24h: 420,
  },
  {
    marketHashName: "CS2 Skin: AK-47 | Slate (FT)",
    appid: 730,
    currency: "USD",
    aimPrice: 2.7,
    steamPrice: 2.95,
    volume24h: 9,
  },
];

export async function scanMockMarkets(): Promise<MarketCandidate[]> {
  return mockFeed;
}
