import { executeQuery } from "../sql.js"

export function getUserById(id) { // Get user information by ID
    if (!id || typeof id !== 'number') {
        throw new Error('Invalid user id');
    }
    const queryText = "SELECT * FROM users WHERE id = ?"
    return executeQuery(queryText,[id]);
}

export function getUserPasswordById(id) { // Get user password by ID
    if (!id || typeof id !== 'number') {
        throw new Error('Invalid user id');
    }
    const queryText = "SELECT password, first_login FROM users WHERE id = ?"
    return executeQuery(queryText,[id]);
}

export function getUserByMail(mail) { // Get user information by mail
    if (!mail || typeof mail !== 'string') {
        throw new Error('Invalid mail');
    }
    const queryText = "SELECT * FROM users WHERE mail = ?"
    return executeQuery(queryText,[mail]);
}

export function getUserData(id) // Get user datas (admin, team_id) after token verification
{
    if (!id || typeof id !== 'number') {
        throw new Error('Invalid user id');
    }
    const queryText = "SELECT * FROM users WHERE id = ?"
    return executeQuery(queryText,[id]);
}

export function createUser(mail, name, firstName, password, phone, teamId) { // Create a new user
    if (!mail || typeof mail !== 'string') {
        throw new Error('Invalid mail');
    }
    if (!password || typeof password !== 'string') {
        throw new Error('Invalid password');
    }
    if (!name || typeof name !== 'string') {
        throw new Error('Invalid name');
    }
    if (!firstName || typeof firstName !== 'string') {
        throw new Error('Invalid first name');
    }
    if (!phone || typeof phone !== 'string') {
        throw new Error('Invalid phone');
    }
    if (!teamId || typeof teamId !== 'number') {
        throw new Error('Invalid team id');
    }
    const queryText = "INSERT INTO users (mail, name, firstName, password, phone, team_id) VALUES (?, ?, ?, ?, ?, ?) RETURNING *"
    return executeQuery(queryText, [mail, name, firstName, password, phone, teamId]);
}

export function updateUserPassword(id, newPassword) { // Update user password
    if (!id || typeof id !== 'number') {
        throw new Error('Invalid user id');
    }
    if (!newPassword || typeof newPassword !== 'string') {
        throw new Error('Invalid new password');
    }
    const queryText = "UPDATE users SET password = ? WHERE id = ?"
    return executeQuery(queryText, [newPassword, id]);
}

export function updateUserFirstLogin(id, password) { // Update user password and first_login flag
    if (!id || typeof id !== 'number') {
        throw new Error('Invalid user id');
    }
    if (!password || typeof password !== 'string') {
        throw new Error('Invalid password');
    }
    const queryText = "UPDATE users SET password = ?, first_login = false WHERE id = ? AND first_login = 1"
    return executeQuery(queryText, [password, id]);
}

export function setResetCode(code, mail) { // Set reset code for password reset
    if (!code || typeof code !== 'string') {
        throw new Error('Invalid reset code');
    }
    const queryText = "UPDATE users SET reset_code = ? WHERE mail = ?"
    return executeQuery(queryText, [code,mail]);
}

export function verifyResetCode(code, mail) { // Verify reset code for password reset
    if (!code || typeof code !== 'string') {
        throw new Error('Invalid reset code');
    }
    const queryText = "SELECT id FROM users WHERE reset_code = ? AND mail = ?"
    return executeQuery(queryText, [code, mail]);
}

export function clearResetCode(id) { // Clear reset code after password reset
    const queryText = "UPDATE users SET reset_code = NULL, first_login = true WHERE id = ?"
    try {
        executeQuery(queryText,[id]);
        return executeQuery("SELECT * FROM users WHERE id = ?", [id]);
    } catch (error) {
        throw new Error('Error clearing reset code');
    }
}