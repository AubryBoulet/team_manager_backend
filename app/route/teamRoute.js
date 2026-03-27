import { createTeamCompositionController, deleteTeamMediaController, editTeamMediaController, FFCValidationController, getAllTeamsController, getTeamCompositionController, getTeammatesController, getTeamMediaController, uploadMediaController } from "../controller/teamController.js";

export default function (app) {
    app.post('/api/teams', (req, res) => { // Create a new team
        createTeamController(req, res);
    });
    app.post('/api/team/team-composition', (req, res) => { // Create team composition
        createTeamCompositionController(req, res);
    });
    app.get('/api/teams/:id', (req, res) => { // Get team by ID
        getTeamByIdController(req, res);
    });
    app.get('/api/teams/name/:name', (req, res) => { // Get team by name
        getTeamByNameController(req, res);
    });
    app.get('/api/team-composition/:team_id', (req, res) => { // Get team composition by team ID 
        getTeamCompositionController(req, res);
    });
    app.post('/api/media',(req, res) => { // Upload media files
        uploadMediaController(req, res);
    });
    app.get('/api/team-medias/',(req, res) => { // Get team medias by team ID
        getTeamMediaController(req, res);
    });
    app.get('/api/team-teammates/',(req, res) => { // Get team teammates by team ID
        getTeammatesController(req, res);
    });
    app.put('/api/team-medias/:media_id',(req, res) => { // Edit team media by media ID
        editTeamMediaController(req, res);
    });
    app.delete('/api/team-medias/:media_id',(req, res) => { // Delete team media by media ID
        deleteTeamMediaController(req, res);
    });
    app.post('/api/team/ffc-validation', (req,res) => { // Validate official submissions
        FFCValidationController(req,res);
    });

}