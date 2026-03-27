// import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import userRoute from './route/userRoute.js';
import verifyToken from './verify_token.js';
import teamRoute from './route/teamRoute.js';
import fileupload from 'express-fileupload';
import path from "path";
import fs from "fs";
import rankingRoute from './route/rankingRoute.js';
import mealRoute from './route/mealRoute.js';
import accommodationRoute from './route/accommodationRoute.js';
import AdministrationRoute from './route/AdministrationRoute.js';
import locationRoute from './route/locationRoute.js';

export default function () {
    const app = express();
    const port = process.env.PORT || 3000;
    const corsOptions = {
        origin: '*', // Allow all origins
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization'],
    };

    app.use(cors(corsOptions));
    app.use(express.json());
    app.use(fileupload());

    // Prototype for bigInt support
    BigInt.prototype.toJSON = function() { return parseInt(this.toString(),10); };

    // Helper function to extract token from cookie
    const getTokenFromCookie = (cookieHeader) => {
        if (!cookieHeader) return null;
        
        const cookies = cookieHeader.split(';').map(cookie => cookie.trim());
        const bearerCookie = cookies.find(cookie => cookie.startsWith('Bearer='));
        
        if (bearerCookie) {
            return bearerCookie.split('=')[1];
        }
        
        return null;
    };

    // Middleware to main route
    app.get('/', (req, res) => {
        res.send('Welcome to the API');
    });

    // Middleware to verivy token and routes securisation
    // Routes with no token verification
    const authorizedRoutes = [
        '/api/users/login',
        '/api/first-admin',
        '/api/users/verify-reset-code',
        '/api/users/request-reset-password',
    ]
    app.use(async (req,res,next) => {
        // Add ' || req.path.startsWith('/uploads')' if you want to render the pictures publicly
        if(authorizedRoutes.find((route) => route === req.path)) { // Skip token verification for this routes
            next()
        }else{ // Verify token for other routes
            
            // Extract token from Authorization header or cookie
            // Comment '|| getTokenFromCookie(req.headers.cookie)' if pictures are public
            const token = req.headers.authorization || getTokenFromCookie(req.headers.cookie);
            if(token) {
                req.headers.authorization = token; // Normalize for verifyToken
                const verify = await verifyToken(req,res)
                    if(verify) {
                        // Check if route is admin-only
                        if(req.path.startsWith('/api/admin/')) {
                            if(!req.userData.is_admin) {
                                return res.status(403).json({ error: 'Forbidden: Admin access required' });
                            }
                        }
                        // Secure routes with data check
                        const datas = req.body;
                        if (datas) {
                            if (datas.user_id && datas.user_id != req.userData.user_id) {
                                console.error(`Error in route ${req.path}, received user_id : ${datas.user_id} with token for user_id : ${req.userData.user_id}`);
                                return res.status(403).json({error: 'Forbidden wrong user id'});
                            };
                            if (datas.team_id && datas.team_id != req.userData.team_id) {
                                console.error(`Error in route ${req.path}, receuved team_id : ${datas.team_id} with token for team_id : ${req.userData.team_id}`);
                                return res.status(403).json({error: 'Forbidden wrong team_id'});
                            };
                        }
                        next();
                    }
            } else {
                return res.status(403).json({ error: 'Forbidden: Admin access required' });
            }
        }
    });

    // Use the imported routes
    userRoute(app);
    teamRoute(app);
    rankingRoute(app);
    mealRoute(app);
    accommodationRoute(app);
    AdministrationRoute(app);
    locationRoute(app);

    // File serving route
    app.get('/uploads/:filename', (req, res) => {
        const {filename} = req.params
        res.sendFile(path.resolve(`uploads/${filename}`),null,(err) => {
            if (err) {
                console.error("Error sending file :", err)
            } else {
                if (filename.slice(filename.lastIndexOf('.')) === ".zip") { // if served file is an archive, delete after served
                    fs.unlink(`uploads/${filename}`,(err) => {
                        if (err) console.error(err)
                    })
                }
            }
        });
    });

    // Middleware to handle 404 errors
    app.use((_, res) => {
        res.status(404).send('Sorry, that route does not exist.')
    })

    // Start the server
    app.listen(port, () => {
        console.log(`Server is running on port ${port}`);
    });

}