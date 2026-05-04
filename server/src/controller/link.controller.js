import mongoose from 'mongoose';
import redis from '../config/redis.js';
import LinkModel from '../model/links.js';
import ClickModel from '../model/click.js';
import { deleteLinkClicksQueue, recordLinkVisitQueue } from '../queue/queues.js';


const linkControllers = {};

linkControllers.createLink = async (req, res) => {
    try {
        const { originalUrl, shortUrl } = req.body;
        const userId = req.user.id; // Assuming user ID is available in req.user after authentication
        const urlShort = `${req.protocol}://${req.get('host')}/${shortUrl}`; // Generate short URL based on request
        // Create a new link document
        const newLink = new LinkModel({
            userId,
            originalUrl,
            shortUrl: urlShort, // Implement this function to generate a unique short URL
        });

        await newLink.save();
        redis.del(`links:${userId}`); // Invalidate cache for user's links after creating a new link

        res.status(201).json({ message: 'Link created successfully', link: newLink });
    } catch (error) {
        console.error('Error creating link:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

linkControllers.getLinks = async (req, res) => {
    try {
        const userId = req.user.id; // Assuming user ID is available in req.user after authentication
        // redis.del(`links:${userId}`); // Invalidate cache for user's links before fetching updated data
        redis.get(`links:${userId}`, async (err, cachedLinks) => {
            if (err) {
                console.error('Error fetching links from Redis:', err);
                return res.status(500).json({ message: 'Internal server error' });
            }

            if (cachedLinks) {
                console.log('Links fetched from Redis cache');
                return res.status(200).json({ links: JSON.parse(cachedLinks) });
            }

            // If not in cache, fetch from database

            const links = await LinkModel.aggregate([
                {
                    $match: {
                        userId: new mongoose.Types.ObjectId(userId)
                    }
                },
                {
                    $lookup: {
                        from: "clicks",            // collection name
                        localField: "_id",
                        foreignField: "linkId",
                        as: "clicks"
                    }
                },
                {
                    $addFields: {
                        clickCount: { $size: "$clicks" }
                    }
                },
                {
                    $project: {
                        clicks: 0 // remove full clicks array
                    }
                }
            ]);


            // Cache the links data in Redis for future requests
            redis.setex(`links:${userId}`, 3600, JSON.stringify(links)); // Cache for 1 hour

            console.log('Links fetched from database and cached in Redis');
            res.status(200).json({ links });
        });
    } catch (error) {
        console.error('Error fetching links:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

linkControllers.deleteLink = async (req, res) => {
    try {
        const { id } = req.params; // Assuming link ID is passed as a URL parameter
        const userId = req.user.id; // Assuming user ID is available in req.user after authentication

        // Find the link by ID and user ID, then delete
        const deletedLink = await LinkModel.findOneAndDelete({ _id: id, userId });
        

        if (!deletedLink) {
            return res.status(404).json({ message: 'Link not found' });
        }
        deleteLinkClicksQueue.add('deleteClicks', { linkId: id }); // Add job to delete clicks associated with the deleted link
        redis.del(`links:${userId}`); // Invalidate cache for user's links after deletion
        res.status(200).json({ message: 'Link deleted successfully' });
    } catch (error) {
        console.error('Error deleting link:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

linkControllers.updateLink = async (req, res) => {
    try {
        const { id } = req.params; // Assuming link ID is passed as a URL parameter
        const userId = req.user.id; // Assuming user ID is available in req.user after authentication

        // Find the link by ID and user ID, then update
        const updatedLink = await LinkModel.findOneAndUpdate(
            { _id: id, userId },
            { ...req.body },
            { new: true }
        );

        if (!updatedLink) {
            return res.status(404).json({ message: 'Link not found' });
        }

        redis.del(`links:${userId}`); // Invalidate cache for user's links after update
        res.status(200).json({ message: 'Link updated successfully', link: updatedLink });
    } catch (error) {
        console.error('Error updating link:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const redirectLink = async (req, res) => {
    try {

        const { shortUrl } = req.params; // Assuming short URL is passed as a URL parameter
        redis.get(`redirect:${shortUrl}`, async (err, cachedOriginalUrl) => {
            if (err) {
                console.error('Error fetching original URL from Redis:', err);
                return res.status(500).json({ message: 'Internal server error' });
            }

            const cachedData = JSON.parse(cachedOriginalUrl);

            if (cachedOriginalUrl) {
                console.log('Original URL fetched from Redis cache');
                await recordLinkVisitQueue.add('recordVisit', {
                    linkId: cachedData._id, // Pass link ID if available
                    userAgent: req.headers['user-agent'],
                    ipAddress: req.ip,
                    userId: cachedData.userId, // Pass user ID for recording click
                });
                return res.redirect(cachedData.originalUrl);
            }

            const shortUrlFull = `${req.protocol}://${req.get('host')}/${shortUrl}`; // Construct full short URL
            // If not in cache, fetch from database
            const link = await LinkModel.findOne({ shortUrl: shortUrlFull });

            if (!link) {
                return res.status(404).json({ message: 'Link not found' });
            }

            // Record the click in the queue
            await recordLinkVisitQueue.add('recordVisit', {
                linkId: link._id, // Pass link ID for recording click
                userId: link.userId, // Pass user ID for recording click
                userAgent: req.headers['user-agent'],
                ipAddress: req.ip,
            });
            // Cache the original URL in Redis for future requests
            redis.setex(`redirect:${shortUrl}`, 3600, JSON.stringify(link)); // Cache for 1 hour

            console.log('Original URL fetched from database and cached in Redis');
            res.redirect(link.originalUrl);
        });
    } catch (error) {
        console.error('Error redirecting link:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};


// Helper function to generate a unique short URL (you can implement this as needed)
function generateShortUrl() {
    return Math.random().toString(36).substring(2, 8); // Generates a random 6-character string
}




export default linkControllers;