import clickModal from "../model/click.js"

const clickController = {};

clickController.getClicksByLinkId = async (req, res) => {
    try {
        const { linkId } = req.params;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 100;
        const skip = (page - 1) * limit;
        const userId = req.user.id; // Assuming user ID is available in req.user after authentication

        const clicks = await clickModal.find({ linkId, userId }).skip(skip).limit(limit);
        const total = await clickModal.countDocuments({ linkId, userId });
        const totalPages = Math.ceil(total / limit);

        res.status(200).json({
            clicks,
            pagination: {
                page,
                limit,
                total,
                totalPages
            }
        });
    } catch (error) {
        console.error('Error fetching clicks:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

clickController.getAllClicks = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 100;
        const skip = (page - 1) * limit;
        const userId = req.user.id; // Assuming user ID is available in req.user after authentication

        const links = await clickModal.find({ userId }).skip(skip).limit(limit);
        const total = await clickModal.countDocuments({ userId });
        const totalPages = Math.ceil(total / limit);

        res.status(200).json({
            links,
            pagination: {
                page,
                limit,
                total,
                totalPages
            }
        });
    } catch (error) {
        console.error('Error fetching all clicks:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

clickController.queryClicks = async (req, res) => {
    try {
        const { linkId, startDate, endDate, specificDate } = req.query;
        const query = {};

        if (linkId) {
            query.linkId = linkId;
        }

        if (startDate && endDate) {
            query.createdAt = { $gte: new Date(startDate), $lte: new Date(endDate) };
        }

        if (specificDate) {
            const date = new Date(specificDate);
            query.createdAt = {
                $gte: date.setHours(0, 0, 0, 0),
                $lte: date.setHours(23, 59, 59, 999)
            };
        }

        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 100;
        const skip = (page - 1) * limit;

        const links = await clickModal.find({ ...query, userId: req.user.id }).skip(skip).limit(limit);
        const total = await clickModal.countDocuments({ ...query, userId: req.user.id });
        const totalPages = Math.ceil(total / limit);

        res.status(200).json({
            links,
            pagination: {
                page,
                limit,
                total,
                totalPages
            }
        });
    } catch (error) {
        console.error('Error querying clicks:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export default clickController;