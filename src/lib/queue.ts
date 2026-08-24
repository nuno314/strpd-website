import { Queue } from "bullmq";
import { getRedis } from "@/lib/redis";

let queue: Queue | null | undefined;

export function getPaymentQueue() {
  if (queue !== undefined) return queue;
  const redis = getRedis();
  if (!redis) {
    queue = null;
    return null;
  }
  queue = new Queue("payments", {
    connection: redis,
    defaultJobOptions: { attempts: 5, backoff: { type: "exponential", delay: 2000 } },
  });
  return queue;
}

export async function enqueuePaymentJob(paymentId: string) {
  const q = getPaymentQueue();
  if (!q) return false;
  await q.add("settle", { paymentId });
  return true;
}
