import { error } from "console";
import { executeQuery } from "../sql.js";

export function createTeam(name) {
    if (!name || typeof name !== 'string') {
        throw new Error('Invalid team name');
    }
    const queryText = "INSERT INTO team (name) VALUES (?) RETURNING *"
    return executeQuery(queryText,[name]);
}

export function deleteTeam(id) {
    if (!id || isNaN(id)) throw new Error('invalide id');
    const queryText = "Delete FROM team WHERE id = ?;";
    return executeQuery(queryText,[id]);
}

export function getTeamByName(name) {
    if (!name || typeof name !== 'string') {
        throw new Error('Invalid team name');
    }
    const queryText = "SELECT * FROM team WHERE name = ?"
    return executeQuery(queryText,[name]);
}

export function getTeamNameById(id) {
    if (!id || typeof id !== 'number') {
        throw new Error('invalid team id');
    }
    const queryText = "SELECT name FROM team WHERE id = ?";
    return executeQuery(queryText,[id]);
}

export function getTeamById(id) {
    if (!id || typeof id !== 'number') {
        throw new Error('Invalid team id');
    }
    const queryText = "SELECT * FROM team WHERE id = ?"
    return executeQuery(queryText,[id]);
}

export function getTeamCompositionByTeamId(team_id) {
    if (!team_id || typeof team_id !== 'number') {
        throw new Error('Invalid team id');
    }
    const queryText = "SELECT * FROM team_composition WHERE team_id = ?"
    return executeQuery(queryText,[team_id]);
}

export function createHolder(teamData,team_id,user_id) { 
    let request = "INSERT INTO team_composition (team_id, user_id, name, first_name, license_number, category, rank, function) VALUES ";
    const values = [];
    teamData.forEach(element => {
        request += "(?, ?, ?, ?, ?, ?, ?,1),";
        values.push(team_id, user_id, element.name, element.firstName, element.licenseNumber, element.category, element.rank);
    });
    request = request.slice(0, -1) + " RETURNING *"; // Remove last comma and add RETURNING
    return executeQuery(request, values);
}

export function createSubstitute(teamData,team_id,user_id) {
    let request = "INSERT INTO team_composition (team_id, user_id, name, first_name, license_number, category, rank, function) VALUES ";
    const values = [];
    teamData.forEach(element => {
        request += "(?, ?, ?, ?, ?, ?, ?, 2),";
        values.push(team_id, user_id, element.name, element.firstName, element.licenseNumber, element.category, element.rank);
    });
    request = request.slice(0, -1) + " RETURNING *"; // Remove last comma and add RETURNING
    return executeQuery(request, values);
}

export function createStaff(teamData,team_id,user_id) {
    let request = "INSERT INTO team_composition (team_id, user_id, name, first_name, license_number, job, rank, function) VALUES ";
    const values = [];
    console.log('insert staff with data :',teamData)
    teamData.forEach(element => {
        request += "(?, ?, ?, ?, ?, ?, ?, 3),";
        values.push(team_id, user_id, element.name, element.firstName, element.licenseNumber, element.job, element.rank);
    });
    request = request.slice(0, -1) + " RETURNING *"; // Remove last comma and add RETURNING
    return executeQuery(request, values);
}

export function createManager(teamData,team_id,user_id) {
    const queryText = "INSERT INTO team_composition (team_id, user_id, name, first_name, mail, phone, function) VALUES (?, ?, ?, ?, ?, ?, 4) RETURNING *"
    return executeQuery(queryText, [team_id, user_id, teamData.name, teamData.firstName, teamData.mail, teamData.phone]);
}

