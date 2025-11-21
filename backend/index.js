import express from "express";
import sequelize from './config/database.js';
import booksRoute from './routes/booksRoute.js';
import authRoutes from './routes/authRoutes.js';
import dotenv from 'dotenv'
import path from 'path';
import cors from "cors";
dotenv.config();
const PORT = process.env.PORT || 5000;

const __dirname = path.resolve();

const app = express();

// middlewares
app.use(cors());
app.use(express.json());



// routes


// API Routes
app.use('/api/books', booksRoute);
app.use('/api/auth', authRoutes);
app.use(express.static(path.join(__dirname, "frontend/dist")));
app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "frontend", "dist", "index.html"));
})


// Middleware for handling CORS Policy
// Option 1 : Allow All Origins with Default of cors(*)

// Option 2 : Allow Custom Origins
// app.use(
    //      cors({
        //         origin: 'http://localhost:5173',
        //         methods: ['GET','POST','PUT','DELETE'],
        //         allowedHeaders: ['Content-Type'],
        //      })
        // );
        
// Test database connection and sync models
sequelize.authenticate()
  .then(() => {
    console.log('✅ Database connection established successfully.');
    
    // Sync database (create tables if they don't exist)
    return sequelize.sync({ force: process.env.FORCE_SYNC === 'true' });
  })
  .then(() => {
    console.log('📊 Database synchronized successfully.');
    
    // Start server
    app.listen(PORT, () => {
      console.log(`🚀 Server is running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error('❌ Unable to connect to the database:', error);
  });

