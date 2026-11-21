//create server
const express = require("express");
const app = express();

// pool
const pool = require("./db");

//middleware - used to read body, send from frontend(json)/postman(body-raw-json) as a post request
app.use(express.json());

// get
app.get("/api/cities", async (req, res) => {
  try {
    const result = await pool.query("SELECT * from cities;");

    res.status(200).json({
      message: "Cities fetched successfully!",
      database: result.rows,
    });
  } catch (error) {
    console.error("Database connection error:", error.message);

    res.status(500).json({
      message: "Failed to fetch cities",
    });
  }
});

//post
app.post("/api/cities", async (req, res) => {
  try {
   const validPost = Object.keys(req.body || {}).length > 0;
    if(!validPost){
      return res.status(400).json({
        message: "Please provide city details."
      })
    }
    const { city_name, country, emoji, date, notes, latitude, longitude } =
      req.body;
    const posting = await pool.query(
      `insert into cities (city_name, country, emoji, date, notes, latitude, longitude) values($1, $2, $3, $4, $5, $6, $7) returning *`,
      [city_name, country, emoji, date, notes, latitude, longitude],
    );
    res.status(201).json({
      message: "city created successfully!",
      city: posting.rows[0],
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
    try{
        const body = req.body || {};

        const id = req.params.id;
        const hasDate = Object.hasOwn(body, "date");
        const hasNotes = Object.hasOwn(body, "notes");
        if(!hasDate && !hasNotes){
          return res.status(400).json({
              message: "Please provide dates or notes to update."
          })
        }


        const updating = await pool.query(
          "update cities set date = case when $1 then $2 else date end, notes = case when $3 then $4 else notes end where id = $5 returning*;",
          [hasDate, body.date, hasNotes, body.notes, id],
        );

        if(updating.rows.length===0){
            return res.status(404).json({
                message: "City not found!"
            })
        }

        res.status(200).json({
          message: "Value update successfully!",
          city: updating.rows[0]
        })
    }
    catch(error){
        console.error("city update failed!", error.message)
        res.status(500).json({
            message: "Internal server error"
        })
    }
});

app.delete('/api/cities/:id', async (req,res) => {
  try{
    const cityToBeDel = req.params.id;
    const deleting = await pool.query('delete from cities where id = $1 returning*', [cityToBeDel]);
    if(deleting.rowCount === 0){
      return res.status(404).json({
        message: "No such city is in the list"
      })
    }
    res.status(200).json({
      message: "city deleted successfully.",
      deletedCity: deleting.rows[0]
    })
  }
  catch(error){
    console.error("failed to delete city!", error.message);
    res.status(500).json({
      message: "failed to delete, Internal server Error."
    })
  }
})

module.exports = app;
