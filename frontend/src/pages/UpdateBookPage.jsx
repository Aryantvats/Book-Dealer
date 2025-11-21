import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { FiBook, FiDollarSign, FiTag, FiStar, FiFileText, FiImage } from 'react-icons/fi';
import { useSnackbar } from 'notistack';
import { useAuth } from '../context/AuthContext';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import Spinner from '../components/Spinner';
import { API_ENDPOINTS } from '../config/api';

const UpdateBookPage = () => {
  const navigate = useNavigate();
  const { id: bookId } = useParams();
  const { enqueueSnackbar } = useSnackbar();
  const { isAuthenticated, isAdmin, token } = useAuth();
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  // Redirect if not admin
  useEffect(() => {
    if (!isAuthenticated()) {
      enqueueSnackbar('Please login to update books', { variant: 'warning' });
      navigate('/login');
    } else if (!isAdmin()) {
      enqueueSnackbar('Admin access required', { variant: 'error' });
      navigate('/');
    }
  }, [isAuthenticated, isAdmin, navigate, enqueueSnackbar]);

  const [formData, setFormData] = useState({
    title: '',
    author: '',
    publishYear: '',
    price: '',
    genre: '',
    rating: '',
    description: '',
    coverImage: '',
  });
  const [errors, setErrors] = useState({});

  const genres = [
    'Fiction',
    'Non-Fiction',
    'Science',
    'History',
    'Biography',
    'Mystery',
    'Romance',
    'Fantasy',
    'Horror',
    'Thriller',
    'General',
  ];

  // Fetch existing book data
  useEffect(() => {
    const fetchBook = async () => {
      if (!bookId) return;
      
      try {
        setInitialLoading(true);
        const response = await axios.get(API_ENDPOINTS.BOOK_BY_ID(bookId));
        const bookData = response.data?.data?.book || response.data?.data || response.data;
        
        if (bookData) {
          setFormData({
            title: bookData.title || '',
            author: bookData.author || '',
            publishYear: bookData.publishYear?.toString() || '',
            price: bookData.price?.toString() || '',
            genre: bookData.category || bookData.genre || '',
            rating: bookData.rating?.toString() || '',
            description: bookData.description || '',
            coverImage: bookData.image_url || bookData.coverImage || '',
          });
        }
      } catch (error) {
        console.error('Error fetching book:', error);
        enqueueSnackbar('Error loading book data', { variant: 'error' });
        navigate('/books');
      } finally {
        setInitialLoading(false);
      }
    };

    fetchBook();
  }, [bookId, navigate, enqueueSnackbar]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: '',
      });
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }
    if (!formData.author.trim()) {
      newErrors.author = 'Author is required';
    }
    if (!formData.publishYear) {
      newErrors.publishYear = 'Publish year is required';
    } else if (isNaN(formData.publishYear) || formData.publishYear < 1000 || formData.publishYear > new Date().getFullYear() + 1) {
      newErrors.publishYear = 'Please enter a valid year';
    }
    if (formData.price && (isNaN(formData.price) || formData.price < 0)) {
      newErrors.price = 'Please enter a valid price';
    }
    if (formData.rating && (isNaN(formData.rating) || formData.rating < 0 || formData.rating > 5)) {
      newErrors.rating = 'Rating must be between 0 and 5';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      enqueueSnackbar('Please fix the errors in the form', { variant: 'error' });
      return;
    }

    setLoading(true);
    try {
      const bookData = {
        title: formData.title.trim(),
        author: formData.author.trim(),
        publishYear: parseInt(formData.publishYear),
        ...(formData.price && { price: parseFloat(formData.price) }),
        ...(formData.genre && { category: formData.genre }), // Backend uses 'category'
        ...(formData.rating && { rating: parseFloat(formData.rating) }),
        ...(formData.description && { description: formData.description.trim() }),
        ...(formData.coverImage && { image_url: formData.coverImage.trim() }), // Backend uses 'image_url'
      };

      if (!token) {
        enqueueSnackbar('Please login to update books', { variant: 'error' });
        navigate('/login');
        return;
      }

      const response = await axios.put(API_ENDPOINTS.BOOK_BY_ID(bookId), bookData, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.data.msg === 'Book Updated successfully' || response.status === 200) {
        enqueueSnackbar('Book updated successfully!', { variant: 'success' });
        navigate(`/books/${bookId}`);
      } else {
        enqueueSnackbar(response.data.message || 'Error updating book', { variant: 'error' });
      }
    } catch (error) {
      console.error('Error updating book:', error);
      enqueueSnackbar(
        error.response?.data?.msg || 'Error updating book. Please try again.',
        { variant: 'error' }
      );
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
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

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <div className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-3xl mx-auto">
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Update Book</h1>
            <p className="text-gray-600">Edit the details to update the book information</p>
          </div>

          {loading && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg p-8">
                <Spinner />
                <p className="text-center mt-4 text-gray-700">Updating book...</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-md p-8 space-y-6">
            {/* Required Fields Section */}
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <FiBook className="w-5 h-5 text-blue-600" />
                Required Information
              </h2>
              <div className="space-y-4">
                <Input
                  label="Book Title *"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Enter book title"
                  error={errors.title}
                  required
                />

                <Input
                  label="Author *"
                  name="author"
                  value={formData.author}
                  onChange={handleChange}
                  placeholder="Enter author name"
                  error={errors.author}
                  required
                />

                <Input
                  label="Publish Year *"
                  name="publishYear"
                  type="number"
                  value={formData.publishYear}
                  onChange={handleChange}
                  placeholder="e.g., 2023"
                  error={errors.publishYear}
                  required
                />
              </div>
            </div>

            {/* Optional Fields Section */}
            <div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <FiTag className="w-5 h-5 text-green-600" />
                Additional Information (Optional)
              </h2>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="relative">
                    <FiDollarSign className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <Input
                      label="Price"
                      name="price"
                      type="number"
                      step="0.01"
                      value={formData.price}
                      onChange={handleChange}
                      placeholder="0.00"
                      className="pl-12"
                      error={errors.price}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Genre
                    </label>
                    <select
                      name="genre"
                      value={formData.genre}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                    >
                      <option value="">Select a genre</option>
                      {genres.map((genre) => (
                        <option key={genre} value={genre}>
                          {genre}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="relative">
                  <FiStar className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <Input
                    label="Rating (0-5)"
                    name="rating"
                    type="number"
                    step="0.1"
                    min="0"
                    max="5"
                    value={formData.rating}
                    onChange={handleChange}
                    placeholder="0.0"
                    className="pl-12"
                    error={errors.rating}
                  />
                </div>

                <div className="relative">
                  <FiImage className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <Input
                    label="Cover Image URL"
                    name="coverImage"
                    type="url"
                    value={formData.coverImage}
                    onChange={handleChange}
                    placeholder="https://example.com/book-cover.jpg"
                    className="pl-12"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <FiFileText className="inline w-4 h-4 mr-1" />
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Enter book description..."
                    rows="5"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 resize-none"
                  />
                </div>
              </div>
            </div>

            {/* Preview Section */}
            {formData.coverImage && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Cover Preview</h3>
                <img
                  src={formData.coverImage}
                  alt="Book cover preview"
                  className="w-32 h-48 object-cover rounded-lg border border-gray-300"
                  onError={(e) => {
                    e.target.style.display = 'none';
                  }}
                />
              </div>
            )}

            {/* Form Actions */}
            <div className="flex flex-col sm:flex-row gap-4 pt-4 border-t border-gray-200">
              <Button
                type="submit"
                size="lg"
                className="flex-1"
                disabled={loading}
              >
                {loading ? 'Updating...' : 'Update Book'}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={() => navigate(`/books/${bookId}`)}
                disabled={loading}
              >
                Cancel
              </Button>
            </div>
          </form>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default UpdateBookPage;
