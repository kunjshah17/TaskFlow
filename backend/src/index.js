import app from './app.js';
import dotenv from "dotenv";
import connect_db from '../db/db.js';

dotenv.config();
connect_db();

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`[TaskFlow] Server started on port ${PORT}`);
});