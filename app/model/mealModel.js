import { executeQuery } from "../sql.js";

export function getMealReservationByTeamId(teamId) {
    const year = new Date().getFullYear()
    const queryText = "SELECT id, day, quantity, status, payed FROM meal_reservation WHERE team_id = ? AND YEAR(created_at) = ?;";
    return executeQuery(queryText,[teamId, year]);
}

export function addMealReservation(team_id, datas) {
    const values = [];
    for (const day in datas) {
        values.push([team_id, day, datas[day].quantity]);
    };

    // Build dynamic VALUES clause for multiple rows
    const placeholders = values.map(() => '(?, ?, ?)').join(',');
    const queryText = `INSERT INTO meal_reservation (team_id, day, quantity) VALUES ${placeholders}`;
    const flatValues = values.flat();
    return executeQuery(queryText, flatValues);
}

export function updateMealReservation(id, quantity) {
    const year = new Date().getFullYear()
    const queryText = "UPDATE meal_reservation SET quantity = ? WHERE id = ?";
    const values = [quantity, id];
    return executeQuery(queryText, values);
}

export function confirmMealReservation(team_id) {
    const year = new Date().getFullYear()
    const queryText = "UPDATE meal_reservation SET status = 1 WHERE team_id = ? AND YEAR(created_at) = ?";
    return executeQuery(queryText, [team_id, year]);
}

export function freeMealReservation(team_id) {
    const year = new Date().getFullYear()
    const queryText = "DELETE FROM meal_reservation WHERE team_id = ? AND YEAR(created_at) = ?";
    return executeQuery(queryText, [team_id, year]);
}

export function checkMealStatus(team_id) {
    const year = new Date().getFullYear()
    const queryText = "SELECT status FROM meal_reservation WHERE team_id = ? AND YEAR(created_at) = ? LIMIT 1;";
    return executeQuery(queryText, [team_id, year]);
}