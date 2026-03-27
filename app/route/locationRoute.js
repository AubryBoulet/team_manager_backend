import { getLocationController } from "../controller/locationController.js";

export default function(app) {
    app.get('/api/locations', (req,res) => {
        getLocationController(req,res);
    })
}