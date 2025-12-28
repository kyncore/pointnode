import mysql, { QueryResult, ResultSetHeader } from 'mysql2/promise';
import {getSecret} from '../util/secret_manager';
import { QueryCondition, QueryOperator } from './query.types';

export interface QueryOptions {
    sortBy?: { column: string; order?: 'ASC' | 'DESC' };
    groupBy?: string | string[];
    limit?: number;
    skip?: number; // number of rows to skip (OFFSET)
    fields?: string[]; // <-- add this line
    onDuplicate?: string; // <-- add this line
}

class Database {

    secret_value: any;
    connection: mysql.Connection;
    db: mysql.Pool | null;

    async getConfig() {


        if (process.env.LOCALDEV == 'dev') {
          return {
            DBHOST: process.env.DBHOST,
            DBUSER: process.env.DBUSER,
            DBPASSWORD: process.env.DBPASSWORD,
            DATABASE: process.env.DATABASE
          };
        }

        if(this.secret_value!=null){
            return JSON.parse(this.secret_value);
        }

        const secretName = process.env.SECRET_NAME;
        const region = process.env.REGION;

        this.secret_value = await getSecret(secretName, region);
        return JSON.parse(this.secret_value);
      }

    constructor() {
        // Note: Constructors cannot be async, so you must initialize the connection elsewhere or use a factory method.
        this.connection = null as unknown as mysql.Connection;
        this.db = null;
    }
    
    async createConnection() {
        try {
            if (!this.connection) {

                let secret_value = await this.getConfig();

           
                // Create the connection
                this.connection = await mysql.createConnection({
                    host: secret_value.DBHOST,
                    user: secret_value.DBUSER,
                    password: secret_value.DBPASSWORD,
                    database: secret_value.DATABASE,
                    connectTimeout: 10000,
                    waitForConnections: true,
                    dateStrings: true,
                    timezone: '+09:00', // Set timezone to JST
                });
                this.connection.config.queryFormat = function (query, values) {
                    if (!values) return query;
                    return query.replace(/\:(\w+)/g, (txt, key) => {
                        if (Object.prototype.hasOwnProperty.call(values, key)) {
                            return mysql.escape(values[key]);
                        }
                        return txt;
                });
            };

            }
            return this.connection;
        } catch (e) {
            console.error('Connection error:', e);
            throw e;
        }
    }

        /**
     * Insert multiple records into a table.
     * @param table - Table name
     * @param dataArray - Array of objects to insert
     * @param onDuplicate - Optional ON DUPLICATE KEY UPDATE clause
     */
    async insertMany(table: string, dataArray: Record<string, any>[], onDuplicate?: string) {
        if (!Array.isArray(dataArray) || dataArray.length === 0) {
            throw new Error('insertMany requires a non-empty array');
        }
        const columns = Object.keys(dataArray[0]);
        const placeholders = columns.map(col => `:${col}`).join(', ');
        const valuesList = dataArray.map((row, idx) => {
            // Prefix keys with idx to avoid collisions
            const obj: Record<string, any> = {};
            for (const col of columns) {
                obj[`${col}_${idx}`] = row[col];
            }
            return obj;
        });

        // Build VALUES part
        const valuesSql = valuesList.map((_, idx) => {
            return `(${columns.map(col => `:${col}_${idx}`).join(', ')})`;
        }).join(', ');

        let sql = `INSERT INTO ${table} (${columns.join(', ')}) VALUES ${valuesSql}`;
        if (onDuplicate) {
            sql += ` ON DUPLICATE KEY UPDATE ${onDuplicate}`;
        }

        // Merge all values into one object
        const mergedValues = Object.assign({}, ...valuesList);

        this.queryFormat(sql, mergedValues);
        const [result] = await this.connection.query(sql, mergedValues);
        return result;
    }

  
    async insert(table: string, data: Record<string, any>, onDuplicate?: string): Promise<number> {
        const columns = Object.keys(data);
        const placeholders = columns.map(col => `:${col}`).join(', ');
        let sql = `INSERT INTO ${table} (${columns.join(', ')}) VALUES (${placeholders})`;

        if (onDuplicate) {
            sql += ` ON DUPLICATE KEY UPDATE ${onDuplicate}`;
        }

        this.queryFormat(sql, data);
        const [result] = await this.connection.query<ResultSetHeader>(sql, data);
        return result.insertId
    }

    async count(table: string, where: QueryCondition = {}): Promise<number> {
        const { clause: whereClause, values } = this.buildWhereClause(where);
        let sql = `SELECT COUNT(*) as count FROM ${table}`;
        if (whereClause && whereClause.trim().length > 0) {
            sql += ` WHERE ${whereClause}`;
        }
        const [rows] = await this.connection.query(sql, values);
        // rows[0].count is the result
        return rows && rows[0] && typeof rows[0].count === 'number' ? rows[0].count : 0;
    }


