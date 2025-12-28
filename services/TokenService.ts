// import jwt from 'jsonwebtoken';
// // import { DynamoDb } from '../db/dynamodb_helper';

// // const dynamodb = new DynamoDb();
// // const token_table = 'shimapo_cpm_dev';

// const ACCESS_TOKEN_SECRET: string = process.env.JWT_SECRET || 'your-secret-key';
// const REFRESH_TOKEN_SECRET: string = process.env.JWT_REFRESH_SECRET || 'your-refresh-secret-key';
// const RETRY_TOKEN_SECRET: string = process.env.JWT_RETRY_SECRET || 'your-retry-secret-key';
// const JWT_EXPIRES_IN: string = process.env.JWT_EXPIRES_IN || '2h'; // 2 minutes default
// const JWT_REFRESH_EXPIRES_IN: string = process.env.JWT_REFRESH_EXPIRES_IN || '7d'; // 7 days default
// const JWT_RETRY_EXPIRES_IN: string = process.env.JWT_RETRY_EXPIRES_IN || '5m'; // 5 minutes default



// export const generateRetryToken = (payload: { user_id: string, phone_no: string }) => {
//   return jwt.sign(payload, RETRY_TOKEN_SECRET, {
//       expiresIn: JWT_RETRY_EXPIRES_IN as jwt.SignOptions['expiresIn'],
//   });
// };

// export const verifyRetryToken = (token: string): any => {
//   try {
//     return jwt.verify(token, RETRY_TOKEN_SECRET);
//   } catch (err) {
//     throw new Error('Invalid token');
//   }
// };


// export const verifyAccessToken = (token: string): any => {
//   try {
//     return jwt.verify(token, ACCESS_TOKEN_SECRET);
//   } catch (err) {
//     throw new Error('Invalid token');
//   }
// };

// export const extractJWT = (req) => {
//   const authHeader = req.headers.authorization;
//   if (authHeader && authHeader.startsWith('Bearer ')) {
//     return authHeader.split(' ')[1];
//   }
//   return null;
// }

// export const verifyRefreshToken = async (token: string): Promise<any> => {
//   try {
//     return jwt.verify(token, REFRESH_TOKEN_SECRET);
//   } catch (err) {
//     throw new Error('Invalid token');
//   }
// };

// const getExpirySeconds = (expiresIn: string | number): number => {
//   if (typeof expiresIn === 'number') return expiresIn;
//   if (typeof expiresIn === 'string') {
//     const match = expiresIn.match(/^(\d+)([smhd])$/);
//     if (!match) return 0;
//     const value = parseInt(match[1], 10);
//     const unit = match[2];
//     switch (unit) {
//       case 's':
//         return value;
//       case 'm':
//         return value * 60;
//       case 'h':
//         return value * 60 * 60;
//       case 'd':
//         return value * 24 * 60 * 60;
//       default:
//         return 0;
//     }
//   }
//   return 0;
// };


// type UserPayload = {
//   user_id: string;
//   id: number;
//   device_id?: string;
//   phone_number: string;
//   email: string;
//   login_flg: number;
// };




// export const validAndGenerateRefreshToken = async (refresh_token: string, userId: string, device_id: string) => {

//   // Otherwise, check DynamoDB
//   if (!refresh_token) {
//       console.log("params not include refresh_token");
//       throw 402;
//   }

//   // const new_token = generateRefreshToken({ user_id: userId, device_id });

//   // if (process.env.LOCALDEV === 'dev') {
//   //     return new_token;
//   // }

//   // const tokens = await dynamodb.queryByUser(token_table, userId);

//   // if (tokens.length > 0 && tokens[0].device_id !== device_id) {
//   //     console.log("OTHER DEVICE LOGGED IN");
//   //     throw 998;
//   // }

//   // const currentToken = tokens.find(t => t.token === refresh_token);
//   // if (!currentToken) {
//   //     console.log("CURRENT TOKEN NOT FOUND IN DYNAMODB");
//   //     throw 999;
//   // }

//   // const currentTime = Math.floor(Date.now() / 1000);
//   // if (currentToken.expiresAt < currentTime) {
//   //     console.log("CURRENT TOKEN IS EXPIRE");
//   //     throw 999;
//   // }



//   // if (tokens.length >= 2) {
//   //     const oldest = tokens.sort((a,b) => a.expiresAt - b.expiresAt)[0];
//   //     await dynamodb.deleteDynamoData(token_table, userId, oldest.token);
//   // }


//   // return new_token;

// }


// // export const deleteTokenByUserId = async (user_id: string) => {
// //   return dynamodb.deleteAllTokensForUser(token_table, user_id);
// // }

// type RefreshTokenPayload = {
//   user_id: string;
//   device_id?: string;
// };


// export const generateRefreshToken = (payload: RefreshTokenPayload)  => { 
//   return jwt.sign(payload, REFRESH_TOKEN_SECRET, {
//       expiresIn: JWT_REFRESH_EXPIRES_IN as jwt.SignOptions['expiresIn'],
//   });
// }

// export const generateAccessToken = (payload: UserPayload)  => { 
//   return jwt.sign(payload, ACCESS_TOKEN_SECRET, {
//       expiresIn: JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
//   });
// };

// type InsertJwtParams = {
//   user_id: string;
//   device_id?: string;
//   token?: string;
// };

// export const insertRefreshToken = async (params: InsertJwtParams) => {
//     const { user_id, device_id, token } = params;

//     const now = Math.floor(Date.now() / 1000);
//     const expirySeconds = getExpirySeconds(JWT_REFRESH_EXPIRES_IN);
//     const expired_at = now + expirySeconds;

//     if (process.env.LOCALDEV === 'dev') {
//       return;
//     }

//     return dynamodb.insertDynamoData(token_table, {
//       user_id,
//       token,
//       device_id,
//       expired_at,
//     });
// };


// export const deleteUserWithToken = async (user_id: string, token: string) => {
//    return dynamodb.deleteAllTokensForUser(token_table, user_id);
// };
import jwt from 'jsonwebtoken';
const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET || 'dev-secret';

export function createAccessToken(userRequestId: string): string {
    return jwt.sign(
        { user_request_id: userRequestId },
        ACCESS_TOKEN_SECRET,
        { expiresIn: '30s' }
    );
}