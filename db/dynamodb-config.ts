import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";

// Configuration interface
interface DynamoDBConfig {
    region: string;
    endpoint?: string;
    credentials?: {
        accessKeyId: string;
        secretAccessKey: string;
    };
}

// Configuration for DynamoDB Local
let dynamodbLocalConfig: DynamoDBConfig = {
    region: "ap-northeast-1",
};

if (process.env.local_mode) {
    dynamodbLocalConfig = {
        region: "ap-northeast-1",
        endpoint: "http://localhost:8000",
        credentials: {
            accessKeyId: "fakeMyKeyId",
            secretAccessKey: "fakeSecretAccessKey"
        }
    };
}

// Create DynamoDB client for local development
const dynamoClient = new DynamoDBClient(dynamodbLocalConfig);
const docClient = DynamoDBDocumentClient.from(dynamoClient);

export {
    dynamoClient,
    docClient,
    dynamodbLocalConfig
};