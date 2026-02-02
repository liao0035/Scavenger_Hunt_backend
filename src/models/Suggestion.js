const { Schema } = require('mongoose');

const suggestionSchema = new Schema(
    {
        address: {
            type: String,
            required: true,
            minLength: 3,
            maxLength: 255,
        },
        date: {
            type: Date,
            required: true,
        },
        time: {
            type: String,
            required: true,
        }
    }, 
    { _id: false }
)

module.exports = suggestionSchema;