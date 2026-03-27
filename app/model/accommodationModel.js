import { executeQuery } from "../sql.js";

export async function getAccommodationReservationByTeamId(teamId) {
    const year = new Date().getFullYear()
    let queryText = "SELECT COUNT(DISTINCT (team_id)) AS count FROM accommodation_reservation;";
    const count = await executeQuery(queryText,[]);
    queryText = "SELECT id, night, quantity, status FROM accommodation_reservation WHERE team_id = ? AND YEAR(created_at) = ?";
    const result = await executeQuery(queryText,[teamId, year]);
    return {total: count[0].count, reservations:result}
}

export async function addAccommodationReservation(team_id, datas) {
    const values = [];
    
    if (!await checkAccommodationAvailability()) { // If reservation is not available
        throw new Error('Not enough rooms.');
    }

    for (const night in datas) {
        values.push([team_id, night, datas[night].quantity]);
    };


    // Build dynamic VALUES clause for multiple rows
    const placeholders = values.map(() => '(?, ?, ?)').join(',');
    const queryText = `INSERT INTO accommodation_reservation (team_id, night, quantity) VALUES ${placeholders}`;
    
    // Flatten the values array for the query
    const flatValues = values.flat();
    
    return executeQuery(queryText, flatValues);
}
export function updateAccommodationReservation(id, quantity) {
    const queryText = "UPDATE accommodation_reservation SET quantity = ? WHERE id = ?";
    const values = [quantity, id];
    return executeQuery(queryText, values);
}
export function confirmAccommodationReservation(team_id) {
    const year = new Date().getFullYear()
    const queryText = "UPDATE accommodation_reservation SET status = 1 WHERE team_id = ? AND YEAR(created_at) = ?";
    return executeQuery(queryText, [team_id, year]);
}

export async function checkAccommodationAvailability() {
    // const queryText = "SELECT SUM(quantity) AS total_reserved FROM accommodation_reservation WHERE night";
    const queryText = "SELECT COUNT(DISTINCT (team_id)) FROM accommodation_reservation;"
    return executeQuery(queryText, []).then(result => {
        const totalReserved = result || 0;
        const totalCapacity = 4; // Assuming a total capacity of 4
        return totalReserved < totalCapacity;
    });
}

export function freeAccommodationReservation(team_id) {
    const year = new Date().getFullYear()
    const queryText = "DELETE FROM accommodation_reservation WHERE team_id = ? AND YEAR(created_at) = ?";
    return executeQuery(queryText, [team_id, year]);
}

export function checkAccommodationStatus(team_id) {
    const year = new Date().getFullYear()
    const queryText = "SELECT status FROM accommodation_reservation WHERE team_id = ? AND YEAR(created_at) = ? LIMIT 1;";
    return executeQuery(queryText, [team_id, year]);
}
