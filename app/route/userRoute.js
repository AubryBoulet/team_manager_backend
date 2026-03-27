import { createUserController, firstPasswordController, getUserByIdController, getUserDataController, resetPasswordController, setResetCodeController, userLoginController, verifyResetCodeController } from "../controller/userController.js";

export default function (app) {
    app.post('/api/users/login', (req, res) => {
        userLoginController(req,res);
    });
    app.post('/api/users', (req, res) => {
        createUserController(req,res);
    });
    app.post('/api/users/reset-password/:id', (req, res) => {
        resetPasswordController(req,res);
    });
    app.post('/api/users/first-password/:id', (req, res) => {
        firstPasswordController(req,res);
    });
    app.get('/api/users/:id', (req, res) => {
        getUserByIdController(req,res);
    });
    app.get('/api/users/get/data', (req, res) => {
        getUserDataController(req,res);
    });
    app.post('/api/users/request-reset-password', (req, res) => {
        setResetCodeController(req,res);
    });
    app.post('/api/users/verify-reset-code', (req, res) => {
        verifyResetCodeController(req,res);
    });
}