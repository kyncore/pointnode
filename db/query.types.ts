export type QueryOperator = {
    $ne?: any;  // not equal
};

export type QueryCondition = {
    [key: string]: any | QueryOperator;
};