const { model, Schema } = require('mongoose');

const userSchema = new Schema(
    {
        name: {
            type: String,
            required: true,
        },
        googleId: {
            type: String,
            required: true,
        },
        avatar: {
            type: String,
        }
    }, {
        timestamps: true,
        toJSON: {
            transform: function (doc, ret) {
              delete ret.googleId;
              return ret;
            },
    },
    }
)

module.exports = model('User', userSchema);