   async update(table: string, data: Record<string, any>, where: QueryCondition) {
        const setColumns: string[] = [];
        const values: Record<string, any> = {};

        // Build SET clause with named parameters
        Object.entries(data).forEach(([key, value]) => {
            if (key === '$raw') {
                setColumns.push(value); // raw SQL, no value pushed
            } else {
                setColumns.push(`${key} = :set_${key}`);
                values[`set_${key}`] = value;
            }
        });

        // WHERE clause with named parameters
        const whereClauseObj = this.buildWhereClause(where);
        const whereConditions = whereClauseObj.clause;
        Object.assign(values, whereClauseObj.values);

        const sql = `UPDATE ${table} SET ${setColumns.join(', ')} WHERE ${whereConditions}`;
        // console.log('Generated SQL:', sql);
        // console.log('Values:', values);

        const [result] = await this.connection.query(sql, values);
        return result;
    
   }
    


    buildWhereClause(where: QueryCondition): { clause: string; values: Record<string, any> } {
    const clauses: string[] = [];
    const values: Record<string, any> = {};

    Object.entries(where).forEach(([column, condition]) => {
        if (column === '$raw') {
            clauses.push(condition as string);
            return;
        }

        if (condition && typeof condition === 'object') {
            Object.entries(condition as QueryOperator).forEach(([operator, value]) => {
                switch (operator) {
                    case '$ne':
                        clauses.push(`${column} != :${column}`);
                        values[column] = value;
                        break;
                    case '$gt':
                        clauses.push(`${column} > :${column}`);
                        values[column] = value;
                        break;
                    case '$gte':
                        clauses.push(`${column} >= :${column}`);
                        values[column] = value;
                        break;
                    case '$lt':
                        clauses.push(`${column} < :${column}`);
                        values[column] = value;
                        break;
                    case '$lte':
                        clauses.push(`${column} <= :${column}`);
                        values[column] = value;
                        break;
                    case '$in':
                        const inPlaceholders = value.map((_: any, i: number) => `:${column}_in_${i}`).join(', ');
                        clauses.push(`${column} IN (${inPlaceholders})`);
                        value.forEach((v: any, i: number) => {
                            values[`${column}_in_${i}`] = v;
                        });
                        break;
                    case '$nin':
                        const ninPlaceholders = value.map((_: any, i: number) => `:${column}_nin_${i}`).join(', ');
                        clauses.push(`${column} NOT IN (${ninPlaceholders})`);
                        value.forEach((v: any, i: number) => {
                            values[`${column}_nin_${i}`] = v;
                        });
                        break;
                    case '$between':
                        clauses.push(`${column} BETWEEN :${column}_start AND :${column}_end`);
                        values[`${column}_start`] = value[0];
                        values[`${column}_end`] = value[1];
                        break;
                    case '$raw':
                        clauses.push(value);
                        break;
                    default:
                        clauses.push(`${column} = :${column}`);
                        values[column] = condition;
                }
            });
        } else {
            clauses.push(`${column} = :${column}`);
            values[column] = condition;
        }
    });

    return {
        clause: clauses.join(' AND '),
        values
    };
    }

    async find(table: string, where: QueryCondition = {}, options?: QueryOptions) { 
        try {
            
        const { clause: whereClause, values } = this.buildWhereClause(where);
        let selectFields = '*';
        if (options?.fields && Array.isArray(options.fields) && options.fields.length > 0) {
            selectFields = options.fields.map(f => /^[a-zA-Z0-9_]+$/.test(f) ? `\`${f}\`` : f).join(', ');
        }
                    let sql = `SELECT ${selectFields} FROM ${table}`;
        if (whereClause && whereClause.trim().length > 0) {
            sql += ` WHERE ${whereClause}`;
        }
        // Add ORDER BY clause if sortBy is provided
        if (options?.sortBy) {
            const order = options.sortBy.order || 'ASC';
            sql += ` ORDER BY ${options.sortBy.column} ${order}`;
        }
        

        if (options?.groupBy) {
            if (Array.isArray(options.groupBy)) {
                sql += ` GROUP BY ${options.groupBy.map(col => `\`${col}\``).join(', ')}`;
            } else {
                sql += ` GROUP BY \`${options.groupBy}\``;
            }
        }
        // Add LIMIT and OFFSET for pagination
        if (options?.limit !== undefined && options.limit > 0) {
            sql += ` LIMIT ${options.limit}`;
            if (options.skip !== undefined && options.skip > 0) {
                sql += ` OFFSET ${options.skip}`;
            }
        } else if (options?.skip !== undefined && options.skip > 0) {
            // If skip is set but no limit, use big limit
            sql += ` LIMIT 18446744073709551615 OFFSET ${options.skip}`;
        }


        const [rows] = await this.connection.query(sql, values);
        return rows;
        } catch (error) {
            console.error('Find error:', error);
            throw error;
        }
    }


    async beginTransaction() {
        await this.connection.beginTransaction();
    }

    queryFormat(_query: any, _values: any) {
        this.connection.config.queryFormat = function (query, values) {
            if (!values) return query;

            return query.replace(/\:(\w+)/g,  (txt, key) => {
                if (values.hasOwnProperty(key)) {
                    return mysql.escape(values[key]);
                }
                return txt;
            });
        }
    }

    async query(sql: string, args?: any): Promise<QueryResult> {
        this.queryFormat(sql, args);
        console.log('mysql2 query ');
        let [rows, shema] = await this.connection.query(sql, args);
        return rows;
    }

    async commit() {
        await this.connection.commit();
    }

    async rollback(_err: any) {
        console.error('Transaction error:', _err);
        await this.connection.rollback();
    }

    async close() {
        await this.connection.end();
    }
}

export default Database;