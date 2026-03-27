import { addAccommodationReservation, checkAccommodationAvailability, checkAccommodationStatus, confirmAccommodationReservation, getAccommodationReservationByTeamId, updateAccommodationReservation } from "../model/accommodationModel.js";

export async function getAccommodationController(req,res){
    try{
        const result = await getAccommodationReservationByTeamId(req.userData.team_id);
        return res.status(200).json(result);
    } catch (error) {
        console.error('Error fetching accommodation reservations:', error);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
}

export async function addAccommodationController(req,res){
    const datas = req.body;
    try{
        const result = await addAccommodationReservation(req.userData.team_id, datas);
        return res.status(201).json({ message: 'Accommodation reservation added successfully', reservationId: result.insertId });
    } catch (error) {
        console.error('Error adding accommodation reservation:', error);
        if (error.message === 'Not enough rooms.') {
            return res.status(400).json({ error: {french: 'Pas assez de chambres disponibles pour les nuits demandées.', english: 'Not enough rooms available for the requested nights.'} });
        }
        return res.status(500).json({ error: 'Internal Server Error' });
    }
}

export async function updateAccommodationController(req,res) {
    const datas = req.body;
    try{
        const status = await checkAccommodationStatusController(req.userData.team_id);
        if (status >= 1) {
            return res.status(400).json({ error: {french: "La réservation d'hébergement a déjà été confirmée, veuillez nous contacter pour effectuer des modifications",english: "Accommodation reservation already confirmed, please contact us to make changes"} });
        }
        for (const night in datas) {
            await updateAccommodationReservation(datas[night].id, datas[night].quantity);
        }
        return res.status(200).json({ message: 'Accommodation reservation updated successfully' });
    } catch (error) {
        console.error('Error updating accommodation reservation:', error.message);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
}

export async function confirmAccommodationController(req,res){
    try{
        await confirmAccommodationReservation(req.body.team_id);
        return res.status(200).json({ message: 'Accommodation reservation confirmed successfully' });
    } catch (error) {
        console.error('Error confirming accommodation reservation:', error);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
}

export async function freeAccommodationController(req,res){
    try{
        await freeAccommodationReservation(req.body.team_id);
        return res.status(200).json({ message: 'Accommodation reservation freed successfully' });
    } catch (error) {
        console.error('Error freeing accommodation reservation:', error);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
}

async function checkAccommodationStatusController(team_id){
    try{
        const result = await checkAccommodationStatus(team_id);
        return result[0].status;
    } catch (error) {
        console.error('Error checking accommodation status:', error);
        throw error;
    }
}