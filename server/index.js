require('dotenv').config()
const app = require("express")();
const bcrypt = require("bcrypt");
const { Pool } = require("pg");
const cors = require("cors");
const session = require("express-session");
const jwt = require("jsonwebtoken");
const port = 3000;
const cookieParser = require("cookie-parser");
const passport = require('passport');
const GitHubStrategy = require('passport-github2').Strategy
const GoogleStrategy = require('passport-google-oauth20').Strategy;


const SESSION_SECRET = 'some-safe-secret';
const JWT_BEARER_SECRET = "MY SECRET IS NAREN"

const ACCESS_TOKEN_SECRET = "MY SECRET IS NAREN Access";
const REFRESH_TOKEN_SECRET = "MY SECRET IS NAREN Refresh";


app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true // Allow cookies to be sent cross-origin
}));

app.use(cookieParser());

app.use(require("express").json());

app.use(session({
    secret: process.env.SESSION_SECRET || SESSION_SECRET,
    resave: false,             // Don't save session if unmodified
    saveUninitialized: false,  // Don't create session until something is stored
    cookie: { secure: false }  // Set to true if using HTTPS (leave false for localhost)
}));

app.use(passport.initialize());
app.use(passport.session());

passport.serializeUser((user, done) => {
    done(null, user);
});
passport.deserializeUser((obj, done) => {
    done(null, obj);
});

const pool = new Pool({
    connectionString: process.env.DATABASE_URL
})


passport.use(new GitHubStrategy({
    clientID: process.env.GITHUB_CLIENT_ID,
    clientSecret: process.env.GITHUB_CLIENT_SECRET,
    callbackURL: "http://localhost:3000/auth/github/callback",
}, async function (accessToken, refreshToken, profile, done) {
    try {
        const dbResult = await pool.query(`SELECT id, email FROM users WHERE email = ($1)`, [profile.username])
        if (dbResult.rows.length > 0) {
            return done(null, profile);
        } else {
            try {
                const dbResult = await pool.query(`INSERT INTO users (email) VALUES ($1) RETURNING *`, [profile.username])
                return done(null, profile);
            } catch (e) {
                return done(e);
            }
        }
    } catch (e) {
        return done(e);
    }
}));

passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: "http://localhost:3000/auth/google/callback"

}, async function (accessToken, refreshToken, profile, done) {
    try {
        const dbResult = await pool.query(`SELECT id, email FROM users WHERE email = ($1)`, [profile.emails[0].value])
        if (dbResult.rows.length > 0) {
            return done(null, profile);
        } else {
            try {
                await pool.query(`INSERT INTO users (email) VALUES ($1) RETURNING *`, [profile.emails[0].value])
                return done(null, profile);
            } catch (e) {
                return done(e);
            }
        }
    } catch (e) {
        return done(e);
    }
}))


const requireLogin = (req, res, next) => {
    if (req.session && req.session.userId) {
        next();
    } else {
        res.status(401).json({ code: 401, state: "unauthorized - please login" });
    }
};

const requireJWTLogin = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader?.split(' ')[1];
    try {
        const decoded = jwt.verify(token, JWT_BEARER_SECRET);
        req.userId = decoded.userId;
        next();
    } catch (error) {
        // If verification fails, return an error status
        return res.status(403).json({ code: 403, state: "forbidden - invalid token" });
    }
}

const requireCookieLogin = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader?.split(' ')[1];
    try {
        const decoded = jwt.verify(token, ACCESS_TOKEN_SECRET);
        req.userId = decoded.userId;
        next();
    } catch (error) {
        // If verification fails, return an error status
        return res.status(403).json({ code: 403, state: "forbidden - invalid token" });
    }
}

pool.query('SELECT NOW()', (err, res) => {
    if (err) {
        console.error('Error connecting to the database', err);
    } else {
        console.log('Database connected successfully at:', res.rows[0].now);
    }
});

app.get('/', (_req, res) => {

})

app.post('/signup', async (req, res) => {
    const { email, password } = req.body;
    const hashed = await bcrypt.hash(password, 10);
    try {
        const dbResult = await pool.query(`INSERT INTO users (email, password) VALUES ($1, $2)`, [email, hashed])
        res.json({
            state: "successfully user created",
            result: dbResult
        });
    } catch (e) {
        res.json({
            state: "internal server error",
            code: 500,
            error: e
        })
    }
})

