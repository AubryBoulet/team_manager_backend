import { addAccommodationController, confirmAccommodationController, getAccommodationController, updateAccommodationController } from "../controller/accommodationController.js";


export default function (app) {
    app.get('/api/accommodation', (req, res) => {
        getAccommodationController(req,res);
    });
    app.post('/api/accommodation', (req, res) => {
        addAccommodationController(req,res);
    });
    app.put('/api/accommodation', (req, res) => {
        updateAccommodationController(req,res);
    });
    app.post('/api/accommodation/confirm', (req, res) => {
        confirmAccommodationController(req,res);
    });
}