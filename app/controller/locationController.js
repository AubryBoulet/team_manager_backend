import { getLocation } from "../model/locationModel.js";

export async function getLocationController(req,res) {
    try {
        const team_id = req.userData.team_id;
        const result = await getLocation(team_id);
        res.status(200).json(result);
    } catch (error) {
        console.error('Error fetching location:', error);
        res.status(500).json({ error: 'An error occurred while fetching location data' });
    }
}