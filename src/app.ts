// src/app.ts
import express from 'express';
import bodyParser from 'body-parser';
import routes from '../routes';
import admin from '../routes/main-route'

const app = express();
// app.use(bodyParser.json());
// app.use(express.json());
// app.use(express.urlencoded({ extended: true })); 
app.use(bodyParser.urlencoded({
  extended: true
}));
// Routes
app.use('/', routes);
app.use('/admin', admin);

export default app;
