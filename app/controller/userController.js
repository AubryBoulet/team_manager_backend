import { clearResetCode, createUser, getUserById, getUserByMail, getUserData, getUserPasswordById, setResetCode, updateUserFirstLogin, verifyResetCode } from "../model/userModel.js";
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { sendEmail } from "../mailer.js";

const jwtSecretkey = process.env.JWT_SECRET_KEY || 'default_secret_key';
const saltRounds = 10;

export async function userLoginController(req, res) { // Verify connection informations
    try {
        const { mail, password } = req.body;
        const result = await getUserByMail(mail);
        if (result.length === 0) {
            const language = {'french':'identifiant ou mot de passe incorrect','english':'incorrect id or password'};
            return res.status(404).json({ error: language }); // User not found
        }
        const match = await comparePassword(password, result[0].password);
        if (!match) {
            const language = {'french':'identifiant ou mot de passe incorrect','english':'incorrect id or password'};
            return res.status(404).json({ error: language }); // Password does not match
        }
        delete result[0].password; // Remove password before sending response
        const token = signNewJWT(Number(result[0].id));
        result[0].bearer = token
        res.status(202).json(result);
    } catch (error) {
        res.status(500).json({ error: {'french':'Erreur interne du serveur','english':'Internal Server Error'} });
    }
}

export async function createUserController(req,res) { // Create a new user
    try {
        const { mail, name, firstName, password, phone, teamId } = req.body;
        const hashedPassword = await hashPassword(password);
        const result = await createUser(mail, name, firstName, hashedPassword, phone, teamId);
        res.status(201).json(result);
    } catch (error) {
        console.log("Error in createUserController:", error);
        res.status(500).json({ error: {'french':'Erreur interne du serveur','english':'Internal Server Error'} });
    }
}

export async function getUserByIdController(req,res) { // Get user information by ID
    try {
        const result = await getUserById(parseInt(req.params.id));
        if (result.length === 0) {
            return res.status(404).json({ error: {'french':'Utilisateur non trouvé','english':'User not found'} });
        }
        res.status(200).json(result);
    } catch (error) {
        res.status(500).json({ error: {'french':'Erreur interne du serveur','english':'Internal Server Error'} });
    }
}

export async function resetPasswordController(req,res) { // Set new password for user
    const userId = parseInt(req.params.id);
    const { newPassword, currentPassword } = req.body;
    try {
        const oldPasswordData = await getUserPasswordById(userId); // Function to get current hashed password from DB
        if (oldPasswordData.length === 0) {
            return res.status(404).json({ error: {'french':'Utilisateur non trouvé','english':'User not found'} });
        }
        if(oldPasswordData[0].first_login){
            return res.status(403).json({ error: {'french':'Non autorisé','english':'Forbidden'} });
        }
        if (!await comparePassword(currentPassword, oldPasswordData[0].password)) { // incorect old password
            return res.status(403).json({ error: {'french':'Mot de passe actuel incorrect','english':'Current password is incorrect'} });
        }
        if (await comparePassword(newPassword, oldPasswordData[0].password)) { // new password same as old password
            return res.status(403).json({ error: {'french':'Le nouveau mot de passe ne peut pas être le même que l\'ancien','english':'The new password cannot be the same as the old one'} });
        }
        const hashedPassword = await hashPassword(newPassword);
        const result = await updateUserPassword(userId, hashedPassword);
        if (result.length === 0) {
            return res.status(404).json({ error: {'french':'Utilisateur non trouvé','english':'User not found'} });
        }
        res.status(200).end();
    } catch (error) {
        console.log("Error in resetPasswordController:", error);
        res.status(500).json({ error: {'french':'Erreur interne du serveur','english':'Internal Server Error'} });
    }
}

