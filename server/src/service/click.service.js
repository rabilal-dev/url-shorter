import clickModal from '../model/click.js';
import LinkModel from '../model/links.js';

const clickService = {};

clickService.recordClick = async (linkId, userAgent, ipAddress, userId) => {
    try {
        const click = new clickModal({
            linkId,
            userAgent,
            ipAddress,
            userId
        });
        await click.save();
    } catch (error) {
        console.error('Error recording click:', error);
        throw error;
    }
};

export default clickService;