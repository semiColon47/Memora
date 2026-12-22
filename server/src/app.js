const express = require("express");
const cors = require("cors");
const session = require("express-session");
const multer = require("multer");
const { uploadFile } = require("../services/storage.services");
const { RedisStore } = require("connect-redis");
const redisClient = require("../config/redis");
const app = express();
const pool = require("./db");
const cron = require("node-cron");
const argon2 = require("argon2");
const crypto = require("crypto");
const { sendVerificationEmail } = require("../services/email.services");

// Automatically delete unverified accounts older than 24 hours
cron.schedule("0 * * * *", async () => {
  try {
    const result = await pool.query(`
      DELETE FROM users
      WHERE email_verified = FALSE
        AND created_at < NOW() - INTERVAL '24 hours'
    `);

    console.log(
      `Unverified account cleanup: ${result.rowCount} account(s) deleted.`,
    );
  } catch (error) {
    console.error("Unverified account cleanup failed:", error);
  }
});

function hashVerificationCode(code) {
  return crypto
    .createHmac("sha256", process.env.EMAIL_CODE_SECRET)
    .update(code)
    .digest("hex");
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 2 * 1024 * 1024, // Maximum 2 MB
  },
});

/////////////////////////////////////////////////////////////////////
//this assume your react frontend runs at the given localhost:5173
app.use(
  cors({
    origin: ["http://localhost:5173", "https://memora-seven-beta.vercel.app"],
    credentials: true,
  }),
);

app.use(express.json());

app.set("trust proxy", 1);

const isProduction = process.env.NODE_ENV === "production";
const sessionCookieOptions = {
  path: "/",
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
};

