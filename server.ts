import express from 'express'
import cookieParser from 'cookie-parser'
import path from 'path'
import session from 'express-session'
import flash from 'connect-flash'
import { errorHandler } from './app/middelware/errorhandler.middleware'
import envConfig from './app/config/env.config'
import { connectDB } from './app/config/db.connection'
import adminRouter from './app/routes/admin.route'
import customerRouter from './app/routes/customer.route'

const app = express()

//a basic setup that should be done almost always
app.use(express.json())
app.use(cookieParser())
app.use(express.urlencoded({ extended: true }))

// Session configuration for flash messages
app.use(session({
  secret: envConfig.JWT_SECRET || 'your-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false }
}))


app.use(flash())


app.use(express.static(path.join(__dirname, "uploads")));


app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));


app.use('/admin', adminRouter)
app.use('/', customerRouter)





app.use(errorHandler)

//Statrt the server
const startServer = async () => {
  try {
    await connectDB(); 
    app.listen(envConfig.PORT, () => {
      console.log(`Server running on http://localhost:${envConfig.PORT}`);
    });
  } catch (err) {
    console.error("Failed to connect to DB. Server not started.", err);
    process.exit(1);
  }
};

startServer();
