import { executeQuery } from "../sql.js";

export async function getLocation(team_id) {
    const year = new Date().getFullYear()
    try {
    // Check if team has restoration reservation
    const restoration = await executeQuery("SELECT * FROM meal_reservation WHERE team_id = ? AND YEAR(created_at) = ?", [team_id,year]);
    // Check if team has accommodation reservation
    const accommodation = await executeQuery("SELECT * FROM accommodation_reservation WHERE team_id = ? AND YEAR(created_at) = ?", [team_id,year]);
    // Type for location values : 0 = restoration, 1 = accomodation, 2 = start, 3 = end
    let queryText = "SELECT * FROM locations WHERE YEAR(created_at) = ? AND type = 2 OR type = 3";
    if (restoration.length) {
        queryText += " OR type = 0";
    } else { queryText += " AND type != 0"}
    if (accommodation.length){
        queryText += " OR type = 1";
    } else {queryText += " AND type != 1"}
    queryText += " ORDER BY stage";
    const result = await executeQuery(queryText,[year]);
    // Organize locations
    let lastStage = 0;
    result.forEach(location => {
        if(lastStage < location.stage) lastStage = location.stage;
    })
    const organizedLocations = [];
    for (let stage = 1; stage <= lastStage; stage++) {
        organizedLocations.push(result.filter(location => location.stage === stage));
    }
    return organizedLocations;
    } catch (error) {
        console.error('Error fetching location:', error);
        throw error;
    }
}