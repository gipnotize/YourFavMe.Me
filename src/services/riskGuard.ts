import { appConfig } from "../config.js";
import type { MarketCandidate, OpportunityEvaluation } from "../types.js";

export function evaluateOpportunity(candidate: MarketCandidate): OpportunityEvaluation {
  const steamNet = candidate.steamPrice * (1 - appConfig.trading.steamFeeRate);
  const expectedProfit = Number((steamNet - candidate.aimPrice).toFixed(2));
  const expectedRoi = Number(((expectedProfit / candidate.aimPrice) * 100).toFixed(2));

  if (expectedRoi < appConfig.trading.minRoiPercent) {
    return {
      accepted: false,
      expectedProfit,
      expectedRoi,
      rejectionReason: "ROI below threshold",
    };
  }

  if (candidate.volume24h < appConfig.trading.minDailyVolume) {
    return {
      accepted: false,
      expectedProfit,
      expectedRoi,
      rejectionReason: "Volume below threshold",
    };
  }

  if (candidate.aimPrice > appConfig.trading.maxBudgetPerTrade) {
    return {
      accepted: false,
      expectedProfit,
      expectedRoi,
      rejectionReason: "Item price exceeds max budget per trade",
    };
  }

  return {
    accepted: true,
    expectedProfit,
    expectedRoi,
  };
}
