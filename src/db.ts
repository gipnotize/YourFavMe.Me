import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { Pool, type PoolClient } from "pg";

import { appConfig } from "./config.js";
import type { OpportunityInput, PriceSnapshotInput, TradeStatus } from "./types.js";

export const db = new Pool({
  connectionString: appConfig.databaseUrl,
});

export async function initDb(): Promise<void> {
  const thisDir = path.dirname(fileURLToPath(import.meta.url));
  const schemaPath = path.resolve(thisDir, "../db/schema.sql");
  const schemaSql = await readFile(schemaPath, "utf8");
  await db.query(schemaSql);
}

export async function closeDb(): Promise<void> {
  await db.end();
}

export async function withTx<T>(fn: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    const value = await fn(client);
    await client.query("COMMIT");
    return value;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function upsertItem(marketHashName: string, appid: number): Promise<number> {
  const result = await db.query<{ id: number }>(
    `
      INSERT INTO items (market_hash_name, appid)
      VALUES ($1, $2)
      ON CONFLICT (market_hash_name)
      DO UPDATE SET appid = EXCLUDED.appid
      RETURNING id
    `,
    [marketHashName, appid],
  );
  return result.rows[0].id;
}

export async function savePriceSnapshot(itemId: number, data: PriceSnapshotInput): Promise<void> {
  await db.query(
    `
      INSERT INTO price_snapshots (item_id, source, price, currency, volume_24h)
      VALUES ($1, $2, $3, $4, $5)
    `,
    [itemId, data.source, data.price, data.currency, data.volume24h],
  );
}

export async function insertOpportunity(itemId: number, data: OpportunityInput): Promise<number> {
  const result = await db.query<{ id: number }>(
    `
      INSERT INTO opportunities (
        item_id,
        aim_price,
        steam_expected_sell,
        steam_fee,
        expected_profit,
        expected_roi,
        status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id
    `,
    [
      itemId,
      data.aimPrice,
      data.steamExpectedSell,
      data.steamFee,
      data.expectedProfit,
      data.expectedRoi,
      data.status,
    ],
  );
  return result.rows[0].id;
}

export async function createTrade(opportunityId: number, budgetReserved: number): Promise<number> {
  const result = await db.query<{ id: number }>(
    `
      INSERT INTO trades (opportunity_id, status, budget_reserved)
      VALUES ($1, 'buy_placed', $2)
      RETURNING id
    `,
    [opportunityId, budgetReserved],
  );
  return result.rows[0].id;
}

export async function updateTradeStatus(tradeId: number, status: TradeStatus): Promise<void> {
  await db.query(`UPDATE trades SET status = $2 WHERE id = $1`, [tradeId, status]);
}

export async function insertSteamOffer(
  tradeId: number,
  offer: {
    offerId: string;
    partnerSteamId64: string;
    offerState: string;
    receivedItems: string[];
  },
): Promise<void> {
  await db.query(
    `
      INSERT INTO steam_offers (trade_id, offer_id, partner_steamid64, offer_state, received_items_json)
      VALUES ($1, $2, $3, $4, $5::jsonb)
      ON CONFLICT (offer_id)
      DO UPDATE SET offer_state = EXCLUDED.offer_state, received_items_json = EXCLUDED.received_items_json
    `,
    [tradeId, offer.offerId, offer.partnerSteamId64, offer.offerState, JSON.stringify(offer.receivedItems)],
  );
}

export async function insertAuditEvent(
  entityType: string,
  entityId: string,
  eventType: string,
  payload: unknown,
): Promise<void> {
  await db.query(
    `
      INSERT INTO audit_events (entity_type, entity_id, event_type, payload_json)
      VALUES ($1, $2, $3, $4::jsonb)
    `,
    [entityType, entityId, eventType, JSON.stringify(payload ?? {})],
  );
}
