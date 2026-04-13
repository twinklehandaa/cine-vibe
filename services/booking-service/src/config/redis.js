const Redis = require("ioredis");

// Railway provides REDIS_URL as a full URL; fallback to host+port for local Docker
const redisClient = process.env.REDIS_URL
  ? new Redis(process.env.REDIS_URL, {
      lazyConnect: true,
      maxRetriesPerRequest: null,
      retryStrategy: (times) => Math.min(times * 500, 5000),
      tls: process.env.REDIS_URL.startsWith("rediss://") ? {} : undefined,
    })
  : new Redis({
      host: process.env.REDIS_HOST || "127.0.0.1",
      port: Number(process.env.REDIS_PORT || 6379),
      lazyConnect: true,
      maxRetriesPerRequest: null,
      retryStrategy: (times) => Math.min(times * 500, 5000),
    });

const connectRedis = async () => {
  if (redisClient.status === "ready") return redisClient;
  await redisClient.connect();
  console.log("Booking service connected to Redis");
  return redisClient;
};

const disconnectRedis = async () => {
  if (["ready", "connect"].includes(redisClient.status)) {
    await redisClient.quit();
  }
};

module.exports = { redisClient, connectRedis, disconnectRedis };
