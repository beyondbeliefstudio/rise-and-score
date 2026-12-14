// Runs every 10 minutes. Does nothing (one small read) unless a new episode is waiting.
import { syncStep, recordResult } from "../lib/yoto.mjs";

export default async () => {
  try {
    const result = await syncStep();
    if (result.status !== "up-to-date") await recordResult(result);
    console.log("yoto-sync", JSON.stringify(result));
  } catch (err) {
    await recordResult({ status: "error", error: String(err.message || err) });
    console.error("yoto-sync failed", err);
  }
};

export const config = { schedule: "*/10 * * * *" };
