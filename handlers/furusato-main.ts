
import express from "express";
import serverless from "serverless-http";
import cookieParser from 'cookie-parser';
import mainRoute from "../routes/main-route";
import * as util from "../util/util"

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ inflate: true, limit: '10mb' }));
app.use(cookieParser());
app.use(util.logFunc);

app.use("/furusato", mainRoute);

export const handler = serverless(app);