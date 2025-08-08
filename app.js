const express = require('express');

const userRouter = require('./routes/user.routes');
const dotenv = require('dotenv');
dotenv.config();
const connecToDB = require('./config/db');
connecToDB();
const cookieParser = require('cookie-parser');
const app = express();
const indexRouter = require('./routes/index.routes');




app.set('view engine', 'ejs'); // to setup the ejs via views folder 
app.use(cookieParser())
app.use(express.json());// so that we dont get the undefined on the terminal 
app.use(express.urlencoded({ extended: true }));

app.use('/', indexRouter);
app.use('/user', userRouter);// using the user router 

app.listen(3000, () => {
  console.log("server is running on port no 3000");
})


