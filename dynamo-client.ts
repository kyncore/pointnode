import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';

// DynamoDB client for local development
const client = new DynamoDBClient({
  region: 'ap-northeast-1',
  endpoint: 'http://localhost:9010',
  credentials: {
    accessKeyId: 'fakeAccessKeyId',
    secretAccessKey: 'fakeSecretAccessKey',
  },
});

export const DocumentClient = DynamoDBDocumentClient.from(client);