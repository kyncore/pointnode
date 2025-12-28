import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import { Table } from 'dynamodb-toolbox';

const isLocal = process.env.DYNAMODB_LOCAL === 'true';

export const dynamoDBClient = new DynamoDBClient(
  isLocal
    ? {
        endpoint: 'http://localhost:9010',
        region: 'local',
        credentials: {
          accessKeyId: 'fakeAccessKeyId',
          secretAccessKey: 'fakeSecretAccessKey',
        },
      }
    : {
        region: process.env.AWS_REGION || 'ap-northeast-1',
      }
);

export const documentClient = DynamoDBDocumentClient.from(dynamoDBClient);

const tableName = isLocal
  ? 'lottery-api-local'
  : process.env.LOTTERY_TABLE || 'lottery-api-table';

export const LotteryTable = new Table({
  name: tableName,
  partitionKey: {
    name: 'PK',
    type: 'string',
  },
  sortKey: {
    name: 'SK',
    type: 'string',
  },
  documentClient,
});
