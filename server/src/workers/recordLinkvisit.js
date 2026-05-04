import { Worker } from "bullmq";
import redis from "../config/redis.js";
import { queueName } from "../queue/queues.js";
import clickService from "../service/click.service.js";

const recordLinkVisitWorker = new Worker(
    queueName,
    async (job) => {
        try {
            const { linkId, userAgent, ipAddress, userId } = job.data;
            console.log(`Processing job ${job.id}: Recording click for ${linkId}`);
            await clickService.recordClick(linkId, userAgent, ipAddress, userId);
            return { success: true, jobId: job.id };
        } catch (error) {
            console.error(`Error processing job ${job.id}:`, error);
            throw error;
        }
    },
    {
        connection: redis,
        concurrency: 5, // Process up to 5 jobs concurrently
    }
);

recordLinkVisitWorker.on("completed", (job) => {
    console.log(`Job ${job.id} completed successfully`);
});

recordLinkVisitWorker.on("failed", (job, err) => {
    console.error(`Job ${job.id} failed with error:`, err.message);
});

recordLinkVisitWorker.on("error", (error) => {
    console.error("Worker error:", error);
});

export default recordLinkVisitWorker;