app.post("/login", async (req, res) => {
    const { email, password } = req.body;
    try {
        const checkUser = await pool.query(`SELECT id, password FROM users WHERE email = ($1)`, [email]);
        if (!checkUser?.rows.length) {
            return res.json({ code: 404, state: "user not exists" });
        }
        var id = checkUser.rows[0].id;
        if (id) {
            var hashedPassword = checkUser.rows[0].password;
            const isValidPassword = await bcrypt.compare(password, hashedPassword);
            if (isValidPassword) {
                req.session.userId = id;
                return res.json({
                    code: 200,
                    state: "success"
                })
            } else {
                return res.json({
                    code: 200,
                    state: "invalid password"
                })
            }
        }
    } catch (e) {
        res.json({
            state: "internal server error",
            code: 500,
            error: e
        })
    }
})

app.post("/loginjwt", async (req, res) => {
    const { email, password } = req.body;
    try {
        const checkUser = await pool.query(`SELECT id, password FROM users WHERE email = ($1)`, [email]);
        if (!checkUser?.rows.length) {
            return res.json({ code: 404, state: "user not exists" });
        }
        var id = checkUser.rows[0].id;
        if (id) {
            var hashedPassword = checkUser.rows[0].password;
            const isValidPassword = await bcrypt.compare(password, hashedPassword);
            if (isValidPassword) {
                token = jwt.sign({ userId: id }, JWT_BEARER_SECRET, { expiresIn: '1h' })
                return res.json({
                    code: 200,
                    state: "success",
                    token
                })
            } else {
                return res.json({
                    code: 200,
                    state: "invalid password"
                })
            }
        }
    } catch (e) {
        res.json({
            state: "internal server error",
            code: 500,
            error: e
        })
    }
})

app.post("/loginCookieRefresh", async (req, res) => {
    const { email, password } = req.body;
    try {
        const checkUser = await pool.query(`SELECT id, password FROM users WHERE email = ($1)`, [email]);
        if (!checkUser?.rows.length) {
            return res.json({ code: 404, state: "user not exists" });
        }
        var id = checkUser.rows[0].id;
        if (id) {
            var hashedPassword = checkUser.rows[0].password;
            const isValidPassword = await bcrypt.compare(password, hashedPassword);
            if (isValidPassword) {
                const accessToken = jwt.sign({ userId: id }, ACCESS_TOKEN_SECRET, { expiresIn: '15m' });
                const refreshToken = jwt.sign({ userId: id }, REFRESH_TOKEN_SECRET, { expiresIn: '7d' });

                res.cookie('jwt_refresh', refreshToken, {
                    httpOnly: true, // Crucial: stops JavaScript from reading the cookie
                    secure: false,  // Set to true in production
                    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days in milliseconds
                });

                return res.json({
                    code: 200,
                    state: "success",
                    accessToken
                })

            } else {
                return res.json({
                    code: 200,
                    state: "invalid password"
                })
            }
        }
    } catch (e) {
        res.json({
            state: "internal server error",
            code: 500,
            error: e
        })
    }
})

app.get("/dashboard", requireLogin, (req, res) => {
    res.json({
        state: "success on getting dashboard"
    })
}, [])

app.get("/dashboardjwt", requireJWTLogin, (req, res) => {
    res.json({
        state: "success on getting dashboard jwt"
    })
}, [])

app.get("/dashboardRefreshAccess", requireCookieLogin, (req, res) => {
    res.json({
        state: "success on getting dashboard Refresh"
    })
}, [])

app.get("/refresh", (req, res) => {
    const refreshToken = req.cookies.jwt_refresh;
    if (!refreshToken) return res.status(401).json({ code: 401, state: "unauthorized - Pls login!" })
    const decoded = jwt.verify(refreshToken, REFRESH_TOKEN_SECRET);
    const accessToken = jwt.sign({ userId: decoded.userId }, ACCESS_TOKEN_SECRET, { expiresIn: "15m" })
    try {
        return res.json({
            state: "refresh token success",
            code: 200,
            accessToken
        })
    } catch {
        res.status(403).json({ code: 403, state: "Token Expired Login Again" });
    }
})

app.post("/logout", (req, res) => {
    req.session.destroy(err => {
        if (err) return res.status(500).json({ state: "error destroying session" });
        res.clearCookie('connect.sid');
        return res.json({ state: "success" });
    });
});

app.get('/auth/github',
    passport.authenticate('github', { scope: 'user:email' })
);

app.get('/auth/github/callback',
    passport.authenticate('github', { failureRedirect: 'http://localhost:5173/login' }),
    (req, res) => {
        res.redirect('http://localhost:5173/');
    }
);

app.get('/auth/google',
    passport.authenticate('google', { scope: ['profile', 'email'] })
);

app.get('/auth/google/callback',
    passport.authenticate('google', { failureRedirect: 'http://localhost:5173/login' }),
    function (req, res) {
        res.redirect('http://localhost:5173/');
    }
);

app.get('/auth/me', (req, res) => {
    res.json(req.user || null);
});

app.listen(port, () => {
    console.log("hello i am listening on ", port);
})