export async function firstPasswordController(req,res) { // reset password after first login
    const userId = parseInt(req.params.id);
    const { newPassword } = req.body;
    try {
        const oldPasswordData = await getUserPasswordById(userId); // Function to get current hashed password from DB
        if(oldPasswordData.length === 0){
            return res.status(404).json({ error: {'french':'Utilisateur non trouvé','english':'User not found'} });
        }
        if(!oldPasswordData[0].first_login){
            return res.status(403).json({ error: {'french':'Non autorisé','english':'Forbidden'} });
        }
        if(await comparePassword(newPassword, oldPasswordData[0].password)) { // new password same as old password
            return res.status(403).json({ error: {'french':'Le nouveau mot de passe ne peut pas être le même que l\'ancien','english':'The new password cannot be the same as the old one'} });
        }
        const hashedPassword = await hashPassword(newPassword);
        const result = await updateUserFirstLogin(userId, hashedPassword);
        if (result.length === 0) {
            return res.status(404).json({ error: {'french':'Utilisateur non trouvé','english':'User not found'} });
        }
        res.status(200).end();
    } catch (error) {
        console.log("Error in firstPasswordController:", error);
        res.status(500).json({ error: {'french':'Erreur interne du serveur','english':'Internal Server Error'} });
    }
}

export async function getUserDataController(req,res) { // Get user data after token verification
    try {
        const userId = req.userData.userID;
        const result = await getUserData(userId);
        if (result.length === 0) {
            return res.status(404).json({ error: {'french':'Utilisateur non trouvé','english':'User not found'} });
        }
        res.status(200).json(result[0]);
    } catch (error) {
        console.log("Error in getUserDataController:", error);
        res.status(500).json({ error: {'french':'Erreur interne du serveur','english':'Internal Server Error'} });
    }
}

export async function hashPassword(password) { // Hash the password before storing
    try {
        const hashedPassword = await bcrypt.hash(password, saltRounds);
        return hashedPassword;
    } catch (error) {
        console.error("Error hashing password:", error);
        throw error;
    }
}

async function comparePassword(password, hashedPassword) { // Compare provided password with stored hashed password
    try {
        const match = await bcrypt.compare(password, hashedPassword);
        return match;
    } catch (error) {
        console.error("Error comparing password:", error);
        throw error;
    }
}

export function signNewJWT(id){ // Sign a new JWT for the user
    const jwtData = {
        time: Date(),
        userID: id,
    }
    const token = jwt.sign(jwtData,jwtSecretkey);
    return token
}

export async function setResetCodeController(req,res) { // Set reset code for password reset
    const { mail } = req.body;
    console.log("try to generate reset code")
    if (!mail || typeof mail !== 'string') {
        return res.status(400).json({ error: {'french':'Mail invalide','english':'Invalid mail'} });
    }
    try {
        const validUser = await getUserByMail(mail);
        const resetCode = generateResetCode();
        await setResetCode(resetCode, mail);
        if (validUser.length > 0) {
            // Send the code to the user's email address using an email service (not implemented here)
            sendEmail(mail, 'Code de réinitialisation', `Votre code de réinitialisation est : ${resetCode}`);
        }
        res.status(200).json({ message: {'french':'Si un compte associé à ce mail existe, un code de réinitialisation a été envoyé','english':'If an account associated with this email exists, a reset code has been sent'} });
    } catch (error) {
        console.error("Error in setResetCodeController:", error);
        res.status(500).json({ error: {'french':'Erreur interne du serveur','english':'Internal Server Error'} });

    }
}

function generateResetCode() { // Generate a random reset code
    let code = '';
    for(let i = 0; i < 8; i++){
        code += Math.floor(Math.random() * 10).toString();
    }
    return code;
}

export async function verifyResetCodeController(req,res) { // Verify reset code for password reset
    const { code, mail } = req.body;
    console.log("code:",code,"mil:",mail)
    try {
        const isCodeValid = await verifyResetCode(code, mail);
        if (isCodeValid.length === 0) {
            return res.status(404).json({ error: {'french':'Code de réinitialisation invalide','english':'Invalid reset code'} });
        }
        const result = await clearResetCode(isCodeValid[0].id);
        delete result[0].password; // Remove password before sending response
        const token = signNewJWT(Number(result[0].id));
        result[0].bearer = token
        res.status(202).json(result);
    } catch (error) {
        console.error("Error in verifyResetCodeController:", error);
        res.status(500).json({ error: {'french':'Erreur interne du serveur','english':'Internal Server Error'} });
    }
}