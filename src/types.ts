export type Currency = "USD";
export type OpportunityStatus = "new" | "approved" | "rejected" | "expired";
export type TradeStatus =
  | "buy_placed"
  | "waiting_offer"
  | "offer_received"
  | "accepted"
  | "listed"
  | "sold"
  | "failed";

export interface MarketCandidate {
  appid: number;
  marketHashName: string;
  currency: Currency;
  aimPrice: number;
  steamPrice: number;
  volume24h: number;
}

export interface OpportunityEvaluation {
  accepted: boolean;
  expectedProfit: number;
  expectedRoi: number;
  rejectionReason?: string;
}

export interface PriceSnapshotInput {
  source: "aim" | "steam";
  price: number;
  currency: Currency;
  volume24h: number;
}

export interface OpportunityInput {
  aimPrice: number;
  steamExpectedSell: number;
  steamFee: number;
  expectedProfit: number;
  expectedRoi: number;
  status: "approved" | "rejected";
}

export interface ScanJobData {
  trigger: "bootstrap" | "schedule";
}

export interface ExecutionJobData {
  opportunityId: number;
  itemId: number;
  marketHashName: string;
  aimPrice: number;
  expectedSteamPrice: number;
}

export interface SteamOfferJobData {
  tradeId: number;
  opportunityId: number;
  itemId: number;
  marketHashName: string;
}
