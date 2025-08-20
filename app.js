const express = require('express')
const userRouter = require('./routes/user.routes')
const indexRouter = require('./routes/index.routes')
const userSchema = require('./models/user.model')
const cookieParser = require('cookie-parser')
const dotenv = require('dotenv')

dotenv.config();

const connectDb = require('./config/db')
const app = express()

const {body, validationResult} = require('express-validator')


app.set('view engine', 'ejs')
app.use(express.static('public'));

app.use(cookieParser())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.use('/', indexRouter)
app.use('/user', userRouter)

app.listen(3000);