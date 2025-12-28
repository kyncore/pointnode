const base_url = 'https://fcm.googleapis.com/v1';
import { JWT } from 'google-auth-library';
import axios from 'axios';
import fs from 'fs';


interface FireBaseMessagePayload {
  title: string;
  body: string;
  token: string;
}


export class FirebaseService {
  
  cachedJwtClient: JWT | null;
  key: any;
  constructor() {
    this.cachedJwtClient = null;
    this.key = fs.readFileSync(process.env.FIREBASE_KEY ? process.env.FIREBASE_KEY : '', 'utf8');
    this.key = JSON.parse(this.key);
  }

  async getAccessToken() {
    return new Promise((resolve, reject) => {
      if (!this.cachedJwtClient) {
        this.cachedJwtClient = new JWT({
            email: this.key.client_email,
            key: this.key.private_key,
            scopes: ['https://www.googleapis.com/auth/firebase.messaging']
        });
      }

      this.cachedJwtClient.authorize((err, tokens) => {
          if (err) {
              reject(err);
              return;
          }
          resolve(tokens.access_token);
      });
    });
  }


  async sendMessage(payload: FireBaseMessagePayload) {
    try {
      const accessToken = await this.getAccessToken();
      const {token,title,body} = payload;
  
      const res = await axios.post(
        `${base_url}/projects/${process.env.FIREBASE_PROJECT}/messages:send`,{
          message: {
            token,
            notification: { title, body}
          }
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`
          }
        }
      );
      console.log(' firebase response =>', res);
      return res.data;
    } catch (error) {
      console.error('Error sending Firebase message:', error);
      // throw error;
    }
  } 
}