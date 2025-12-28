import { currentDateTime } from '../util/util';
import Database, { QueryOptions } from '../db/mysql_common';
import { QueryCondition } from './query.types';

export class BaseModel<T extends Record<string, any>> {

    protected createTimestampFields = [];
    protected updateTimestampFields = [];


    db: Database;
    table: string;

    constructor(db: Database, table: string) {
        this.db = db;
        this.table = table;
    }


    // Private reusable timestamp setter
    private _applyTimestamps(data: Record<string, any>, fields: string[]) {
        const now = currentDateTime();
        // console.log('Applying timestamps:', {data, fields, now});
        fields.forEach(field => {
            data[field] = now;
        });
    }

    async getLastInsertId(): Promise<number | null> {
        const result = await this.db.query('SELECT LAST_INSERT_ID() AS last_id');
        if (Array.isArray(result) && result.length > 0) {
            return (result[0] as any).last_id ?? null;
        }
        return null;
    }
 

    async countByCondition(condition: QueryCondition): Promise<number> {
        return await this.db.count(this.table, condition);
    }

    create(data: T, options?: QueryOptions) {
        const insertData: Record<string, any> = { ...data };
        // Apply create timestamps
        const list = [...this.createTimestampFields, ...this.updateTimestampFields];
        this._applyTimestamps(insertData, list);
      
        if ('del_flg' in data && insertData.del_flg === undefined) {
            insertData.del_flg = 0;
        }

        console.log('Insert Data:', {insertData});
      
        return this.db.insert(this.table, insertData, options?.onDuplicate);
    }

    async updateById(id: number, data: Partial<T>) {
         // Apply update timestamps
        this._applyTimestamps(data, this.updateTimestampFields);
        const result = await this.db.update(this.table, data, { id });
        return result;
    }

    async updateByCondition(data: Partial<T>, condition: Record<string, any>) {
        this._applyTimestamps(data, this.updateTimestampFields);
        const result = await this.db.update(this.table, data, condition);
        return result;
    }

    async findByCondition(condition: QueryCondition, options?: QueryOptions): Promise<T[]> {
        const result = await this.db.find(this.table, condition, options);
        return result as T[];
    }

    async findOne (condition: QueryCondition, options?: QueryOptions): Promise<T | null> {
        const results = await this.db.find(this.table, condition, { ...options, limit: 1 });
        if (Array.isArray(results) && results.length > 0) {
            return results[0] as T;
        }
        return null;
    }

    /**
     * Insert multiple records at once.
     * @param dataArray - Array of objects to insert
     * @param options - Optional QueryOptions
     */
    async insertMany(dataArray: T[], options?: QueryOptions) {
        if (!Array.isArray(dataArray) || dataArray.length === 0) {
            throw new Error('insertMany requires a non-empty array');
        }
        // Apply timestamps and del_flg to each record
        const records = dataArray.map(data => {
            const insertData: Record<string, any> = { ...data };
            const list = [...this.createTimestampFields, ...this.updateTimestampFields];
            this._applyTimestamps(insertData,list);
            if ('del_flg' in insertData && insertData.del_flg === undefined) {
                insertData.del_flg = 0;
            }
            return insertData;
        });
        return this.db.insertMany(this.table, records, options?.onDuplicate);
    }


    /**
     * Update with raw SQL in SET clause using a single data object.
     * @param data - key/value pairs for normal values, and $raw for raw SQL (e.g. { earned_stamp_points: 10, $raw: { earned_stamp_points: 'earned_stamp_points + :amount' } })
     * @param condition - WHERE clause object (can include $raw)
     */
    async updateRawByCondition(
        data: Record<string, any>,
        condition: Record<string, any>
    ) {
        // Build SET clause
        const setClauses: string[] = [];
        const values: Record<string, any> = {};

        // Handle raw SQL in SET
        if (data.$raw && typeof data.$raw === 'object') {
            Object.entries(data.$raw).forEach(([key, rawSql]) => {
                setClauses.push(`${key} = ${rawSql}`);
            });
        }

        // Handle normal values
        Object.entries(data).forEach(([key, value]) => {
            if (key !== '$raw') {
                setClauses.push(`${key} = :set_${key}`);
                values[`set_${key}`] = value;
            }
        });

        // Build WHERE clause
        const whereClauseObj = this.db.buildWhereClause(condition);
        const whereClause = whereClauseObj.clause;
        Object.assign(values, whereClauseObj.values);

        const sql = `UPDATE ${this.table} SET ${setClauses.join(', ')} WHERE ${whereClause}`;
        // console.log('Generated SQL:', sql);
        // console.log('Values:', values);

        const result = await this.db.query(sql, values);
        return result;
    }

    close() {
        this.db.close();
    }
}