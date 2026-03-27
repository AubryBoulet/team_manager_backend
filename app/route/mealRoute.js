import { addMealReservationController, confirmMealReservationController, getMealReservationController, updateMealReservationStatusController } from "../controller/mealController.js";

export default function (app) {
    app.get('/api/restoration', (req, res) => {
        getMealReservationController(req,res);
    });
    app.post('/api/restoration', (req, res) => {
        addMealReservationController(req,res);
    });
    app.put('/api/restoration', (req, res) => {
        updateMealReservationStatusController(req,res);
    });
    app.post('/api/restoration/confirm', (req, res) => {
        confirmMealReservationController(req,res);
    });
}