app.use(
  session({
    store: new RedisStore({
      client: redisClient,
      prefix: "memora:sess:",
    }),
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      ...sessionCookieOptions,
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

app.get("/api/auth/me", requireAuth, async (req, res) => {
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

app.get("/api/profile", requireAuth, async (req, res) => {
  try {
    if (!req.session.userId) {
      return res.status(401).json({
        message: "Not authenticated.",
      });
    }

    // Fetch the logged-in user's profile information.
    const result = await pool.query(
      `SELECT
     id,
     name,
     bio,
     profile_photo_key,
     favourite_destination,
     created_at,

     (SELECT COUNT(*)
      FROM cities
      WHERE user_id = users.id) AS cities_visited,

     (SELECT COUNT(DISTINCT country)
      FROM cities
      WHERE user_id = users.id) AS countries_visited

   FROM users
   WHERE id = $1`,
      [req.session.userId],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    const user = result.rows[0];

    return res.status(200).json({
      message: "Profile fetched successfully.",
      profile: {
        id: user.id,
        name: user.name,
        bio: user.bio,
        profilePhoto: user.profile_photo_key,
        favouriteDestination: user.favourite_destination,
        memberSince: user.created_at,
        citiesVisited: user.cities_visited,
        countriesVisited: user.countries_visited,
      },
    });
  } catch (error) {
    console.error("Profile fetch error:", error);

    return res.status(500).json({
      message: "Failed to fetch profile.",
    });
  }
});

app.patch(
  "/api/profile/favourite-destination",
  requireAuth,
  async (req, res) => {
    try {
      if (!req.session.userId) {
        return res.status(401).json({
          message: "Not authenticated.",
        });
      }

      const { cityId } = req.body;

      if (!Number.isInteger(cityId) || cityId <= 0) {
        return res.status(400).json({
          message: "Invalid city ID.",
        });
      }

      // Verify that this city belongs to the logged-in user
      const cityResult = await pool.query(
        "SELECT city_name, country FROM cities WHERE id = $1 AND user_id = $2",
        [cityId, req.session.userId],
      );

      if (cityResult.rows.length === 0) {
        return res.status(404).json({
          message: "City not found in your saved destinations.",
        });
      }

      const city = cityResult.rows[0];
      const favouriteDestination = `${city.city_name}, ${city.country}`;

      const updatedProfile = await pool.query(
        `UPDATE users
   SET favourite_destination = CASE
     WHEN favourite_destination = $1 THEN NULL
     ELSE $1
   END
   WHERE id = $2
   RETURNING favourite_destination`,
        [favouriteDestination, req.session.userId],
      );

      return res.status(200).json({
        message: "Favourite destination updated successfully.",
        favouriteDestination: updatedProfile.rows[0].favourite_destination,
      });
    } catch (error) {
      console.error("Favourite destination update error:", error);

      return res.status(500).json({
        message: "Failed to update favourite destination.",
      });
    }
  },
);

app.get("/api/cities", requireAuth, async (req, res) => {
  try {
    if (!req.session.userId) {
      return res.status(401).json({
        message: "Not authenticated.",
      });
    }

    const result = await pool.query("SELECT * FROM cities WHERE user_id = $1", [
      req.session.userId,
    ]);

    const mappedResult = result.rows.map(formatCity);

    return res.status(200).json({
      message: "Cities fetched successfully!",
      cities: mappedResult,
    });
  } catch (error) {
    console.error("Database connection error:", error.message);

    return res.status(500).json({
      message: "Failed to fetch cities.",
    });
  }
});

app.get("/api/cities/:id", requireAuth, async (req, res) => {
  try {
    if (!req.session.userId) {
      return res.status(401).json({
        message: "Not authenticated.",
      });
    }
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "invalid city id.",
      });
    }
    const getOneCity = await pool.query(
      "SELECT * FROM cities WHERE id = $1 AND user_id = $2",
      [id, req.session.userId],
    );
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
////////////////////////////////////////////////////////// Genuine Email registration and Verification ///////////////////////////////////////////////////////////////////////////////////////////

app.post("/api/auth/register", async (req, res) => {
  let newUserId;
  let createdNewUser = false;

  try {
    const { name, email, password } = req.body;

    // 1. Validate all required fields
    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !name.trim() ||
      !email.trim() ||
      !password.trim()
    ) {
      return res.status(400).json({
        message: "Name, email and password are required.",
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

    // 2. Check whether this email already exists
    const existingUser = await pool.query(
      `SELECT id, email_verified
       FROM users
       WHERE email = $1`,
      [cleanEmail],
    );

    if (existingUser.rows.length > 0 && existingUser.rows[0].email_verified) {
      return res.status(409).json({
        message: "Email already registered. Please log in.",
      });
    }

    // Prevent repeated verification emails during registration.
    if (existingUser.rows.length > 0) {
      const verificationResult = await pool.query(
        `SELECT created_at
     FROM email_verification_codes
     WHERE user_id = $1`,
        [existingUser.rows[0].id],
      );

      if (verificationResult.rows.length > 0) {
        const lastCodeCreatedAt = new Date(
          verificationResult.rows[0].created_at,
        );

        const secondsSinceLastCode =
          (Date.now() - lastCodeCreatedAt.getTime()) / 1000;

        if (secondsSinceLastCode < 60) {
          const secondsRemaining = Math.ceil(60 - secondsSinceLastCode);

          return res.status(429).json({
            message: `Please wait ${secondsRemaining} seconds before requesting another code.`,
          });
        }
      }
    }

    // 3. Hash password
    const hashedPassword = await argon2.hash(password, {
      type: argon2.argon2id,
    });

    let userId;

    // 4. Continue an existing unverified registration
    if (existingUser.rows.length > 0) {
      userId = existingUser.rows[0].id;

      await pool.query(
        `UPDATE users
         SET name = $1, password_hash = $2
         WHERE id = $3 AND email_verified = FALSE`,
        [cleanName, hashedPassword, userId],
      );
    } else {
      // 5. Create a new account
      const result = await pool.query(
        `INSERT INTO users (name, email, password_hash)
         VALUES ($1, $2, $3)
         RETURNING id`,
        [cleanName, cleanEmail, hashedPassword],
      );

      userId = result.rows[0].id;
      createdNewUser = true;
    }

    newUserId = userId;

    // 6. Generate a six-digit verification code
    const code = crypto.randomInt(100000, 1000000).toString();

    const codeHash = hashVerificationCode(code);

    // 7. Save or replace the verification code
    await pool.query(
      `INSERT INTO email_verification_codes
       (user_id, code_hash, expires_at, attempts, created_at)
       VALUES ($1, $2, NOW() + INTERVAL '10 minutes', 0, NOW())
       ON CONFLICT (user_id)
       DO UPDATE SET
         code_hash = EXCLUDED.code_hash,
         expires_at = EXCLUDED.expires_at,
         attempts = 0,
         created_at = NOW()`,
      [userId, codeHash],
    );

    // 8. Send verification email
    await sendVerificationEmail(cleanEmail, code);

    return res.status(201).json({
      message: "Verification code sent to your email.",
      requiresVerification: true,
      email: cleanEmail,
    });
  } catch (error) {
    console.error("Registration error:", error);

    // Delete only a newly created account if email delivery fails.
    // Never delete an existing unverified account.
    if (createdNewUser && newUserId) {
      try {
        await pool.query(
          "DELETE FROM users WHERE id = $1 AND email_verified = FALSE",
          [newUserId],
        );
      } catch (deleteError) {
        console.error("Failed to clean up pending user:", deleteError);
      }
    }

    if (error.code === "23505") {
      return res.status(409).json({
        message: "Email already registered. Please try logging in.",
      });
    }

    return res.status(500).json({
      message: "Registration failed. Please try again.",
    });
  }
});

//verifiy email

app.post("/api/auth/verify-email", async (req, res) => {
  const client = await pool.connect();

  try {
    const { email, code } = req.body;

    // 1. Validate input.
    if (
      typeof email !== "string" ||
      typeof code !== "string" ||
      !email.trim() ||
      !/^\d{6}$/.test(code)
    ) {
      return res.status(400).json({
        message: "Please provide a valid email and six-digit code.",
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    await client.query("BEGIN");

    // 2. Lock the verification record.
    const result = await client.query(
      `SELECT
         u.id,
         ev.code_hash,
         ev.expires_at,
         ev.attempts
       FROM users u
       JOIN email_verification_codes ev
         ON ev.user_id = u.id
       WHERE u.email = $1
         AND u.email_verified = FALSE
       FOR UPDATE OF ev`,
      [cleanEmail],
    );

    if (result.rows.length === 0) {
      await client.query("ROLLBACK");

      return res.status(400).json({
        message: "No pending email verification found.",
      });
    }

    const verification = result.rows[0];
    const userId = verification.id;

    // 3. Check expiration.
    if (new Date(verification.expires_at) < new Date()) {
      await client.query("ROLLBACK");

      return res.status(400).json({
        message: "Verification code expired. Please request a new one.",
      });
    }

    // 4. Check maximum attempts.
    if (verification.attempts >= 5) {
      await client.query("ROLLBACK");

      return res.status(429).json({
        message: "Too many incorrect attempts. Please request a new code.",
      });
    }

    // 5. Compare verification hashes.
    const submittedCodeHash = hashVerificationCode(code);

    if (submittedCodeHash !== verification.code_hash) {
      await client.query(
        `UPDATE email_verification_codes
         SET attempts = attempts + 1
         WHERE user_id = $1`,
        [userId],
      );

      await client.query("COMMIT");

      return res.status(400).json({
        message: "Incorrect verification code.",
      });
    }

    // 6. Verify the account.
    await client.query(
      `UPDATE users
       SET email_verified = TRUE
       WHERE id = $1`,
      [userId],
    );

    // 7. Delete the verification code.
    await client.query(
      `DELETE FROM email_verification_codes
       WHERE user_id = $1`,
      [userId],
    );

    await client.query("COMMIT");

    return res.status(200).json({
      message: "Email verified successfully!",
      verified: true,
    });
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});

    console.error("Email verification error:", error);

    return res.status(500).json({
      message: "Failed to verify email.",
    });
  } finally {
    client.release();
  }
});

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

// Resend a verification code to an unverified account.

app.post("/api/auth/resend-verification", async (req, res) => {
  const client = await pool.connect();

  try {
    const { email } = req.body;

    if (typeof email !== "string" || !email.trim()) {
      return res.status(400).json({
        message: "Please provide a valid email address.",
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    await client.query("BEGIN");

    // 1. Find and lock the pending user.
    const result = await client.query(
      `SELECT u.id, u.email_verified, ev.created_at
       FROM users u
       LEFT JOIN email_verification_codes ev
         ON ev.user_id = u.id
       WHERE u.email = $1
       FOR UPDATE OF u`,
      [cleanEmail],
    );

    const genericMessage =
      "If verification is pending, a new code may be sent.";

    if (result.rows.length === 0 || result.rows[0].email_verified) {
      await client.query("ROLLBACK");
      return res.status(200).json({
        message: genericMessage,
      });
    }

    const user = result.rows[0];

    // 2. Enforce 60-second cooldown.
    if (user.created_at) {
      const secondsSinceLastCode =
        (Date.now() - new Date(user.created_at).getTime()) / 1000;

      if (secondsSinceLastCode < 60) {
        await client.query("ROLLBACK");

        const secondsRemaining = Math.ceil(60 - secondsSinceLastCode);

        return res.status(429).json({
          message: `Please wait ${secondsRemaining} seconds before requesting another code.`,
        });
      }
    }

    // 3. Generate a new code.
    const code = crypto.randomInt(100000, 1000000).toString();
    const codeHash = hashVerificationCode(code);

    // 4. Replace the old verification code.
    await client.query(
      `INSERT INTO email_verification_codes
         (user_id, code_hash, expires_at, attempts, created_at)
       VALUES ($1, $2, NOW() + INTERVAL '10 minutes', 0, NOW())
       ON CONFLICT (user_id)
       DO UPDATE SET
         code_hash = EXCLUDED.code_hash,
         expires_at = EXCLUDED.expires_at,
         attempts = 0,
         created_at = NOW()`,
      [user.id, codeHash],
    );

    // 5. Send the email before committing.
    await sendVerificationEmail(cleanEmail, code);

    await client.query("COMMIT");

    return res.status(200).json({
      message: genericMessage,
    });
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});

    console.error("Resend verification error:", error);

    return res.status(500).json({
      message: "Could not request a new verification code.",
    });
  } finally {
    client.release();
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
      `SELECT
      id,
      name,
      email,
      password_hash,
      email_verified,
      session_version
   FROM users
   WHERE email = $1`,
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

    // Do not create a login session until the email address is verified.
    if (!existingUser.email_verified) {
      return res.status(403).json({
        message: "Please verify your email before logging in.",
        requiresVerification: true,
        email: existingUser.email,
      });
    }

    console.log("NODE_ENV:", process.env.NODE_ENV);
    console.log("Session cookie secure:", req.session.cookie.secure);

    req.session.regenerate((err) => {
      if (err) {
        return res.status(500).json({
          message: "Could not create session.",
        });
      }

      req.session.userId = existingUser.id;
      req.session.sessionVersion = existingUser.session_version; // Store the current database session version.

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

app.post("/api/auth/logout", requireAuth, (req, res) => {
  req.session.destroy((err) => {
    // HANDLES REDIS

    if (err) {
      return res.status(500).json({
        message: "Could not log out.",
      });
    }
    res.clearCookie("connect.sid", sessionCookieOptions);
    return res.status(200).json({
      message: "Logout successful!",
    });
  });
});

app.post("/api/auth/logout-all", requireAuth, async (req, res) => {
  try {
    // STEP 1: Get the authenticated user's ID from the session.
    const userId = req.session.userId;

    // STEP 2: Increment the database session version.
    // This invalidates sessions created with the previous version.
    const result = await pool.query(
      `UPDATE users
       SET session_version = session_version + 1
       WHERE id = $1`,
      [userId],
    );

    // STEP 3: Check whether the user still exists.
    if (result.rowCount === 0) {
      return invalidateSession(req, res);
    }

    // STEP 4: Destroy the current device's Redis session.
    req.session.destroy((err) => {
      // Clear the current device's browser cookie.
      res.clearCookie("connect.sid", sessionCookieOptions);

      if (err) {
        console.error("Logout-all session cleanup failed:", err);

        return res.status(500).json({
          message: "All sessions have been invalidated. Please log in again.",
        });
      }

      return res.status(200).json({
        message: "Logged out from all devices successfully.",
      });
    });
  } catch (error) {
    console.error("Logout from all devices failed:", error);

    return res.status(500).json({
      message: "Could not log out from all devices.",
    });
  }
});

app.post("/api/cities", requireAuth, async (req, res) => {
  try {
    if (!req.session.userId) {
      return res.status(401).json({
        message: "Not authenticated.",
      });
    }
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
      `INSERT INTO cities 
  (city_name, country, emoji, date, notes, latitude, longitude, user_id) 
  VALUES ($1, $2, $3, $4, $5, $6, $7, $8) 
  RETURNING *`,
      [
        cityName,
        country,
        emoji,
        date,
        notes,
        latitude,
        longitude,
        req.session.userId,
      ],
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
app.patch("/api/cities/:id", requireAuth, async (req, res) => {
  try {
    if (!req.session.userId) {
      return res.status(401).json({
        message: "Not authenticated.",
      });
    }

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
      `UPDATE cities
   SET date = CASE WHEN $1 THEN $2 ELSE date END,
       notes = CASE WHEN $3 THEN $4 ELSE notes END
   WHERE id = $5 AND user_id = $6
   RETURNING *`,
      [hasDate, body.date, hasNotes, body.notes, id, req.session.userId],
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
app.delete("/api/cities/:id", requireAuth, async (req, res) => {
  try {
    if (!req.session.userId) {
      return res.status(401).json({
        message: "Not authenticated.",
      });
    }
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "invalid city id.",
      });
    }
    const deleting = await pool.query(
      `DELETE FROM cities
   WHERE id = $1 AND user_id = $2
   RETURNING city_name, country`,
      [id, req.session.userId],
    );
    if (deleting.rowCount === 0) {
      return res.status(404).json({
        message: "No such city is in the list",
      });
    }
    const deletedCity = deleting.rows[0];

    const deletedFavourite = `${deletedCity.city_name}, ${deletedCity.country}`;

    await pool.query(
      `UPDATE users
   SET favourite_destination = NULL
   WHERE id = $1 AND favourite_destination = $2`,
      [req.session.userId, deletedFavourite],
    );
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

//post profile pic
//The problem is that Multer processes the uploaded file before your authentication check runs.
// We should authenticate the user first, then allow Multer to process the image.

async function requireAuth(req, res, next) {
  // STEP 1: Check whether the request has an authenticated session.
  if (!req.session?.userId) {
    return res.status(401).json({
      message: "Not authenticated.",
    });
  }

  try {
    // STEP 2: Fetch the latest session version from PostgreSQL.
    const result = await pool.query(
      `SELECT session_version
       FROM users
       WHERE id = $1`,
      [req.session.userId],
    );

    // STEP 3: Check whether the user exists and both versions match.
    if (
      result.rows.length === 0 ||
      result.rows[0].session_version !== req.session.sessionVersion
    ) {
      return invalidateSession(req, res);
    }

    // STEP 4: Both versions match. Allow the request to continue.
    next();
  } catch (error) {
    console.error("Authentication check failed:", error);

    return res.status(500).json({
      message: "Authentication check failed.",
    });
  }
}

// Destroy an invalid or outdated session.
function invalidateSession(req, res) {
  req.session.destroy((err) => {
    if (err) {
      console.error("Session invalidation failed:", err);
    }

    res.clearCookie("connect.sid", sessionCookieOptions);

    return res.status(401).json({
      message: "Session expired. Please log in again.",
    });
  });
}

app.post(
  "/api/profile/photo",
  requireAuth,
  upload.single("photo"),
  async (req, res) => {
    try {
      // 1. Check whether a file was uploaded
      if (!req.file) {
        return res.status(400).json({
          message: "Please upload a profile photo.",
        });
      }

      // 2. Allow only supported image formats
      const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

      if (!allowedTypes.includes(req.file.mimetype)) {
        return res.status(400).json({
          message: "Only JPG, PNG and WebP images are allowed.",
        });
      }

      // 3. Generate a unique filename
      const extension = {
        "image/jpeg": "jpg",
        "image/png": "png",
        "image/webp": "webp",
      }[req.file.mimetype];

      const fileName = `profile-${req.session.userId}-${Date.now()}.${extension}`;

      // 4. Upload image to ImageKit
      const result = await uploadFile(req.file.buffer, fileName);

      // 5. Save the profile photo URL in PostgreSQL
      const savedPhoto = await pool.query(
        `UPDATE users
   SET profile_photo_key = $1,
       profile_photo_file_id = $2
   WHERE id = $3
   RETURNING id, profile_photo_key, profile_photo_file_id`,
        [result.url, result.fileId, req.session.userId],
      );

      // 6. Send uploaded image details
      return res.status(201).json({
        message: "Profile photo uploaded and saved successfully!",
        photo: {
          url: savedPhoto.rows[0].profile_photo_key,
          fileId: result.fileId,
          filePath: result.filePath,
        },
      });
    } catch (error) {
      console.error("Profile photo upload error:", error);

      return res.status(500).json({
        message: "Failed to upload profile photo.",
      });
    }
  },
);

module.exports = app;
