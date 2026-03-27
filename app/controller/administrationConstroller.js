import { countTeamMedias, createFirstAdmin, createLocation, createRanking, createUser, deleteLocation, deleteRanking, deleteUser, getAllLocations, getAllTeams, getAllTeamsWithReservations, getAllusers, getMediaExtractDatas, getRankingNameById, getTeamNamesAndId, setTeamSubscriptionPayed, updateAccommodationAdministration, updateLocation, updatePasswordByAdmin, updateRanking, updateRestorationAdministration, validTeamSubscriptionStatus, verifyFirstAdminExists } from "../model/AdministrationModel.js";
import { createTeam, deleteTeam, getTeamNameById } from "../model/teamModel.js";
import fs from 'fs';
import path from 'path';
import archiver from 'archiver';
import { hashPassword } from "./userController.js";
import { accountCreationMail, sendEmail } from "../mailer.js";

export async function getLogisticDataController(_,res) {
    try{
        const result = await getAllTeamsWithReservations();
        return res.status(200).json(result);
    } catch(error) {
        console.log("Error in getLogisticDataController :", error);
        res.status(500).json({error: "Internal server error"})
    }
};

export async function updateLogisticDataController(req,res) {
    try{
        const {id,restorationPayed,restorationStatus,accommodationPayed,accommodationStatus} = req.body;
        const restoration = await updateRestorationAdministration(id,restorationStatus,restorationPayed);
        const accommodation = await updateAccommodationAdministration(id,accommodationStatus,accommodationPayed);
        return res.status(202).json({message:"Data updated with success !"});
    } catch (error) {
        console.log(error);
        res.status(500).json({error: "Internal server error"});
    }
};

export async function getTeamsNameAndIdController(req,res) { // List and send the available teams
    try {
        const result = await getTeamNamesAndId()
        return res.status(200).json(result)
    } catch (error) {
        return res.status(500).json({error: "Internal server error"});
    }
}

export async function countTeamMediasController(req,res) { // Count then send the number of available file by team_id
    const {team_id} = req.params
    try {
        const result = await countTeamMedias(team_id)
        return res.status(200).json(result)
    } catch (error) {
        console.error("Error in countTeamMediasController :", error)
        return res.status(500).json({error: 'Internal server error'});
    }
}

export async function extractTeamMedias(req,res) { // Function to handle the methode of sending team media
    const {team_id} = req.params
    try {
        const medias = await getMediaExtractDatas(team_id);
        const name = await getTeamNameById(parseInt(team_id));
        const archivePath = await makeTempDirectory(medias,name[0].name);
        const archiveName = path.basename(archivePath)
        const archiveUrl = `${process.env.FILE_URL_PREFIX}${archiveName}`
        return res.status(200).json({ archiveUrl })
    } catch (error ) {
        console.error("Error in extractTeamMedias :", error);
        return res.status(500).json({ error: 'Internal server error' })
    }
}

async function makeTempDirectory(medias, name) { // Create a temp directory and copy all media before compression process
    const safeName = name.trim().replace(/\s+/g, '_')
    const dirPath = path.resolve(process.cwd(), 'uploads', safeName)
    try {
        await fs.promises.mkdir(dirPath, { recursive: true })
    } catch (err) {
        console.error('Error creating directory:', err)
        throw err
    }

    // Copy files (use Promise.all to wait for all copies)
    const copyPromises = medias.map((media, index) => {
        const origin = path.basename(media.url);
        const extension = origin.slice(origin.lastIndexOf('.'));
        const filenamePart = media.name || media.first_name ? `${media.name || ''}_${media.first_name || ''}`.replace(/__+/g, '_').replace(/^_|_$/g,'') : `unnamed${index}`
        const destination = path.join(dirPath, `${filenamePart}${extension}`)
        const source = path.resolve(process.cwd(), 'uploads', origin)
        return fs.promises.copyFile(source, destination)
            .then(() => true)
            .catch(err => console.log('Error copying file:', err, source, destination))
    })

    await Promise.all(copyPromises)
    const archivePath = await generateArchiveFile(dirPath)

    // Remove the temporary directory after archiving
    try {
        await fs.promises.rm(dirPath, { recursive: true, force: true })
    } catch (err) {
        console.error('Error removing temp directory:', err)
    }

    return archivePath
}

