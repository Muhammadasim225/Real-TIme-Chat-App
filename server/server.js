const express = require('express');
const dotenv = require('dotenv').config();
const authRouter = require("./routers/authRouter");
const { app, server } = require('./Socket/socket');
const { userModal } = require('./config/db');
const cors = require('cors');
const jwt = require("jsonwebtoken");
const session = require('express-session');
const axios = require('axios');
const bcrypt = require('bcrypt');
const bodyParser = require('body-parser');
const http = require('http');
const authenticatedUser = require('./middlewares/protectedroute');
const router = require('./routers/allRouters');
const cookieParser = require('cookie-parser');
const FacebookStrategy = require('passport-facebook').Strategy;
const passport = require('passport');
const GitHubStrategy = require('passport-github2').Strategy;
const querystring = require('querystring');
const path = require("path");

// Serve static files from the 'uploads' directory
app.use("/uploads", express.static(path.join(__dirname, "uploads")));


const corsOptions = {
    origin: 'http://localhost:5173', // Allow only this origin
    credentials: true, // Allow credentials (cookies, authorization headers, etc.)
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions)); // Enable preflight request for all routes

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.set('view engine', 'ejs');

app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());
app.use(cookieParser());

app.use(session({
    secret: process.env.secretKey,
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false } // Set to true if using HTTPS
}));

app.use(passport.initialize());
app.use(passport.session());


app.use('/users', router);

app.use('/auth', authRouter);

passport.use(new GitHubStrategy({
    clientID: process.env.GITHUB_CLIENT_ID,
    clientSecret: process.env.GITHUB_CLIENT_SECRET,
    callbackURL: "http://localhost:5000/auth/github/callback",
    scope: ['user:email']
}, async (accessToken, refreshToken, profile, done) => {
    try {
        const { id, displayName, emails, photos } = profile;
        const email = emails?.length ? emails[0].value : `${id}@github.com`;
        const picture = photos?.length ? photos[0].value : null;

        let user = await userModal.findOne({ email });

        if (!user) {
            user = new userModal({ name: displayName, email, pic: picture, isGithubUser: true });
            await user.save();
        }

        return done(null, user);
    } catch (error) {
        console.error("GitHub Authentication Error:", error);
        return done(error, null);
    }
}));

passport.serializeUser((user, done) => {
    done(null, user);
});

passport.deserializeUser((obj, done) => {
    done(null, obj);
});

app.use('/users', require('./routers/allRouters'));
app.use('/auth', authRouter);

app.get('/auth/github', passport.authenticate('github', { scope: ['user:email'] }));

app.get('/auth/github/callback', async (req, res) => {
    const { code } = req.query;

    if (!code) {
        return res.status(400).send('Authorization code is missing');
    }

    try {
        // Exchange the code for an access token
        const tokenResponse = await axios.post('https://github.com/login/oauth/access_token', {
            client_id: process.env.GITHUB_CLIENT_ID,
            client_secret: process.env.GITHUB_CLIENT_SECRET,
            code,
            redirect_uri: "http://localhost:5000/auth/github/callback"
        }, {
            headers: {
                Accept: 'application/json'
            }
        });

        const { access_token } = tokenResponse.data;

        if (!access_token) {
            return res.status(400).send('Failed to retrieve access token');
        }

        // Fetch the user's profile information
        const profileResponse = await axios.get('https://api.github.com/user', {
            headers: {
                Authorization: `token ${access_token}`
            }
        });

        const { id, name, email, avatar_url } = profileResponse.data;

        // Find or create the user in your database
        let user = await userModal.findOne({ email });

        if (!user) {
            user = new userModal({ name, email, pic: avatar_url, isGithubUser: true });
            await user.save();
        }

        // Generate JWT Token
        const token = jwt.sign({ userId: user._id, email: user.email }, process.env.secretKey, { expiresIn: "1h" });

        // Redirect to the frontend with the token
        res.redirect(`http://localhost:5173/?token=${token}`);
    } catch (error) {
        console.error("GitHub Authentication Error:", error);
        res.status(500).send('Internal Server Error');
    }
});
// Facebook OAuth Routes
app.get('/auth/facebook', passport.authenticate('facebook', { scope: ['email'] }));
app.use('/auth', authRouter);



app.get('/auth/facebook/callback',
    passport.authenticate('facebook', { failureRedirect: '/login' }),
    (req, res) => {
        // Redirect or send user data after login
        res.redirect(`http://localhost:5000?token=${req.user.id}`);
    });

    app.post('/auth/facebook', async (req, res) => {
        try {
            // Set headers to allow CORS with credentials
            res.header("Access-Control-Allow-Origin", "http://localhost:5173");
            res.header("Access-Control-Allow-Credentials", "true");
    
            const { accessToken } = req.body;
            if (!accessToken) {
                return res.status(400).json({ error: "Access token is missing" });
            }
    
            const fbResponse = await axios.get(`https://graph.facebook.com/me?fields=id,name,email,picture&access_token=${accessToken}`);
            const { id, name, email, picture } = fbResponse.data;
    
            // Extract the profile picture URL from the picture object
            const profilePic = picture.data.url;
    
            let user = await userModal.findOne({ email });
            if (!user) {
                // Create a new user with the extracted profile picture URL
                user = new userModal({ 
                    name, 
                    email, 
                    pic: profilePic, 
                    isFacebookUser: true // Set the isFacebookUser flag to true
                });
                await user.save();
            }
    
            // Generate JWT Token
            const token = jwt.sign({ userId: user._id, email: user.email }, process.env.secretKey, { expiresIn: "1h" });
    
            res.json({
                message: "Facebook login successful!",
                token,
                user
            });
    
        } catch (error) {
            console.error("Facebook authentication error:", error.message);
            res.status(500).json({ error: "Failed to authenticate with Facebook" });
        }
    });

const port = process.env.PORT || 3000;
server.listen(port, () => {
    console.log(`Server is running on ${port} http://localhost:${port}`);
});