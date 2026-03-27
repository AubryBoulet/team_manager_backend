import { countTeamMediasController, createFirstAdminController, createLocationController, createRankingController, createTeamController, createUserController, deleteLocationController, deleteRankingController, deleteTeamController, deleteUserController, extractTeamMedias, fetchTeamsController, fetchUsersController, getAllLocationsController, getLogisticDataController, getTeamsNameAndIdController, setSubscriptionPayedController, updateLocationController, updateLogisticDataController, updatePasswordByAdminController, updateRankingController, validTeamSubscriptionController } from "../controller/administrationConstroller.js";
import { getAllTeamsController } from "../controller/teamController.js";

export default function(app) {   
    app.get('/api/admin/teams', (req, res) => { // Get all teams
        getAllTeamsController(req, res);
    });
    app.get('/api/admin/logistic',(req, res) => {
        getLogisticDataController(req,res);
    })
    app.put('/api/admin/logistic',(req,res) => {
        updateLogisticDataController(req,res);
    })
    app.get('/api/admin/teams-name',(req,res) => {
        getTeamsNameAndIdController(req,res);
    })
    app.get('/api/admin/count-team-media/:team_id',(req,res) => {
        countTeamMediasController(req,res);
    })
    app.get('/api/admin/extract-team-media/:team_id', (req,res) => {
        extractTeamMedias(req,res);
    })
    app.post('/api/admin/location', (req,res) => {
        createLocationController(req,res);
    })
    app.post('/api/admin/ranking',(req,res) => {
        createRankingController(req,res);
    })
    app.delete('/api/admin/location/:id',(req,res) => {
        deleteLocationController(req,res);
    })
    app.delete('/api/admin/ranking/:id',(req,res) => {
        deleteRankingController(req,res);
    })
    app.put('/api/admin/location/:id',(req,res) => {
        updateLocationController(req,res);
    })
    app.put('/api/admin/ranking/:id',(req,res) => {
        updateRankingController(req,res);
    })
    app.post('/api/admin/user',(req,res) => {
        createUserController(req,res);
    })
    app.post('/api/admin/team',(req,res) => {
        createTeamController(req,res);
    })
    app.get('/api/admin/teams-name', (req,res) => {
        fetchTeamsController(req,res);
    })
    app.get('/api/admin/users', (req,res) => {
        fetchUsersController(req,res);
    })
    app.delete(`/api/admin/user/:id`,(req,res) => {
        deleteUserController(req,res);
    })
    app.delete(`/api/admin/team/:id`,(req,res) => {
        deleteTeamController(req,res);
    })
    app.get('/api/admin/locations', (req,res) => {
        getAllLocationsController(req,res);
    })
    app.put('/api/admin/user/:id/password',(req,res) => {
        updatePasswordByAdminController(req,res);
    })
    app.post('/api/first-admin',(req,res) => {
        createFirstAdminController(req,res);
    })
    app.post('api/admin/subscription-payed',(req,res) => {
        setSubscriptionPayedController(req,res);
    })
    app.post('api/admin/subscription-valid',(req,res) => {
        validTeamSubscriptionController(req,res);
    })
};