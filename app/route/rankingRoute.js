import { addRankingController, getAllRankingsController } from "../controller/rankingController.js";

export default function (app) {
    app.get('/api/rankings', (req, res) => {
        getAllRankingsController(req,res);
    });
    app.post('/api/rankings', (req, res) => {
        addRankingController(req,res);
    });
}