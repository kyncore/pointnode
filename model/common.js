const getFields = (model, fieldString) => {
    
    if (fieldString === "*") {
        return model; 
    }

    const fields = fieldString.split(',').map(field => field.trim());
    const result = {};
    fields.forEach(field => {
        if (model.hasOwnProperty(field)) {
            result[field] = model[field];
        } else {
            throw new Error(`Field ${field} does not exist in the model`);
        }
    });
    return result;

}

module.exports = {
    getFields
};