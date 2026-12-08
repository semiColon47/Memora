const express = require("express");
const cors = require("cors");
const session = require("express-session");
const { RedisStore } = require("connect-redis");
const redisClient = require("../config/redis");
const app = express();
const pool = require("./db");
const argon2 = require("argon2");

/////////////////////////////////////////////////////////////////////
//this assume your react frontend runs at the given localhost:5173
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);

app.use(express.json());

app.use(
  // app.use() registers session middleware in express
  session({
    // app.use(session({...})) creates session middleware
    store: new RedisStore({
      // this tells session middleware:
      client: redisClient, // use redis to store sessions
      prefix: "memora:sess:", // give their redis keys the prefix memora:sess
    }),
    secret: process.env.SESSION_SECRET, // helps sign the session cookie, it does not encrypt session data in redis
    resave: false, // Don't save a session again if it hasn't changed.
    saveUninitialized: false, // Don't store sessions that haven't been modified.
    cookie: {
      httpOnly: true, // JavaScript running in the browser cannot directly read the session cookie.
      secure: false, // for local HTTP development
      sameSite: "lax",
      maxAge: 1000 * 60 * 60 * 24 * 7,
    },
  }),
);
/////////////////////////////////////////////////////////////////

//mapper
function formatCity(city) {
  return {
    id: city.id,
    cityName: city.city_name,
    country: city.country,
    emoji: city.emoji,
    date: city.date,
    notes: city.notes,
    position: {
      lat: city.latitude,
      lng: city.longitude,
    },
  };
}

// get

app.get("/api/auth/me", async (req, res) => {
  try {
    if (!req.session.userId) {
      return res.status(401).json({
        message: "Not authenticated",
      });
    }
    const checkUser = await pool.query(
      "select id,name,email from users where users.id = $1",
      [req.session.userId],
    );
    if (checkUser.rows.length === 0) {
      return res.status(401).json({
        message: "User not exist.",
      });
    }
    return res.status(200).json({
      user: checkUser.rows[0],
    });
  } catch (error) {
    console.error("Auth me error:", error);

    return res.status(500).json({
      message: "Internal server error.",
    });
  }
});

app.get("/api/cities", async (req, res) => {
  try {
    const result = await pool.query("SELECT * from cities;");
    const mapedResult = result.rows.map(formatCity);
    res.status(200).json({
      message: "Cities fetched successfully!",
      cities: mapedResult,
    });
  } catch (error) {
    console.error("Database connection error:", error.message);

    res.status(500).json({
      message: "Failed to fetch cities",
    });
  }
});

app.get("/api/cities/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "invalid city id.",
      });
    }
    const getOneCity = await pool.query(`select * from cities where id = $1`, [
      id,
    ]);
    if (getOneCity.rowCount === 0) {
      return res.status(404).json({
        message: "No such city found!",
      });
    }
    const city = getOneCity.rows[0];
    res.status(200).json({
      message: "Selected city found!",
      city: formatCity(city),
    });
  } catch (error) {
    console.error("failed to fetch city", error.message);
    res.status(500).json({
      message: "Internal server error.",
    });
  }
});

//post
app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    //validate the input request from req.body
    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !name.trim() ||
      !email.trim()
    ) {
      return res.status(400).json({
        message: "Name, email and password are required.",
      });
    }

    if (password.trim().length === 0) {
      return res.status(400).json({
        message: "Password cannot contain only whitespace.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must be at least 8 characters long.",
      });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      return res.status(400).json({
        message: "Please provide a valid email address.",
      });
    }
    //check if email already in database
    const existingUser = await pool.query(
      "select email from users where users.email = $1",
      [cleanEmail],
    );
    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        message: "Email already registered.",
      });
    }

    //hashing password from req.body.password
    const hashedPassword = await argon2.hash(password, {
      type: argon2.argon2id,
    });
    const result = await pool.query(
      "insert into users (name, email, password_hash) values($1, $2, $3) returning id, name, email, created_at",
      [cleanName, cleanEmail, hashedPassword],
    );
    return res.status(201).json({
      message: "user registered successfully.",
      registeredUser: result.rows[0],
    });
  } catch (error) {
    console.error("Registration error:", error);
    if (error.code === "23505") {
      return res.status(409).json({
        message: "Email already registered.",
      });
    }
    return res.status(500).json({
      message: "Internal server Error!",
    });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    //validate input email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: "invalid email or password",
      });
    }
    const cleanEmail = email.trim().toLowerCase();
    if (!emailRegex.test(cleanEmail)) {
      return res.status(400).json({
        message: "Please provide a valid email address.",
      });
    }

    const fetchEmail = await pool.query(
      "select id, name, email, password_hash from users where users.email = $1",
      [cleanEmail],
    );

    if (fetchEmail.rows.length === 0) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }
    const existingUser = fetchEmail.rows[0];
    const passwordVerification = await argon2.verify(
      existingUser.password_hash,
      password,
    );
    if (!passwordVerification) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    req.session.regenerate((err) => {
      if (err) {
        return res.status(500).json({
          message: "Could not create session.",
        });
      }

      req.session.userId = existingUser.id;

      req.session.save((err) => {
        if (err) {
          return res.status(500).json({
            message: "Could not save session.",
          });
        }

        return res.status(200).json({
          message: "Login successful.",
          user: {
            // data minimization: only send the data client needs
            id: existingUser.id,
            name: existingUser.name,
            email: existingUser.email,
          },
        });
      });
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({
      message: "Internal server error.",
    });
  }
});