// export function updateHolders(teamData,user_id) {
//     let request = "UPDATE team_composition SET  name = ?, first_name = ?, license_number = ?, category = ?, rank = ? WHERE id = ? AND user_id = ?;";
//     let values = [];
//     let result;
//     teamData.forEach(element => {
//         values = [ element.name, element.firstName, element.licenseNumber, element.category, element.rank, element.id, user_id];
//         try {
//             result = executeQuery(request, values);
//         }
//         catch (error) {
//             console.error('Error updating holder:', error);
//             return error
//         }
//     });
//     return true;
// }
export function updateHolders(teamData, user_id) {
    const queryText = "UPDATE team_composition SET  name = ?, first_name = ?, license_number = ?, category = ?, rank = ? WHERE id = ? AND user_id = ?;";
    const values = [ teamData.name, teamData.firstName, teamData.licenseNumber, teamData.category, teamData.rank, teamData.id, user_id];
    return executeQuery(queryText, values);
}

export function updateSubstitutes(teamData,user_id) {
    let request = "UPDATE team_composition SET  name = ?, first_name = ?, license_number = ?, category = ?, rank = ? WHERE id = ? AND user_id = ?;";
    let values = [];
    let result;
    teamData.forEach(element => {
        values = [ element.name, element.firstName, element.licenseNumber, element.category, element.rank, element.id, user_id];
        try {
            result = executeQuery(request, values);
        }
        catch (error) {
            console.error('Error updating substitute:', error);
            return error;
        }
    });
    return true;
}

export function updateStaff(teamData,user_id) {
    let request = "UPDATE team_composition SET  name = ?, first_name = ?, license_number = ?, job = ? WHERE id = ? AND user_id = ?;";
    let values = [];
    let result;
    teamData.forEach(element => {
        values = [ element.name, element.firstName, element.licenseNumber, element.job, element.id, user_id];
        try {
            result = executeQuery(request, values);
        }
        catch (error) {
            console.error('Error updating staff:', error);
            return error;
        }
    });
    return true;
}

export function updateManager(teamData,user_id) {
    const queryText = "UPDATE team_composition SET  name = ?, first_name = ?, mail = ?, phone = ? WHERE id = ? AND user_id = ?;"
    return executeQuery(queryText, [teamData.name, teamData.firstName, teamData.mail, teamData.phone, teamData.id, user_id]);
}

export function createTeamMedia(files,team_id,team_composition_id = null) {
    let queryText = "INSERT INTO team_medias (team_id, team_composition_id, name, url) VALUES (?, ?, ?, ?)";
    const values = [team_id, team_composition_id, files.filename, files.url];
    return executeQuery(queryText,values)
}

export function getTeamMediasByTeamId(team_id) {
    const queryText = "SELECT * FROM team_medias WHERE team_id = ?"
    return executeQuery(queryText,[team_id]);
}

export function getTeammatesByTeamId(team_id) { 
    const queryText = `SELECT id, name, first_name FROM team_composition
    WHERE team_id = ? AND function IN (1,2)`;
    return executeQuery(queryText,[team_id]);
}

export function getTeamMediaUrlById(media_id) {
    const queryText = "SELECT url FROM team_medias WHERE id = ?"
    return executeQuery(queryText,[media_id]);
}

export function editTeamMediasById(media_id, name, team_composition_id) {
    const queryText = "UPDATE team_medias SET name = ?, team_composition_id = ? WHERE id = ?"
    return executeQuery(queryText,[name, team_composition_id, media_id]);
}

export function verifyTeamMediaOwnership(media_id, team_id) {
    const queryText = "SELECT id FROM team_medias WHERE id = ? AND team_id = ?"
    return executeQuery(queryText,[media_id, team_id]);
}

export function deleteTeamMediaById(media_id) {
    const queryText = "DELETE FROM team_medias WHERE id = ?"
    return executeQuery(queryText,[media_id]);
}

export function FFCValidation(user_id) {
    console.log('Validating FFC for user id :',user_id)
    const queryText = "UPDATE users SET official_registration = true WHERE id = ?"
    return executeQuery(queryText,[user_id]);
}

export function getAllTeams() {
    const queryText = `SELECT tc.name, tc.first_name, tc.license_number, tc.category, tc.job, tc.mail, tc.function, tc.user_id, tc.rank, tc.phone, t.name as team_name FROM team_composition tc
    JOIN team t ON tc.team_id = t.id ORDER BY tc.team_id;`;
    return executeQuery(queryText,[]);
}