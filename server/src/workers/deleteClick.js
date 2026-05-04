import { Worker } from "bullmq";

import { deleteLinkClicksQueueName } from "../queue/queues.js";
import ClickModel from "../model/click.js";
import mongoose from "mongoose";
import redis from "../config/redis.js";

const deleteClickWorker = new Worker(deleteLinkClicksQueueName, async (job) => {
    const { linkId } = job.data;
    try {
        await ClickModel.deleteMany({ linkId: new mongoose.Types.ObjectId(linkId) });
        console.log(`All clicks for link ID ${linkId} have been deleted.`);
    } catch (error) {
        console.error(`Error deleting clicks for link ID ${linkId}:`, error);
        throw error; // Rethrow the error to let BullMQ handle retries
    }
}, {
    connection: redis, // Use the same MongoDB connection for BullMQ
    concurrency: 5, // Process up to 5 jobs concurrently
});

deleteClickWorker.on("completed", (job) => {
    console.log(`Job with ID ${job.id} has been completed.`);
});

deleteClickWorker.on("failed", (job, err) => {
    console.error(`Job with ID ${job.id} has failed. Error: ${err.message}`);
});

export default deleteClickWorker;