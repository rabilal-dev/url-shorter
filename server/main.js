import express from 'express';
import cors from 'cors';
import dbConnect from './src/config/db.js';
import config from './src/config/config.js';
import routers from './src/routes/index.js';
import { redirectLink } from './src/controller/link.controller.js';
import recordLinkVisitWorker from './src/workers/recordLinkvisit.js';
import deleteClickWorker from './src/workers/deleteClick.js';

const main = async () => {
    try {
        const app = express();

        app.use(cors());
        app.use(express.json());

        await dbConnect();

        // Start the queue worker
        console.log('Starting queue worker...');
        recordLinkVisitWorker;
        deleteClickWorker;

        app.get('/', (req, res) => {
            res.send('Hello World!');
        });

        app.get("/:shortUrl", redirectLink);

        app.use('/api/v1', routers);

        const PORT = config.port;
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    } catch (error) {
        console.error('Error starting server:', error);
    }
}

await main();

