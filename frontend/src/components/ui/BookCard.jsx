import React from 'react';
import { Link } from 'react-router-dom';
import { FiStar } from 'react-icons/fi';
import Button from './Button';

const BookCard = ({ book }) => {
  const defaultImage = 'https://via.placeholder.com/300x400?text=Book+Cover';
  // Handle both old (_id) and new (id) format
  const bookId = book.id || book._id;
  const coverImage = book.image_url || book.coverImage || defaultImage;
  // Ensure rating is a number (MySQL might return string or decimal)
  const rating = typeof book.rating === 'number' ? book.rating : parseFloat(book.rating) || 0;
  // Ensure price is a number
  const price = typeof book.price === 'number' ? book.price : parseFloat(book.price) || 0;

  return (
    <div className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden group">
      <Link to={`/books/${bookId}`}>
        <div className="relative overflow-hidden">
          <img
            src={coverImage}
            alt={book.title}
            className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
            onError={(e) => {
              e.target.src = defaultImage;
            }}
          />
          <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-full flex items-center space-x-1">
            <FiStar className="w-4 h-4 text-yellow-400 fill-yellow-400" />
            <span className="text-sm font-semibold text-gray-800">{rating.toFixed(1)}</span>
          </div>
        </div>
      </Link>
      
        <div className="p-4">
        <Link to={`/books/${bookId}`}>
          <h3 className="font-semibold text-lg text-gray-900 mb-1 line-clamp-1 hover:text-blue-600 transition-colors">
            {book.title}
          </h3>
          <p className="text-gray-600 text-sm mb-2">by {book.author}</p>
        </Link>
        
        <div className="flex items-center justify-between mt-4">
          <span className="text-2xl font-bold text-blue-600">${parseFloat(price).toFixed(2)}</span>
          <Link to={`/books/${bookId}`}>
            <Button size="sm" variant="primary">
              View Details
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default BookCard;

