import mariadb from 'mariadb';

// Create a connection pool to the MariaDB database
const dbPort = process.env.DB_PORT || 3307;
const dbHost = process.env.DB_HOST || 'localhost';
const dbUser = process.env.DB_USER || '';
const dbPassword = process.env.DB_PASSWORD || '';
const dbDatabase = process.env.DB_DATABASE || 'team_manager';
const pool = mariadb.createPool({
    host: dbHost,
    port: dbPort,
    password: dbPassword,
    user: dbUser,
    database: dbDatabase,
    connectionLimit: 5
});

export async function executeQuery(queryText, values) { // Generic function to execute a query
    const client = await pool.getConnection();
    try {
        const result = await client.query(queryText, values);
        return result;
    } catch (err) {
        console.error("Database query error:", err);
        throw err; // Rethrow the error to be handled by the caller
    } finally {
        client.release();
    }
}

export function checkDatabaseConnection() { // Simple query to check DB connection
    const queryText = "SELECT 1 as val"
    return executeQuery(queryText,[]);
}