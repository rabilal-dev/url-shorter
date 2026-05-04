import { Queue } from "bullmq";
import redis from "../config/redis.js";

export const queueName = "recordLinkVisit";
export const recordLinkVisitQueue = new Queue(queueName, {
    connection: redis,
});

recordLinkVisitQueue.on("completed", (job) => {
    console.log(`Job with ID ${job.id} has been completed.`);
});

recordLinkVisitQueue.on("failed", (job, err) => {
    console.error(`Job with ID ${job.id} has failed. Error: ${err.message}`);
});

// Queue deleting clicks when a link is deleted
export const deleteLinkClicksQueueName = "deleteLinkClicks";
export const deleteLinkClicksQueue = new Queue(deleteLinkClicksQueueName, {
    connection: redis,
});

deleteLinkClicksQueue.on("completed", (job) => {
    console.log(`Job with ID ${job.id} has been completed.`);
});

deleteLinkClicksQueue.on("failed", (job, err) => {
    console.error(`Job with ID ${job.id} has failed. Error: ${err.message}`);
});