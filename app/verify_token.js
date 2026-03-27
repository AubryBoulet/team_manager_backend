import jwt from "jsonwebtoken";
import { getUserData } from "./model/userModel.js";
const jwtSecretkey = process.env.JWT_SECRET_KEY;
export default async function verifyToken(req,res) {
    try { 
        const result = jwt.verify(req.headers.authorization,jwtSecretkey);
        req.userData = result;
        const userData = await getUserData(result.userID);
        req.userData.user_id = Number(userData[0].id);
        req.userData.team_id = Number(userData[0].team_id);
        req.userData.is_admin = userData[0].admin;
        return true;
    }
    catch(error) {
        console.log('error in token verification : ',error)
        res.status(498).json({error:'Invalid bearer'});
    }
}