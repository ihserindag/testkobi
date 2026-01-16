const aiService = require('../services/aiService');
const { success, error } = require('../utils/response');

exports.analyzeFunnel = async (req, res, next) => {
    try {
        const funnelData = req.body;
        if (!funnelData) {
            return res.status(400).json(error("Analiz için veri gerekli."));
        }

        const analysis = await aiService.analyzeFunnel(funnelData);
        res.json(success(analysis));
    } catch (err) {
        next(err);
    }
};

exports.suggestReengagement = async (req, res, next) => {
    try {
        const { customerName, lastInteractionDate, sector } = req.body;

        const suggestion = await aiService.suggestReengagement(customerName, lastInteractionDate, sector);
        res.json(success({ message: suggestion }));
    } catch (err) {
        next(err);
    }
};

exports.checkConfig = (req, res) => {
    const isConfigured = !!process.env.GEMINI_API_KEY;
    res.json(success({ isConfigured }));
};
