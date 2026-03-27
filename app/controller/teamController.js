import { createHolder, createManager, createStaff, createSubstitute, createTeam, createTeamMedia, deleteTeamMediaById, editTeamMediasById, FFCValidation, getAllTeams, getTeamById, getTeamByName, getTeamCompositionByTeamId, getTeammatesByTeamId, getTeamMediasByTeamId, getTeamMediaUrlById, updateHolders, updateManager, updateStaff, updateSubstitutes, verifyTeamMediaOwnership } from "../model/teamModel.js";

import fs from "fs";

export async function createTeamController(req,res) {
    try {
        const result = await createTeam(req.body.name);
        res.status(201).json(result);
    } catch (error) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
}

export async function getTeamByIdController(req,res) {
    try {
        const result = await getTeamById(parseInt(req.params.id));
        res.status(200).json(result);
    } catch (error) {
        res.status(404).json({ error: error.message });
    }
}

export async function getTeamByNameController(req,res) {
    try {
        const result = await getTeamByName(req.params.name);
        res.status(200).json(result);
    } catch (error) {
        res.status(404).json({ error: error.message });
    }
}

export async function createTeamCompositionController(req,res) { // Same route for creating and editing team composition
    let team_id, user_id;
    if (req.userData.is_admin) { // if admin, team_id and user_id are provided in the body
        team_id = req.body.team_id;
        user_id = req.body.user_id;
    } else { // if not admin, get team_id and user_id from the token
        team_id = req.userData.team_id;
        user_id = req.userData.user_id;
    }
    try {
        handleHolders(req.body.holders,team_id,user_id);
        handleSubstitutes(req.body.substitutes,team_id,user_id);
        handleStaff(req.body.staff,team_id,user_id);
        if (req.body.manager.id) {
            await updateManager(req.body.manager,team_id,user_id);
        } else {
            if (req.body.manager.name || req.body.manager.first_name || req.body.manager.mail || req.body.manager.phone)
                await createManager(req.body.manager,user_id);
        }
    } catch (error) {
        console.error('Error in createTeamCompositionController:', error);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
    res.status(201).json({ message: 'Team composition created' });
}

export async function getTeamCompositionController (req, res) { // Get team composition by team ID
    let teamId;
    if(req.userData.is_admin){ // if admin, team ID is provided in the params
        teamId = parseInt(req.params.team_id);
    }else{ // if not admin, get team ID from the token
        teamId = req.userData.team_id;
    }
    try {
        const result = await getTeamCompositionByTeamId(teamId);
        result.forEach(member => {
            if(member.category === null) member.category = ""; // convert null category to empty string for frontend
        });
        return res.status(200).json(result);
    } catch (error) {
        console.error('Error in getTeamCompositionController:', error);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
};

export async function uploadMediaController(req, res) { // Upload media files
    if (!req.files) {
        return res.status(400).json({ error: {french:'Aucun fichier n\'a été téléchargé.', english:'No files were uploaded.'} });
    }
    const files = Array.isArray(req.files.mediaFiles) ? req.files.mediaFiles : [req.files.mediaFiles];
    const uploadedFiles = [];
    try {
        await Promise.all(files.map((file, index) => {
            // Check if file receive is an image
            if (!file.mimetype.startsWith('image/')) {
                throw new Error('Invalid file type');
            }
            return new Promise((resolve, reject) => {
                const timestamp = Date.now();
                const getExtension = str => str.slice(str.lastIndexOf(".")); // function to get file extension
                file.filename = `${timestamp}${index}${getExtension(file.name)}`;
                file.name = file.name.replace(/\.[^/.]+$/, ""); // remove extension from original filename
                if (file.name.length > 50) file.name = file.name.substring(0, 50); // limit filename to 50 characters (for not oversize the database)
                if (file.size > 10485760) { // limit file size to 10MB
                    reject(new Error('File size exceeds limit'));
                    return;
                }
                // save the file to disk
                file.mv(`./uploads/${file.filename}`, async err => {
                    if (err) {
                        console.error('Error saving file:', err);
                        reject(err);
                        return;
                    }
                    try { // save file info to database
                        const url = `${process.env.FILE_URL_PREFIX}${file.filename}`;
                        const result = await createTeamMedia({filename: file.name, url: url}, req.userData.team_id)
                        uploadedFiles.push({
                            filename: file.filename,
                            url: url,
                            id: result.insertId // TODO check if this works
                        });
                        resolve();
                    } catch (error) {
                        console.error('Error saving file info to database:', error);
                        reject(error);
                    }
                });
            });
        }));
        res.status(200).json({ files: uploadedFiles });
    } catch (error) {
        if (error.message === 'File size exceeds limit') {
            res.status(400).json({ error: {french:'La taille du fichier dépasse la limite (10Mo)', english:'File size exceeds limit (10MB)' } });
            return
        }
        if (error.message === 'Invalid file type') {
            res.status(400).json({ error: {french:'Type de fichier invalide. Seules les images sont autorisées.', english:'Invalid file type. Only images are allowed.'} });
            return
        }
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

export async function getTeamMediaController(req, res) { // Get team media by team ID
    try {
        const team_id = req.userData.team_id;
        const result = await getTeamMediasByTeamId(team_id);
        res.status(200).json(result);
    } catch (error) {
        console.error('Error in getTeamMediaController:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
}

export async function getTeammatesController(req, res) { // Get team teammates by team ID
    try {
        const team_id = req.userData.team_id;
        const result = await getTeammatesByTeamId(team_id);
        res.status(200).json(result);
    } catch (error) {
        console.error('Error in getTeammatesController:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
}

export async function editTeamMediaController(req, res) { // Edit team media by media ID
    const media_id = parseInt(req.params.media_id);
    const { name, team_composition_id } = req.body;
    try {
        const result = await editTeamMediasById(media_id, name, team_composition_id);
        res.status(200).json(result);
    } catch (error) {
        console.error('Error in editTeamMediaController:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
}

export async function deleteTeamMediaController(req, res) { // Delete team media by media ID
    const media_id = parseInt(req.params.media_id);
    const team_id = req.userData.team_id;
    let mediaUrl;
    let error = false; 
    try {
        // Check if media belong to the user before deleting
        const ownershipResult = await verifyTeamMediaOwnership(media_id, team_id);
        if (ownershipResult.length === 0) {
            return res.status(403).json({ error: 'Forbidden: You do not have permission to delete this media.' });
        }
        // Get file URL for deletion from disk
        mediaUrl = await getTeamMediaUrlById(media_id);
        // Delete from database
        const result = await deleteTeamMediaById(media_id);
        res.status(200).json(result);
    } catch (error) {
        console.error('Error in deleteTeamMediaController:', error);
        error = true;
        return res.status(500).json({ error: 'Internal Server Error' });
    } finally {
        // Check if an error occured
        if (error) return;
        // Delete file from disk
        if (mediaUrl && mediaUrl.length > 0) {
            const filePath = `./uploads/${mediaUrl[0].url.split('/').pop()}`;
            fs.unlink(filePath, (err) => {
                if (err) {
                    console.error('Error deleting file from disk:', err);
                } else {
                    console.log(`File ${filePath} deleted successfully.`);
                }
            });
        };
    }
};

export async function FFCValidationController(req,res) {
    const {user_id} = req.userData
    try {
        const result = await FFCValidation(user_id);
        res.status(200).json(result);
    } catch (error) {
        console.error('Error in FFCValidationController:',error);
        res.status(500).json({error : "Internal Server Error"});
    }
}

async function handleHolders(teamData,team_id,user_id) { // function to handle both insertions and updates of holders
    const toInsert = [];
    const toUpdate = [];
    teamData.forEach((holder) => {
        if(holder.category === "") holder.category = null; // handle empty string for category
        if (holder.id) {
            toUpdate.push(holder);
        } else {
            if(holder.name || holder.firstName || holder.licenseNumber || holder.category || holder.rank)
                toInsert.push(holder);
        }
    });
    let result
    try {
        if (toInsert.length > 0) {
            result = await createHolder(toInsert, team_id, user_id);
        }
        if (toUpdate.length > 0) {
            // result += await updateHolders(toUpdate, user_id);
            await Promise.all(toUpdate.map((update) => {
                return new Promise(async (resolve, reject) => {
                    try {
                        const response = await updateHolders(update, user_id);
                        result += response;
                        resolve()
                    } catch (error) {
                        reject(error)
                    }
                })
            }))
        }
        return result;
    } catch (error) {
        console.error('Error handling holders:', error);
        throw error;
    }
}

async function handleSubstitutes(teamData,team_id,user_id) { // function to handle both insertions and updates of substitutes
    const toInsert = []; 
    const toUpdate = [];
    teamData.forEach((substitute) => {
        if(substitute.category === "") substitute.category = null; // handle empty string for category
        if (substitute.id) {
            toUpdate.push(substitute);
        } else {
            if(substitute.name || substitute.firstName || substitute.licenseNumber || substitute.category || substitute.rank)
                toInsert.push(substitute);
        }
    });
    let result;
    try {
        if (toInsert.length > 0) {
            result = await createSubstitute(toInsert, team_id, user_id);
        }
        if (toUpdate.length > 0) {
            result += await updateSubstitutes(toUpdate, user_id);
        }
        return result;
    } catch (error) {
        console.error('Error handling substitutes:', error);
        throw error;
    }
}
async function handleStaff(teamData,team_id,user_id) { // function to handle both insertions and updates of staff
    const toInsert = [];
    const toUpdate = [];
    teamData.forEach((staff) => {
        if (staff.id) {
            toUpdate.push(staff);
        } else {
            if(staff.name || staff.firstName || staff.licenseNumber || staff.job)
                toInsert.push(staff);
        }
    });
    let result;
    try {
        if (toInsert.length > 0) {
            result = await createStaff(toInsert, team_id, user_id);
        }
        if (toUpdate.length > 0) {
            result += await updateStaff(toUpdate, user_id);
        }
        return result;
    } catch (error) {
        console.error('Error handling staff:', error);
        throw error;
    }
}

// Administration functions

export async function getAllTeamsController(req,res) {
    try {
        const result = await getAllTeams();
        res.status(200).json(result);
    } catch (error) {
        console.error('Error in getAllTeamsController:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};