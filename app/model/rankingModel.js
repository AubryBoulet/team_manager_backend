import { executeQuery } from "../sql.js";

export function getAllRankings() {
    const year = new Date().getFullYear()
    const queryText = "SELECT id, name, url FROM rankings WHERE YEAR(created_at) = ?;";
    return executeQuery(queryText, [year]);
}

export function addRanking(name, url) {
    if (!name || typeof name !== 'string') {
        throw new Error('Invalid ranking name');
    }
    if (!url || typeof url !== 'string') {
        throw new Error('Invalid ranking url');
    }
    const queryText = "INSERT INTO rankings (name, url) VALUES (?, ?)";
    return executeQuery(queryText, [name, url]);
}