const express = require("express");
const cors = require("cors");
const session = require("express-session");
const { RedisStore } = require("connect-redis");
const redisClient = require("../config/redis");
const app = express();
const pool = require("./db");


/////////////////////////////////////////////////////////////////////
//this assume your react frontend runs at the given localhost:5173
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);

app.use(express.json());

app.use(     // app.use() registers session middleware in express   
  session({   // app.use(session({...})) creates session middleware
    store: new RedisStore({ // this tells session middleware:
      client: redisClient,             // use redis to store sessions
      prefix: "memora:sess:",          // give their redis keys the prefix memora:sess
    }),
    secret: process.env.SESSION_SECRET,  // helps sign the session cookie, it does not encrypt session data in redis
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
    position : {
      lat: city.latitude,
      lng: city.longitude
    }
  };
}

// get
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
    const deleting = await pool.query(
      "delete from cities where id = $1",
      [id],
    );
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


app.get('/api/session-test',(req, res) =>{
  req.session.testValue = "Changed Value!"

  res.status(200).json({
    message: "Session saved!",
    sessionID: req.sessionID,
    session: req.session,
  });
});


module.exports = app;