async function generateArchiveFile(dir) { // Create a zip archive of the directory
    const outputPath = `${dir}.zip`
    const output = fs.createWriteStream(outputPath)
    const archive = archiver('zip', { zlib: { level: 9 } })

    return new Promise((resolve, reject) => {
        output.on('close', () => {
            resolve(outputPath)
        })
        archive.on('error', err => {
            console.error('Archive error:', err)
            reject(err)
        })

        archive.pipe(output)
        archive.directory(dir, false)
        archive.finalize()
    })
}

export async function getAllLocationsController(req,res) {
    try {
        const result = await getAllLocations();
        return res.status(200).json(result);
    } catch (error) {
        console.log("Error in getAllLocationsController :", error);
        return res.status(500).json({error: "Internal server error"});
    }
};

export async function createLocationController(req,res) {
    const {name, url, type, stage} = req.body;
    if (stage === undefined || isNaN(stage) || stage <= 0) {
        console.log("Invalid stage value:", stage);
        return res.status(400).json({error:"Valeur d'étape invalide"})
    };
    try {
        const result = await createLocation(name,`https://maps.google.com/?q=${url}`,type, stage);
        res.status(200).json(result);
    } catch (error) {
        console.log("error in createLocation:", error)
        return res.status(500).json({error:"Internal server error"});
    }
}

export async function createRankingController(req,res) {

    if (!req.files) 
        return res.status(400).json({error:'No files were uploaded.'})
    const file = req.files.mediaFiles
    file.mv(`./uploads/${file.name}`, async err => {
        if (err) {
            console.log('Error saving file:',err)
            return res.status(500).json({error: "Internal server error"});
        }
        try {
            const url = `${process.env.FILE_URL_PREFIX}${file.name}`;
            const result = await createRanking(file.name,url);
            return res.status(200).json({name: file.name, url: url, id: result.insertId})
        } catch (error) {
            console.log("Error in createRanking:", error);
            return res.status(500).json({error:"Internal server error"});
        }
    });
}

export async function deleteLocationController(req,res) {
    const id = req.params.id;
    try {
        const result = await deleteLocation(id);
        return res.status(204).json({message:"ok"});
    } catch (error) {
        return res.status(500).json({error:"Internal server error"});
    };
};

export async function deleteRankingController(req,res) {
    const id = req.params.id;
    try {
        const fileName = await getRankingNameById(id)
        if (!fileName) return res.status(404).json({error:"Not found"})
        fs.unlink(`uploads/${fileName[0].name}`,(err) => {
         if (err) console.error(err)
        })
        const result = await deleteRanking(id);
        return res.status(204).json({message:"ok"});
    } catch (error) {
        return res.status(500).json({error:"Internal server error"});
    };
};

export async function updateLocationController(req,res) {
    const {name,url} = req.body;
    const id = req.params.id;
    try {
        result = await updateLocation(id,name,url);
        return res.status(200).json(result);
    } catch (error) {
        return res.status(500).json({error: "Internal server error"});
    };
};

export async function updateRankingController(req,res) {
    const {name, url} = req.body;
    const id = req.params.id;
    try {
        const result = await updateRanking(id, name, url);
        return res.status(200).json(result);
    } catch(error) {
        return res.status(500).json({error: "Internal server error"});
    };
};