app.post("/api/auth/logout", (req, res) => {
  req.session.destroy((err) => {    // HANDLES REDIS
  
    if (err) {
      return res.status(500).json({
        message: "Could not log out.",
      });
    }
    res.clearCookie("connect.sid",{
      path: "/",
    });   // TELLS THE BROWSER TO REMOVE ITS COOKIE.
    return res.status(200).json({
      message: "Logout successful!",
    });

  });
});

app.post("/api/cities", async (req, res) => {
  try {
    const body = req.body;
    if (
      !body ||
      typeof body !== "object" ||
      Object.keys(body).length === 0 ||
      Array.isArray(body)
    ) {
      return res.status(400).json({
        message: "please provide city details.",
      });
    }

    const { cityName, country, emoji, date, notes, position } = body;

    if (
      typeof cityName !== "string" ||
      !cityName.trim() ||
      typeof country !== "string" ||
      !country.trim()
    ) {
      return res.status(400).json({
        message: "Please provide valid city name and country name.",
      });
    }
    if (emoji !== null && emoji !== undefined && typeof emoji !== "string") {
      return res.status(400).json({
        message: "Not valid!",
      });
    }
    if (notes !== null && notes !== undefined && typeof notes !== "string") {
      return res.status(400).json({
        message: "Not valid!",
      });
    }
    if (!position || typeof position !== "object" || Array.isArray(position)) {
      return res.status(400).json({
        message: "Invalid position.",
      });
    }

    const latitude = position.lat;
    const longitude = position.lng;

    if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
      return res.status(400).json({
        message: "Invalid latitude.",
      });
    }

    if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
      return res.status(400).json({
        message: "Invalid longitude.",
      });
    }

    if (date !== null && date !== undefined) {
      if (!date || typeof date !== "string") {
        return res.status(400).json({
          message: "invalid date",
        });
      }

      // using regex
      const datePattern = /^\d{4}-\d{2}-\d{2}$/;
      if (!datePattern.test(date)) {
        return res.status(400).json({
          message: "Invalid date format.",
        });
      }
      const checkDate = new Date(`${date}T00:00:00.000Z`);
      if (
        Number.isNaN(checkDate.getTime()) ||
        checkDate.toISOString().slice(0, 10) !== date
      ) {
        return res.status(400).json({
          message: "Invalid calendar date.",
        });
      }
    }

    const posting = await pool.query(
      `insert into cities (city_name, country, emoji, date, notes, latitude, longitude) values($1, $2, $3, $4, $5, $6, $7) returning *`,
      [cityName, country, emoji, date, notes, latitude, longitude],
    );
    const city = posting.rows[0];
    res.status(201).json({
      message: "city created successfully!",
      city: formatCity(city),
    });
  } catch (error) {
    console.error(`city item creation failed: ${error.message}`);
    res.status(500).json({
      message: "failed to create city",
    });
  }
});

// update
app.patch("/api/cities/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "invalid city id.",
      });
    }
    const body = req.body || {};
    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body) ||
      Object.keys(body).length === 0
    ) {
      return res.status(400).json({
        message: "invalid post",
      });
    }
    const hasDate = Object.hasOwn(body, "date");
    const hasNotes = Object.hasOwn(body, "notes");
    if (!hasDate && !hasNotes) {
      return res.status(400).json({
        message: "Nothing to update.",
      });
    }
    if (hasNotes && typeof body.notes !== "string" && body.notes !== null) {
      return res.status(400).json({
        message: "invalid notes",
      });
    }
    if (hasDate && body.date !== null) {
      const datePattern = /^\d{4}-\d{2}-\d{2}$/;
      if (!datePattern.test(body.date)) {
        return res.status(400).json({
          message: "invalid date",
        });
      }
      const datePatternCheck = new Date(`${body.date}T00:00:00.000Z`);
      if (
        Number.isNaN(datePatternCheck.getTime()) ||
        datePatternCheck.toISOString().slice(0, 10) !== body.date
      ) {
        return res.status(400).json({
          message: "Invalid calendar date.",
        });
      }
    }

    const updating = await pool.query(
      "update cities set date = case when $1 then $2 else date end, notes = case when $3 then $4 else notes end where id = $5 returning*;",
      [hasDate, body.date, hasNotes, body.notes, id],
    );

    if (updating.rows.length === 0) {
      return res.status(404).json({
        message: "City not found!",
      });
    }

    res.status(200).json({
      message: "Value update successfully!",
      city: formatCity(updating.rows[0]),
    });
  } catch (error) {
    console.error("city update failed!", error.message);
    res.status(500).json({
      message: "Internal server error",
    });
  }
});

//delete
app.delete("/api/cities/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "invalid city id.",
      });
    }
    const deleting = await pool.query("delete from cities where id = $1", [id]);
    if (deleting.rowCount === 0) {
      return res.status(404).json({
        message: "No such city is in the list",
      });
    }
    return res.status(200).json({
      message: "city deleted successfully.",
    });
  } catch (error) {
    console.error("failed to delete city!", error.message);
    res.status(500).json({
      message: "failed to delete, Internal server Error.",
    });
  }
});

// app.get('/api/session-test',(req, res) =>{
//   req.session.testValue = "Changed Value!"

//   res.status(200).json({
//     message: "Session saved!",
//     sessionID: req.sessionID,
//     session: req.session,
//   });
// });

module.exports = app;
