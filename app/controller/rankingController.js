import { addRanking, getAllRankings } from "../model/rankingModel.js";

export async function getAllRankingsController(req,res){
    try {
        const rankings = await getAllRankings();
        return res.status(200).json(rankings);
    } catch (error) {
        console.error('Error fetching rankings:', error);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
};

export async function addRankingController(req,res){
    if (!req.userData.isAdmin) {
        return res.status(403).json({ error: 'Forbidden: Admins only' });
    }
    const { name, url } = req.body;
    try {
        const result = await addRanking(name, url);
        return res.status(201).json({ message: 'Ranking added successfully', rankingId: result.insertId });
    } catch (error) {
        console.error('Error adding ranking:', error);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
};