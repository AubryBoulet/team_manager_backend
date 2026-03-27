import { addMealReservation, checkMealStatus, confirmMealReservation, freeMealReservation, getMealReservationByTeamId, updateMealReservation } from "../model/mealModel.js";

export async function getMealReservationController(req,res){
    try{
        const result = await getMealReservationByTeamId(req.userData.team_id);
        return res.status(200).json(result);
    } catch (error) {
        console.error('Error fetching meal reservations:', error);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
}

async function checkMealStatusController(team_id){
    try{
        const result = await checkMealStatus(team_id);
        return result;
    } catch (error) {
        console.error('Error checking meal status:', error);
        throw error;
    }
};

export async function addMealReservationController(req,res){
    const datas = req.body;
    try{
        const result = await addMealReservation(req.userData.team_id, datas);
        return res.status(201).json({ message: 'Meal reservation added successfully', reservationId: result.insertId });
    } catch (error) {
        console.error('Error adding meal reservation:', error);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
}

export async function updateMealReservationStatusController(req,res){
    const datas = req.body;
    try{
        const status = await checkMealStatusController(req.userData.team_id);
        if (status.length > 0 && status[0].status === 1) {
            return res.status(400).json({ error: {french: "La réservation de repas a déjà été confirmée, veuillez nous contacter pour effectuer des modifications",english: "Meal reservation already confirmed, please contact us to make changes"} });
        }
        for (const day in datas) {
            await updateMealReservation(datas[day].id, datas[day].quantity);
        }
        return res.status(200).json({ message: 'Meal reservation updated successfully' });
    } catch (error) {
        console.error('Error updating meal reservation:', error);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
}

export async function confirmMealReservationController(req,res){
    try{
        await confirmMealReservation(req.body.team_id);
        return res.status(200).json({ message: 'Meal reservation confirmed successfully' });
    } catch (error) {
        console.error('Error confirming meal reservation:', error);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
}

export async function freeMealReservationController(req,res){
    try{
        await freeMealReservation(req.body.team_id);
        return res.status(200).json({ message: 'Meal reservation freed successfully' });
    } catch (error) {
        console.error('Error freeing meal reservation:', error);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
};