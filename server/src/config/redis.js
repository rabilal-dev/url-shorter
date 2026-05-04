import Redis from 'ioredis';
import config from './config.js';

const redis = new Redis({
    host: config.redis.host,
    port: config.redis.port,
    maxRetriesPerRequest: null, // Disable retrying failed commands
})

redis.on('error', (err) => {
    console.error('Redis error:', err);
});

export default redis;