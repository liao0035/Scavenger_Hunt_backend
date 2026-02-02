const { Schema } = require('mongoose');

const pointSchema = new Schema(
    {
        type: {
            type: String,
            enum: ['Point'],
            required: true,
            default: 'Point',
        },
        coordinates: {
            type: [Number],
            required: true,
            validate: {
                validator: function(arr) {
                    return arr.length === 2;
                },
                message: 'Coordinates need to be an array of 2 numbers!'
            }
        },
    },
    { 
        _id: false
    }
)

module.exports = pointSchema;