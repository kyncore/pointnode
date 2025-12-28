
// import {getOrganization} from '../src/main/organization/organization_model'
import jwt from 'jsonwebtoken';
import { fixedJWTObject } from '../util/constants.json';


// Separate method to check if JWT contains test/bypass object
async function checkTestBypass(jwtToken: string, baseObj: any) {
    try {
        const decodedJWT = jwt.decode(jwtToken, { complete: true });
        
        if (!decodedJWT || !decodedJWT.payload) {
            return null;
        }

        const keys = Object.keys(fixedJWTObject);
        let flag = false; 

        for (let k of keys) { 
            if (decodedJWT.payload[k] === fixedJWTObject[k]) {
                flag = true;
            } else {
                flag = false;
                break;
            }
        }

        if (flag) {
            return {
                ...fixedJWTObject,
                ...baseObj,
            };
        }

        return null;
    } catch (e) {
        console.log('Test bypass check error:', e);
        return null;
    }
}



// Rest of the code remains the same...
export const handler = async function(event: { methodArn: any; }) {        
    
    console.log('Event: ', event);
    // allow all for now
    return generateAllow('me', event.methodArn, {});
    
    

}

// Help function to generate an IAM policy
var generatePolicy = function (principalId: any, effect: string, resource: any, payload: {} | null, refresh_err: null) {
    

    interface AuthResponse {
        principalId: string;
        policyDocument?: {
            Version: string;
            Statement: Array<{
                Action: string;
                Effect: string;
                Resource: string;
            }>;
        };
        context?: any;
    }

    var authResponse: AuthResponse = { principalId };
    if (effect && resource) {
        var policyDocument: {
            Version: string;
            Statement: Array<{
                Action: string;
                Effect: string;
                Resource: string;
            }>;
        } = {
            Version: '2012-10-17',
            Statement: []
        };
        var statementOne: {
            Action: string;
            Effect: string;
            Resource: string;
        } = {
            Action: 'execute-api:Invoke',
            Effect: effect,
            Resource: resource
        };
        policyDocument.Statement[0] = statementOne;
        authResponse.policyDocument = policyDocument;
    }

    // Optional output with custom properties of the String, Number or Boolean type.
  if(effect==="Allow"){
        authResponse.context = payload
    }else{
        if(refresh_err){
            authResponse.context = {
                "message": "Unauthorized",
                "code": 888
            }
        }else{
            authResponse.context = {
                "message": "Unauthorized",
                "code": 403
            }
        }
    }


    return authResponse;
}

var generateAllow = function(principalId: string, resource: any, payload: {}, refresh_err = null) {
    return generatePolicy(principalId, 'Allow', resource, payload, refresh_err);
}

var generateDeny = function(principalId: any, resource: any,refresh_err=null) {
    return generatePolicy(principalId, 'Deny', resource,null,refresh_err);
}