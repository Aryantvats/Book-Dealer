import mongoose from "mongoose";

const bookSchema = mongoose.Schema(
    {
     title: {
        type: String,
        required: true,
     },
     author: {
        type: String,
        required: true,
     },
     publishYear: {
        type: Number,
        required: true,
     },
     price: {
        type: Number,
        required: false,
        default: 0,
     },
     genre: {
        type: String,
        required: false,
        default: 'General',
     },
     rating: {
        type: Number,
        required: false,
        default: 0,
        min: 0,
        max: 5,
     },
     description: {
        type: String,
        required: false,
        default: '',
     },
     coverImage: {
        type: String,
        required: false,
        default: '',
     },
},
{
    timestamps: true,
});

export const Book = mongoose.model('Book',bookSchema);