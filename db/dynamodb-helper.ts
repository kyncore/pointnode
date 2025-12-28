import {
    PutCommand,
    GetCommand,
    UpdateCommand,
    DeleteCommand,
    ScanCommand,
    QueryCommand,
    PutCommandInput,
    GetCommandInput,
    UpdateCommandInput,
    DeleteCommandInput,
    ScanCommandInput,
    QueryCommandInput
} from "@aws-sdk/lib-dynamodb";

import { dynamoClient, docClient } from "./dynamodb-config";

// Custom type definitions for better type safety
interface DynamoDBKey {
    [key: string]: any;
}

interface DynamoDBItem {
    [key: string]: any;
}

interface ExpressionAttributeValues {
    [key: string]: any;
}

interface ExpressionAttributeNames {
    [key: string]: string;
}

interface ScanFilter {
    FilterExpression?: string;
    ExpressionAttributeValues?: ExpressionAttributeValues;
    ExpressionAttributeNames?: ExpressionAttributeNames;
    Limit?: number;
    ExclusiveStartKey?: DynamoDBKey;
}

class DynamoDBHelper {
    client: any;
    docClient: any;

    constructor() {
        this.client = dynamoClient;
        this.docClient = docClient;
    }

    async deleteAllTokensForUser(tableName: string, user_id: string): Promise<void> {
        try {
            const tokens = await this.queryByUser(tableName, user_id);
            if (!tokens || tokens.length === 0) {
                console.log(`No tokens found for user_id=${user_id}`);
                return;
            }


            for (const token of tokens) {
                if (token.refresh_token) {
                    const params = {
                        user_id: token.user_id,
                        refresh_token: token.refresh_token
                    };
                    await this.deleteItem(tableName, params);
                }
            }

            console.log(`Deleted ${tokens.length} tokens for user_id=${user_id}`);
        } catch (error) {
            console.error("Error deleting tokens:", error);
            throw error;
        }
    }

    // Item Operations
    async putItem(tableName: string, item: DynamoDBItem): Promise<any> {
        const params: PutCommandInput = {
            TableName: tableName,
            Item: item
        };
        const command = new PutCommand(params);
        return await this.docClient.send(command);
    }

    async getItem(tableName: string, key: DynamoDBKey): Promise<DynamoDBItem | undefined> {

        const params: GetCommandInput = {
            TableName: tableName,
            Key: key
        };
        console.log(params);
        const command = new GetCommand(params);
        const result = await this.docClient.send(command);
        console.log(result)
        return result.Item;
    }

    async updateItem(
        tableName: string,
        key: DynamoDBKey,
        updateExpression: string,
        expressionAttributeValues: ExpressionAttributeValues,
        expressionAttributeNames: ExpressionAttributeNames = {}
    ): Promise<DynamoDBItem | undefined> {
        const params: UpdateCommandInput = {
            TableName: tableName,
            Key: key,
            UpdateExpression: updateExpression,
            ExpressionAttributeValues: expressionAttributeValues,
            ReturnValues: "ALL_NEW"
        };

        if (Object.keys(expressionAttributeNames).length > 0) {
            params.ExpressionAttributeNames = expressionAttributeNames;
        }

        const command = new UpdateCommand(params);
        const result = await this.docClient.send(command);
        return result.Attributes;
    }

    async deleteItem(tableName: string, key: DynamoDBKey): Promise<any> {
        const params: DeleteCommandInput = {
            TableName: tableName,
            Key: key
        };
        const command = new DeleteCommand(params);
        return await this.docClient.send(command);
    }

    async scanTable(tableName: string, filter: ScanFilter = {}): Promise<DynamoDBItem[]> {
        const params: ScanCommandInput = {
            TableName: tableName,
            ...filter
        };
        const command = new ScanCommand(params);
        const result = await this.docClient.send(command);
        return result.Items || [];
    }

    async queryTableWithIndex(
        tableName: string,
        indexName: string,
        keyConditionExpression: string,
        expressionAttributeValues: ExpressionAttributeValues,
        filterExpression: string | null = null,
        expressionAttributeNames: ExpressionAttributeNames = {}
    ): Promise<DynamoDBItem[]> {
        const params: QueryCommandInput = {
            TableName: tableName,
            IndexName: indexName,
            KeyConditionExpression: keyConditionExpression,
            ExpressionAttributeValues: expressionAttributeValues
        };

        // Add FilterExpression if provided
        if (filterExpression) {
            params.FilterExpression = filterExpression;
        }

        if (Object.keys(expressionAttributeNames).length > 0) {
            params.ExpressionAttributeNames = expressionAttributeNames;
        }

        const command = new QueryCommand(params);
        const result = await this.docClient.send(command);
        return result.Items || [];
    }

    async queryTable(
        tableName: string,
        keyConditionExpression: string,
        expressionAttributeValues: ExpressionAttributeValues,
        expressionAttributeNames: ExpressionAttributeNames = {}
    ): Promise<DynamoDBItem[]> {
        const params: QueryCommandInput = {
            TableName: tableName,
            KeyConditionExpression: keyConditionExpression,
            ExpressionAttributeValues: expressionAttributeValues
        };

        if (Object.keys(expressionAttributeNames).length > 0) {
            params.ExpressionAttributeNames = expressionAttributeNames;
        }

        const command = new QueryCommand(params);
        const result = await this.docClient.send(command);
        return result.Items || [];
    }

    async queryByUser(
        tableName: string,
        user_id: string
    ): Promise<DynamoDBItem[]> {
        const params: QueryCommandInput = {
            TableName: tableName,
            KeyConditionExpression: "user_id = :uid",
            ExpressionAttributeValues: { ":uid": user_id }
        };

        const command = new QueryCommand(params);
        const result = await this.docClient.send(command);
        return result.Items || [];
    }
}

export default DynamoDBHelper;