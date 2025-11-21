import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FiStar, FiChevronLeft, FiChevronRight, FiEdit } from 'react-icons/fi';
import { FaTrash } from 'react-icons/fa';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';
import Button from '../components/ui/Button';
import BookCard from '../components/ui/BookCard';
import Spinner from '../components/Spinner';
import { useSnackbar } from 'notistack';
import { API_ENDPOINTS } from '../config/api';

const BookDetailsPage = () => {
  const { id: bookId } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [isDeleting, setIsDeleting] = useState(false);
  
  // Debug: Log user object to check its structure
  useEffect(() => {
    console.log('Current user:', user);
  }, [user]);
  const { enqueueSnackbar } = useSnackbar();
  const [book, setBook] = useState(null);
  const [relatedBooks, setRelatedBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [carouselIndex, setCarouselIndex] = useState(0);

  useEffect(() => {
    const fetchBook = async () => {
      setLoading(true);
      try {
        const response = await axios.get(API_ENDPOINTS.BOOK_BY_ID(bookId));
        // New backend returns: { success: true, data: { book: {...} } }
        const bookData = response.data?.data?.book || response.data?.data || response.data;
        setBook(bookData);
        
        // Fetch related books (same genre)
        if (bookData?.category || bookData?.genre) {
          const category = bookData.category || bookData.genre;
          const allBooksResponse = await axios.get(API_ENDPOINTS.BOOKS);
          const allBooksData = allBooksResponse.data?.data?.books || allBooksResponse.data?.data || [];
          const allBooks = Array.isArray(allBooksData) ? allBooksData : [];
          const related = allBooks
            .filter((b) => b.id !== bookData.id && (b.category === category || b.genre === category))
            .slice(0, 6);
          setRelatedBooks(related);
        }
        setLoading(false);
      } catch (error) {
        console.error('Error fetching book:', error);
        setLoading(false);
      }
    };
    fetchBook();
  }, [bookId]);

  const handleAddToCart = () => {
    if (book) {
      addToCart(book);
      enqueueSnackbar('Book added to cart!', { variant: 'success' });
    }
  };

  const handleDeleteBook = async () => {
    if (window.confirm('Are you sure you want to delete this book? This action cannot be undone.')) {
      try {
        setIsDeleting(true);
        const token = localStorage.getItem('token');
        await axios.delete(`${API_ENDPOINTS.BOOKS}/${bookId}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        enqueueSnackbar('Book deleted successfully', { variant: 'success' });
        navigate('/books');
      } catch (error) {
        console.error('Error deleting book:', error);
        enqueueSnackbar(error.response?.data?.message || 'Failed to delete book', { variant: 'error' });
        setIsDeleting(false);
      }
    }
  };

  const defaultImage = 'https://via.placeholder.com/400x600?text=Book+Cover';
  const coverImage = book?.image_url || book?.coverImage || defaultImage;
  // Ensure rating is a number (MySQL DECIMAL returns as string sometimes)
  const rating = typeof book?.rating === 'number' ? book.rating : parseFloat(book?.rating) || 0;
  // Ensure price is a number
  const price = typeof book?.price === 'number' ? book.price : parseFloat(book?.price) || 0;

  const visibleRelatedBooks = relatedBooks.slice(carouselIndex, carouselIndex + 4);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <Spinner />
        </div>
        <Footer />
      </div>
    );
  }

  if (!book) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Book not found</h2>
            <Button onClick={() => navigate('/books')}>Back to Books</Button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <div className="flex-1 container mx-auto px-4 py-8">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-600 hover:text-blue-600 mb-6 transition-colors"
        >
          <FiChevronLeft className="w-5 h-5" />
          Back
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
          {/* Book Cover */}
          <div className="flex justify-center">
            <div className="relative">
              <img
                src={coverImage}
                alt={book.title}
                className="w-full max-w-md rounded-xl shadow-2xl"
                onError={(e) => {
                  e.target.src = defaultImage;
                }}
              />
              <div className="absolute -top-4 -right-4 bg-white rounded-full p-3 shadow-lg">
                <div className="flex items-center gap-1">
                  <FiStar className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                  <span className="font-bold text-gray-900">{rating.toFixed(1)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Book Details */}
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">{book.title}</h1>
            <p className="text-xl text-gray-600 mb-6">by {book.author}</p>
            
            <div className="flex items-center gap-4 mb-6">
              <div className="flex items-center gap-2">
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <FiStar
                      key={i}
                      className={`w-5 h-5 ${
                        i < Math.floor(rating)
                          ? 'text-yellow-400 fill-yellow-400'
                          : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-gray-600">({rating.toFixed(1)})</span>
              </div>
              <span className="text-gray-400">|</span>
              <span className="text-gray-600">Published: {book.publishYear}</span>
            </div>

            <div className="mb-6">
              <span className="inline-block bg-blue-100 text-blue-800 px-4 py-2 rounded-full text-sm font-semibold">
                {book.category || book.genre || 'General'}
              </span>
            </div>

            <div className="mb-8">
              <p className="text-3xl font-bold text-blue-600 mb-4">${price.toFixed(2)}</p>
              <div className="flex flex-col gap-3">
                <Button
                  onClick={handleAddToCart}
                  size="lg"
                  className="w-full md:w-auto"
                >
                  Add to Cart
                </Button>
                {(user?.role === 'admin' || user?.isAdmin) && (
                  <div className="flex flex-col sm:flex-row gap-3">
                    <Button
                      onClick={() => navigate(`/books/${bookId}/edit`)}
                      variant="outline"
                      size="lg"
                      className="w-full md:w-auto flex items-center justify-center gap-2"
                    >
                      <FiEdit />
                      Update Book
                    </Button>
                    <Button
                      onClick={handleDeleteBook}
                      variant="danger"
                      size="lg"
                      className="w-full md:w-auto flex items-center justify-center gap-2"
                      disabled={isDeleting}
                    >
                      <FaTrash />
                      {isDeleting ? 'Deleting...' : 'Delete Book'}
                    </Button>
                  </div>
                )}
              </div>
            </div>

            {/* Description */}
            <div className="border-t border-gray-200 pt-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Description</h2>
              <p className="text-gray-700 leading-relaxed">
                {book.description || 
                  `Discover the captivating world of "${book.title}" by ${book.author}. This ${book.category || book.genre || 'literary'} masterpiece${book.publishYear ? `, published in ${book.publishYear}` : ''}, offers readers an unforgettable journey through its pages. Whether you're a long-time fan or new to ${book.author}'s work, this book promises to engage, inspire, and entertain.`}
              </p>
            </div>
          </div>
        </div>

        {/* Related Books */}
        {relatedBooks.length > 0 && (
          <section className="mt-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-8">Related Books</h2>
            <div className="relative">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {visibleRelatedBooks.map((relatedBook) => {
                  const relatedBookId = relatedBook.id || relatedBook._id;
                  return <BookCard key={relatedBookId} book={relatedBook} />;
                })}
              </div>
              {relatedBooks.length > 4 && (
                <>
                  <button
                    onClick={() => setCarouselIndex(Math.max(0, carouselIndex - 1))}
                    disabled={carouselIndex === 0}
                    className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 bg-white rounded-full p-2 shadow-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    <FiChevronLeft className="w-6 h-6" />
                  </button>
                  <button
                    onClick={() => setCarouselIndex(Math.min(relatedBooks.length - 4, carouselIndex + 1))}
                    disabled={carouselIndex >= relatedBooks.length - 4}
                    className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 bg-white rounded-full p-2 shadow-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    <FiChevronRight className="w-6 h-6" />
                  </button>
                </>
              )}
            </div>
          </section>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default BookDetailsPage;

