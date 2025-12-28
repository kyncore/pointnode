import axios from 'axios';
import fs from 'fs';

const TRUSTDOCK_BASE_URL = process.env.TRUSTDOCK_BASE_URL
const TRUSTDOCK_TOKEN = process.env.TRUSTDOCK_TOKEN 
const TRUSTDOCK_DATA_URL = process.env.TRUSTDOCK_DATA_URL

export class TrustDockService {
  static async createVerification(params: Record<string, any> = {}): Promise<any> {
    try {
      const response = await axios({
        url: TRUSTDOCK_BASE_URL + 'verifications',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${TRUSTDOCK_TOKEN}`
        },
        data: Object.keys(params).length ? params : undefined
      });
      if (response.status === 202) {
        return response.data;
      } else {
        throw new Error(`Unexpected status code: ${response.status}`);
      }
    } catch (error: any) {
      if (error.response) {
        throw new Error(`TrustDock error: ${error.response.status} - ${JSON.stringify(error.response.data)}`);
      }
      throw error;
    }
  }

static async sendComparisonData(data: Record<string, any> = {}, trustdock_id: string): Promise<boolean> {
  try {
    const url = `${TRUSTDOCK_BASE_URL}verifications/${trustdock_id}/comparing_data`;

    console.log({ trustdock_id, data });


    const response = await axios({
      url,
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${TRUSTDOCK_TOKEN}`
      },
       data: Object.keys(data).length ? data : undefined,
    });
  
    if (response.status === 204) {
      return true;
    }
    console.log('ERROR COMPARING DATA TRUST DOCK CODE =>', response.status);
    return false;
  } catch (e: any) {
    console.log('ERROR COMPARING DATA TRUST DOCK', e.message);
    return false;
  }
}

static async retrieveVerificationData(token: string): Promise<any | false> {

  try {
    const url = `verification/documents/${token}/jpki/text`;
    const { code, response } = await httpRequestForDataRetrieve(url);
    console.log('CODE =>', code);
    console.log('RESPONSE =>', response);
    if (code && code === 200) {
        return response;
    }
    console.log('ERROR COMPARING DATA TRUST DOCK CODE =>', code);
    return false;
  } catch (error) {
    console.log('ERROR COMPARING DATA TRUST DOCK', error);
    return false;
    }
}

  
}

 
async function httpRequestForDataRetrieve(url: string): Promise<{ code: number, response: any }> {
  const apiUrl = TRUSTDOCK_DATA_URL + url;

  console.log('API URL:', apiUrl);
  try {
    const response = await axios({
      url: apiUrl,
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${process.env.TRUSTDOCK_TOKEN}`,
      },
      httpsAgent: new (require('https').Agent)({
        cert: fs.readFileSync(process.env.TRUSTDOCK_CERT), // Path to client cert
        key: fs.readFileSync(process.env.TRUSTDOCK_KEY),   // Path to client key
        passphrase: process.env.TRUSTDOCK_CERT_PASS,       // Passphrase for key/cert
        // If you need to specify P12, use pfx: fs.readFileSync(pathToP12), and passphrase
      }),
    });
    return { code: response.status, response: response.data };
  } catch (e: any) {
    console.log('ERROR CURL', e.message);
    return { code: e.response?.status || 0, response: null };
  }
}