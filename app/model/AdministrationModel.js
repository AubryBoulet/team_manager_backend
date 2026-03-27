import { error } from "console"
import { executeQuery } from "../sql.js"

export async function getAllTeamsWithReservations() {
    const year = new Date().getFullYear()
    
    // Get all teams
    const teams = await executeQuery("SELECT id, name FROM team ORDER BY id")
    
    // Get all meal reservations
    const mealReservations = await executeQuery(
        "SELECT team_id, day, quantity, status, payed FROM meal_reservation WHERE YEAR(created_at) = ? ORDER BY team_id, day",
        [year]
    )
    
    // Get all accommodation reservations
    const accommodationReservations = await executeQuery(
        "SELECT team_id, night, quantity, status, payed FROM accommodation_reservation WHERE YEAR(created_at) = ? ORDER BY team_id, night",
        [year]
    )
    
    // Structure the data
    const result = teams.map(team => {
        // Filter reservations for this team
        const teamMeals = mealReservations.filter(meal => meal.team_id === team.id)
        const teamAccommodations = accommodationReservations.filter(acc => acc.team_id === team.id)
        
        return {
            team: {
                id: team.id,
                name: team.name,
                restoration: teamMeals.map(meal => ({
                    day: meal.day,
                    quantity: meal.quantity,
                    status: meal.status,
                    payed: meal.payed,
                })),
                accommodation: teamAccommodations.map(acc => ({
                    night: acc.night,
                    quantity: acc.quantity,
                    status: acc.status,
                    payed: acc.payed,
                }))
            }
        }
    })
    
    return result
}

export function updateRestorationAdministration(id, status, payed){
    const year = new Date().getFullYear();
    const queryText = "UPDATE meal_reservation SET status = ?, payed = ? WHERE team_id = ? AND YEAR(created_at) = ?;";
    const values = [status,payed,id,year];
    return executeQuery(queryText,values);
};

export function updateAccommodationAdministration(id,status,payed){
    const year = new Date().getFullYear();
    const queryText = "UPDATE accommodation_reservation SET status = ?, payed = ? WHERE team_id = ? AND YEAR(created_at) = ?;";
    const values = [status,payed,id,year];
    return executeQuery(queryText,values);
};

export function getTeamNamesAndId() {
    const queryText = "SELECT id, name FROM team";
    return executeQuery(queryText,[]);
};

export function countTeamMedias(team_id) {
    const queryText = "SELECT COUNT (id) as medias FROM team_medias WHERE team_id = ?";
    return executeQuery(queryText,[team_id]);
};

export function getMediaExtractDatas(team_id) {
    const queryText = "SELECT tm.url, tc.name, tc.first_name FROM team_medias tm LEFT JOIN team_composition tc ON tm.team_composition_id = tc.id WHERE tm.team_id = ?;";
    return executeQuery(queryText,[team_id]);
};

export function getAllLocations() {
    const year = new Date().getFullYear()
    const queryText = "SELECT * FROM locations WHERE YEAR(created_at) = ?";
    return executeQuery(queryText,[year]);
}

export function createLocation(name,url,type,stage) {
    const queryText = "INSERT INTO locations (name,url,type,stage) VALUES (?,?,?,?);";
    return executeQuery(queryText,[name,url,type,stage]);
};

export function createRanking(name, url) {
    const queryText = "INSERT INTO rankings (name,url) VALUES (?,?);";
    return executeQuery(queryText,[name,url]);
};

export function deleteLocation(id) {
    if (!id || isNaN(id)) throw new error({error:"Invalide id"});
    const queryText = "DELETE FROM locations WHERE id = ?";
    return executeQuery(queryText,[id]);
};

export function deleteRanking(id) {
    if (!id || isNaN(id)) throw new error({error:"Invalid id"});
    const queryText = "DELETE FROM rankings WHERE id = ?";
    return executeQuery(queryText,[id]);
};

export function updateLocation(id,name,url) {
    if (!id || isNaN(id)) throw new error({error: "Invalid id"});
    const queryText = "UPDATE locations SET name = ?, url = ? WHERE id = ?";
    const values = [name,url,id];
    return executeQuery(queryText,values);
};

export function updateRanking(id,name,url) {
    if (!id || isNaN(id)) throw new error({error: "Invalid id"});
    const queryText = "UPDATE rankings SET name = ?, url = ? WHERE id = ?";
    const values = [name,url,id];
    return executeQuery(queryText,values);
};

export function getRankingNameById(id) {
    const queryText = "SELECT name FROM rankings WHERE id = ?";
    return executeQuery(queryText,[id]);
};

export function createUser(datas) {
    const queryText = "INSERT INTO users (mail, password, name, first_name, phone,admin,team_id) VALUES (?,?,?,?,?,?,?);"
    const values = [datas.mail, datas.password, datas.name, datas.firstName, datas.phone, datas.admin, datas.teamId];
    return executeQuery(queryText,values);
};

export function deleteUser(id) {
    const queryText = "DELETE FROM users WHERE id = ?"
    return executeQuery(queryText,[id]);
};

export function getAllTeams() {
    const queryText = "SELECT * FROM team;";
    return executeQuery(queryText,[]);
}

export function getAllusers() {
    const queryText = "SELECT id, mail, name, first_name, phone, admin, team_id, first_login FROM users;";
    return executeQuery(queryText,[]);
}

export function updatePasswordByAdmin(id, password) {
    const queryText = "UPDATE users SET password = ?, first_login = 1 WHERE id = ?;";
    const values = [password, id];
    return executeQuery(queryText,values);
}

export function createFirstAdmin(mail, password, name, firstName,phone) {
    const queryText = "INSERT INTO users (mail, password, name, first_name, phone, admin, first_login) VALUES (?,?,?,?,?,?,0);";
    const values = [mail, password, name, firstName,phone,1];
    return executeQuery(queryText,values);
}

export function verifyFirstAdminExists() {
    const queryText = "SELECT COUNT(id) as count FROM users WHERE admin = 1;";
    return executeQuery(queryText,[]);
};

export function setTeamSubscriptionPayed(payed, id){
    const queryText = "UPDATE team SET subscription_payed = ? WHERE id = ?;";
    return executeQuery(queryText,[payed,id]);
};

export function validTeamSubscriptionStatus(payed,id){
    const queryText = "UPDATE team SET subscripion_payed = ?, subscription_status = 1 WHERE id = ?;";
    return executeQuery(queryText,[payed,id]);
};