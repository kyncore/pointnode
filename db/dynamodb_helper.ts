import { Entity } from 'electrodb';
import { ScanCommand, GetCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import { DocumentClient } from '../dynamo-client';
import { v4 as uuidv4 } from 'uuid';

interface FilterCondition {
    field: string;
    operator: 'eq' | 'contains' | 'gt' | 'lt' | 'gte' | 'lte' | 'ne';
    value: any;
}

interface FilterGroup {
    conditions: FilterCondition[];
    logic: 'AND' | 'OR';
}

interface AdvancedScanOptions {
    filters?: FilterGroup[];
    orFilters?: { field: string; values: any[] }[]; // For IN-like queries
    limit?: number;
    cursor?: string;
}


export interface interceptorAdvancedQueryOptions {
    isUpdate: boolean;
    id?: string;
}

/**
 * Base helper class for ElectroDB entities
 * Provides common CRUD operations to avoid code duplication
 */
export class ElectroDBHelper<T = any> {
    entity: any;
    tableName: string;
    protected idField: string = 'id';
    protected createdAtField: string = 'created_at';
    protected updatedAtField: string = 'updated_at';
    protected visibleFields: string[] = [];
    protected interceptor: ((item: T | Partial<T>, options: interceptorAdvancedQueryOptions) => Promise<T | Partial<T>>) | null = null;
   

    constructor(entity: any) {
        this.entity = entity;
        this.tableName = entity.model?.table || 'unknown';
    }

    async get(key: Record<string, any>) {
        // Use raw DynamoDB GetCommand since we use simple keys without ElectroDB prefixes
        const result = await DocumentClient.send(new GetCommand({
            TableName: this.tableName,
            Key: key
        }));
         const item = result.Item || null;
        
        // Filter out deleted items (del_flg = 1)
        if (item && item.del_flg === 1) {
            return null;
        }
        
        return item;
    }

    async insert(item: Partial<T>) {
        item[this.createdAtField] = new Date().toISOString();
        item[this.updatedAtField] = new Date().toISOString();
        item[this.idField] = uuidv4();
        if (this.interceptor) {
            item = await this.interceptor(item, { isUpdate: false, id: item[this.idField] as string });
        }
        const result = await this.entity.put(item).go();
        return result.data;
    }

    async insertMany(items: T[]) {
        const promises = items.map(item => this.insert(item));
        const results = await Promise.all(promises);
        return results.map(r => r.data);
    }
 
    async update(key: Record<string, any>, updates: Partial<T>) {
        updates[this.updatedAtField] = new Date().toISOString();
         if (this.interceptor) {
            updates = await this.interceptor(updates, { isUpdate: true, id: key[this.idField] as string });
        }
        const result = await this.entity.update(key).set(updates).go();
        return result.data;
    }

    async softDelete(key: Record<string, any>) {
        const updates: any = {
            del_flg: 1,
            [this.updatedAtField]: new Date().toISOString()
        };
        const result = await this.entity.update(key).set(updates).go();
        return result.data;
    }

    async updateMany(keysOrIds: (string | Record<string, any>)[], updates: Partial<T>) {
        const timestamp = new Date().toISOString();
        updates[this.updatedAtField] = timestamp;
        
        const promises = keysOrIds.map(keyOrId => {
            // Determine if it's a simple ID or composite key object
            const key = typeof keyOrId === 'string' 
                ? { [this.idField]: keyOrId }
                : keyOrId;
            
            return this.entity.update(key).set(updates).go();
        });

        const results = await Promise.all(promises);
        return results.map(r => r.data);
    }


    async delete(key: Record<string, any>) {
        const result = await this.entity.delete(key).go();
        return result.data;
    }

    async scan(options?: { limit?: number; cursor?: string }) {
        let query = this.entity.scan;
        
        if (options?.limit) {
            query = query.pages({ limit: options.limit, cursor: options.cursor });
            const result = await query.go();
            return {
                data: result.data,
                cursor: result.cursor
            };
        }
        
        const result = await query.go();
        return result.data;
    }

    async query(key: Record<string, any>, options?: { limit?: number; cursor?: string }) {
        let query = this.entity.query.primary(key);
        
        if (options?.limit) {
            query = query.pages({ limit: options.limit, cursor: options.cursor });
            const result = await query.go();
            return {
                data: result.data,
                cursor: result.cursor
            };
        }
        
        const result = await query.go();
        return result.data;
    }

    /**
     * Advanced scan with complex filters (server-side)
     * Supports AND/OR conditions and IN-like queries
     */
    async advancedScan(options: AdvancedScanOptions) {
        const scanParams: any = {
            TableName: this.tableName,
        };

        console.log('Advanced Scan Options:', options);
        
        const filterExpressions: string[] = [];
        const expressionAttributeValues: any = {};
        const expressionAttributeNames: any = {};
        let valueCounter = 0;
        
        // Process filter groups
        if (options.filters && options.filters.length > 0) {
            options.filters.forEach(group => {
                const groupExpressions = group.conditions.map(condition => {
                    const valuePlaceholder = `:val${valueCounter++}`;
                    const fieldName = condition.field.includes('.') || this.isReservedWord(condition.field)
                        ? `#${condition.field.replace('.', '_')}`
                        : condition.field;
                    
                    if (fieldName.startsWith('#')) {
                        expressionAttributeNames[fieldName] = condition.field;
                    }
                    
                    expressionAttributeValues[valuePlaceholder] = condition.value;
                    
                    switch (condition.operator) {
                        case 'eq':
                            return `${fieldName} = ${valuePlaceholder}`;
                        case 'ne':
                            return `${fieldName} <> ${valuePlaceholder}`;
                        case 'contains':
                            return `contains(${fieldName}, ${valuePlaceholder})`;
                        case 'gt':
                            return `${fieldName} > ${valuePlaceholder}`;
                        case 'lt':
                            return `${fieldName} < ${valuePlaceholder}`;
                        case 'gte':
                            return `${fieldName} >= ${valuePlaceholder}`;
                        case 'lte':
                            return `${fieldName} <= ${valuePlaceholder}`;
                        default:
                            return `${fieldName} = ${valuePlaceholder}`;
                    }
                });
                
                if (groupExpressions.length > 0) {
                    filterExpressions.push(`(${groupExpressions.join(` ${group.logic} `)})`);
                }
            });
        }
        
        // Process OR filters (IN-like queries)
        if (options.orFilters && options.orFilters.length > 0) {
            options.orFilters.forEach(orFilter => {
                const orConditions = orFilter.values.map(val => {
                    const valuePlaceholder = `:val${valueCounter++}`;
                    expressionAttributeValues[valuePlaceholder] = val;
                    
                    const fieldName = this.isReservedWord(orFilter.field)
                        ? `#${orFilter.field}`
                        : orFilter.field;
                    
                    if (fieldName.startsWith('#')) {
                        expressionAttributeNames[fieldName] = orFilter.field;
                    }
                    
                    return `${fieldName} = ${valuePlaceholder}`;
                });
                
                if (orConditions.length > 0) {
                    filterExpressions.push(`(${orConditions.join(' OR ')})`);
                }
            });
        }
        
        // Combine all filters with AND
        if (filterExpressions.length > 0) {
            scanParams.FilterExpression = filterExpressions.join(' AND ');
            scanParams.ExpressionAttributeValues = expressionAttributeValues;
            if (Object.keys(expressionAttributeNames).length > 0) {
                scanParams.ExpressionAttributeNames = expressionAttributeNames;
            }
        }
        
        // Add cursor if provided
        if (options.cursor) {
            scanParams.ExclusiveStartKey = JSON.parse(Buffer.from(options.cursor, 'base64').toString());
        }
        
        // When limit is specified, keep scanning until we have enough matching items
        if (options.limit) {
            const items: any[] = [];
            let lastEvaluatedKey = scanParams.ExclusiveStartKey;
            
            // Set a reasonable batch size for scanning (larger than requested to account for filtering)
            scanParams.Limit = Math.max(options.limit * 3, 100);
            
            // Scan until we have limit + 1 items to know if there are more pages
            const targetItems = options.limit + 1;
            
            while (items.length < targetItems) {
                if (lastEvaluatedKey) {
                    scanParams.ExclusiveStartKey = lastEvaluatedKey;
                }
                
                const result = await DocumentClient.send(new ScanCommand(scanParams));
                const matchedItems = result.Items || [];
                
                items.push(...matchedItems);
                lastEvaluatedKey = result.LastEvaluatedKey;
                
                // If no more data to scan, we've reached the end
                if (!result.LastEvaluatedKey) {
                    break;
                }
                
                // If we have enough items (including the extra one), we can stop
                if (items.length >= targetItems) {
                    break;
                }
            }
            
            // If we got more than requested limit, there are more pages
            if (items.length > options.limit) {
                const returnedItems = items.slice(0, options.limit);
                const lastReturnedItem = returnedItems[options.limit - 1];
                const cursorKey = this.extractKey(lastReturnedItem);
                
                return {
                    data: returnedItems,
                    cursor: Buffer.from(JSON.stringify(cursorKey)).toString('base64')
                };
            }
            
            // We got exactly the limit or less, no more pages
            return {
                data: items.slice(0, options.limit),
                cursor: undefined
            };
        }
        
        // No limit - single scan
        const result = await DocumentClient.send(new ScanCommand(scanParams));
        return {
            data: result.Items || [],
            cursor: undefined
        };
    }
    
    private isReservedWord(word: string): boolean {
        const reserved = ['status', 'name', 'data', 'date', 'time', 'type', 'value'];
        return reserved.includes(word.toLowerCase());
    }
    
    /**
     * Extract the key attributes from an item based on entity's index configuration
     */
    private extractKey(item: any): Record<string, any> {
        // Get the primary key configuration from the entity
        const primaryIndex = this.entity.model?.indexes?.primary;
        if (!primaryIndex) {
            throw new Error('Cannot extract key: primary index not defined');
        }
        
        const key: Record<string, any> = {};
        
        // Extract partition key - use the field name from DynamoDB table
        if (primaryIndex.pk) {
            const pkField = primaryIndex.pk.field;
            if (pkField && item[pkField] !== undefined) {
                key[pkField] = item[pkField];
            }
        }
        
        // Extract sort key if exists - use the field name from DynamoDB table
        if (primaryIndex.sk) {
            const skField = primaryIndex.sk.field;
            if (skField && item[skField] !== undefined) {
                key[skField] = item[skField];
            }
        }
        
        return key;
    }
}