export async function createUserController(req,res) {
    const datas = req.body;
    try {
        const hashedPassword = await hashPassword(datas.password);
        const unHashedPassword = datas.password;
        datas.password = hashedPassword;
        const result = await createUser(datas);
        // Send mail to the new user with his account information
        const subject = "Accès à l’espace équipes – Tour de l’Eure Juniors 2026"
//         const text = `Bonjour ${datas.firstName} ${datas.name},\n\nVotre compte a été créé avec succès.\n\n
// Voici vos informations de connexion :\nEmail : ${datas.mail}\nMot de passe : ${unHashedPassword}\n\n
// Un changement de mot de passe vous sera demandé à votre première connexion pour garantir la sécurité de votre compte.\n\n
// Cordialement,\nL'équipe Cyclisme assistance`;
        let text = accountCreationMail;
        text = text.replace("[IDENTIFIANT]", datas.mail);
        text = text.replace("[MOT_DE_PASSE]", unHashedPassword);
        await sendEmail(datas.mail, subject, text);
        // Return the created user data without the password
        delete result.password;
        return res.status(200).json(result);
    } catch (error) {
        console.log("error in createUserController :", error);
        return res.status(500).json({error:"Internal server error."});
    }    
}

export async function createTeamController(req,res) {
    const name = req.body.name;
    try{
        const result = await createTeam(name);
        return res.status(200).json(result);
    } catch(error) {
        return res.status(500).json({error:'Internal server error'});
    }
};

export async function fetchTeamsController(req,res) {
    try {
        const resutl = await getAllTeams();
        return res.status(200).json(resutl);
    } catch (error) {
        res.status(500).json({error:"Internal server error"});
    }
};

export async function fetchUsersController(req,res) {
    try {
        const result = await getAllusers();
        return res.status(200).json(result); 
    } catch (error) {
        return res.status(500).json({error: "Internal server error"});
    }
};

export async function deleteTeamController(req,res) {
    const id = req.params.id
    try {
        const result = await deleteTeam(id);
        return res.status(202).json(result);
    } catch(error) {
        return res.status(500).json({error: "Internal server error"});
    }
};

export async function deleteUserController(req,res)
 {
    const id = req.params.id
    try {
        const result = await deleteUser(id);
        return res.status(202).json(result);
    } catch (error) {
        return res.status(500).json({error:'Internal server error'});
    }
 };

 export async function updatePasswordByAdminController(req,res) {
    const id = req.params.id;
    const {password} = req.body;
    try {
        const hashedPassword = await hashPassword(password);
        const result = await updatePasswordByAdmin(id, hashedPassword);
        return res.status(200).json(result);
    } catch (error) {
        console.log("Error in updatePasswordController :", error);
        return res.status(500).json({error: "Internal server error"});
    }
};

export async function createFirstAdminController(req,res) {
    const {mail, password, name, firstName, phone} = req.body;
    try {
        const firstAdminExists = await verifyFirstAdminExists();
        if (firstAdminExists[0].count > 0) {
            return res.status(400).json({error: "A first admin already exists."});
        }
        const hashedPassword = await hashPassword(password);
        const result = await createFirstAdmin(mail, hashedPassword, name, firstName, phone);
        return res.status(200).json(result);
    } catch (error) {
        console.log("Error in createFirstAdminController :", error);
        return res.status(500).json({error: "Internal server error"});
    }
};

export async function setSubscriptionPayedController(req,res) {
    const {payed, teamId} = req.body;
    if (!payed) return res.status(400).json({error: "Valeur de paiement null."})
    if (!teamId) return res.status(400).json({error: "Valeur d'équipe null."})
    try {
        const result = await setTeamSubscriptionPayed(payed,teamId);
        return res.status(200).json(result);
    } catch (error) {
        console.error("Error in setSubscriptionPayedController :", error);
        return res.status(500).json({error: "Internal server error"});
    }
};

export async function validTeamSubscriptionController(req,res) {
    const {payed, teamId} = req.body;
    if (!payed) return res.status(400).json({error: "Valeur de paiement null."})
    if (!teamId) return res.status(400).json({error: "Valeur d'équipe null."})
    try {
        const result = await validTeamSubscriptionStatus(payed,teamId);
        return res.status(200).json(result);
    } catch (error) {
        console.error("Error in validTeamSubscriptionController :", error);
    }
};