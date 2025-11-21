import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { FiFilter, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import BookCard from '../components/ui/BookCard';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';
import Spinner from '../components/Spinner';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import { API_ENDPOINTS } from '../config/api';

const BookListingPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(parseInt(searchParams.get('page')) || 1);
  const [showFilters, setShowFilters] = useState(false);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 12,
    hasNextPage: false,
    hasPrevPage: false
  });
  
  const [filters, setFilters] = useState({
    category: searchParams.get('category') || searchParams.get('genre') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    minRating: searchParams.get('minRating') || '',
    search: searchParams.get('search') || searchParams.get('query') || '',
  });
  
  const [sortBy, setSortBy] = useState('title');
  const itemsPerPage = 12;

  // Fetch books with server-side pagination
  useEffect(() => {
    const fetchBooks = async () => {
      setLoading(true);
      try {
        // Build query parameters
        const params = new URLSearchParams();
        params.append('page', currentPage.toString());
        params.append('limit', itemsPerPage.toString());
        
        if (filters.search) {
          params.append('query', filters.search);
        }
        if (filters.category) {
          params.append('category', filters.category);
        }
        if (filters.minPrice) {
          params.append('minPrice', filters.minPrice);
        }
        if (filters.maxPrice) {
          params.append('maxPrice', filters.maxPrice);
        }

        const response = await axios.get(`${API_ENDPOINTS.BOOKS}?${params.toString()}`);
        
        if (response.data.success) {
          const booksData = response.data.data.books || [];
          const paginationData = response.data.data.pagination || {};
          
          setBooks(Array.isArray(booksData) ? booksData : []);
          setPagination({
            currentPage: paginationData.currentPage || currentPage,
            totalPages: paginationData.totalPages || 1,
            totalItems: paginationData.totalItems || 0,
            itemsPerPage: paginationData.itemsPerPage || itemsPerPage,
            hasNextPage: paginationData.hasNextPage || false,
            hasPrevPage: paginationData.hasPrevPage || false
          });

          // Update URL with current page
          const newParams = new URLSearchParams(searchParams);
          newParams.set('page', currentPage.toString());
          setSearchParams(newParams, { replace: true });
        }
        setLoading(false);
      } catch (error) {
        console.error('Error fetching books:', error);
        setLoading(false);
      }
    };
    fetchBooks();
  }, [currentPage, filters.search, filters.category, filters.minPrice, filters.maxPrice]);

  // Client-side filtering for rating (backend doesn't support this yet)
  const filteredBooks = useMemo(() => {
    let filtered = [...books];

    // Rating filter (client-side as backend doesn't support it)
    if (filters.minRating) {
      filtered = filtered.filter((book) => {
        const rating = typeof book.rating === 'number' ? book.rating : parseFloat(book.rating) || 0;
        return rating >= parseFloat(filters.minRating);
      });
    }

    // Client-side sorting
    filtered.sort((a, b) => {
      const aPrice = typeof a.price === 'number' ? a.price : parseFloat(a.price) || 0;
      const bPrice = typeof b.price === 'number' ? b.price : parseFloat(b.price) || 0;
      const aRating = typeof a.rating === 'number' ? a.rating : parseFloat(a.rating) || 0;
      const bRating = typeof b.rating === 'number' ? b.rating : parseFloat(b.rating) || 0;

      switch (sortBy) {
        case 'price-low':
          return aPrice - bPrice;
        case 'price-high':
          return bPrice - aPrice;
        case 'rating':
          return bRating - aRating;
        case 'title':
        default:
          return (a.title || '').localeCompare(b.title || '');
      }
    });

    return filtered;
  }, [books, filters.minRating, sortBy]);

  // Get unique categories from all books (you might want to fetch this separately)
  const categories = useMemo(() => {
    const cats = new Set();
    books.forEach(book => {
      if (book.category) cats.add(book.category);
      if (book.genre) cats.add(book.genre); // Support both field names
    });
    return Array.from(cats).sort();
  }, [books]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setCurrentPage(1); // Reset to first page when filters change
  };

  const clearFilters = () => {
    setFilters({
      category: '',
      minPrice: '',
      maxPrice: '',
      minRating: '',
      search: '',
    });
    setCurrentPage(1);
    setSearchParams({});
  };

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <div className="flex-1 container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row gap-8">
          {/* Filters Sidebar */}
          <aside className={`md:w-64 ${showFilters ? 'block' : 'hidden md:block'}`}>
            <div className="bg-white rounded-xl shadow-md p-6 sticky top-24">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <FiFilter className="w-5 h-5" />
                  Filters
                </h2>
                <button
                  onClick={clearFilters}
                  className="text-sm text-blue-600 hover:text-blue-800"
                >
                  Clear All
                </button>
              </div>

              <div className="space-y-6">
                <div>
                  <Input
                    label="Search"
                    value={filters.search}
                    onChange={(e) => handleFilterChange('search', e.target.value)}
                    placeholder="Search books..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category
                  </label>
                  <select
                    value={filters.category}
                    onChange={(e) => handleFilterChange('category', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">All Categories</option>
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Price Range
                  </label>
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      value={filters.minPrice}
                      onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                      placeholder="Min"
                    />
                    <Input
                      type="number"
                      value={filters.maxPrice}
                      onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                      placeholder="Max"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Minimum Rating
                  </label>
                  <select
                    value={filters.minRating}
                    onChange={(e) => handleFilterChange('minRating', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Any Rating</option>
                    <option value="4">4+ Stars</option>
                    <option value="3">3+ Stars</option>
                    <option value="2">2+ Stars</option>
                    <option value="1">1+ Stars</option>
                  </select>
                </div>
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">All Books</h1>
                <p className="text-gray-600">
                  Showing {books.length} of {pagination.totalItems} books
                  {pagination.totalPages > 1 && ` (Page ${pagination.currentPage} of ${pagination.totalPages})`}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="md:hidden p-2 border rounded-lg hover:bg-gray-50"
                >
                  <FiFilter className="w-5 h-5" />
                </button>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="title">Sort by Title</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="rating">Highest Rated</option>
                </select>
              </div>
            </div>

            {loading ? (
              <div className="flex justify-center py-12">
                <Spinner />
              </div>
            ) : filteredBooks.length > 0 ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {filteredBooks.map((book) => {
                    const bookId = book.id || book._id;
                    return <BookCard key={bookId} book={book} />;
                  })}
                </div>

                {/* Pagination */}
                {pagination.totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-8">
                    <button
                      onClick={() => handlePageChange(pagination.currentPage - 1)}
                      disabled={!pagination.hasPrevPage}
                      className="p-2 border rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      aria-label="Previous page"
                    >
                      <FiChevronLeft className="w-5 h-5" />
                    </button>
                    
                    {/* Page numbers */}
                    {[...Array(pagination.totalPages)].map((_, index) => {
                      const page = index + 1;
                      // Show first page, last page, current page, and pages around current
                      if (
                        page === 1 ||
                        page === pagination.totalPages ||
                        (page >= pagination.currentPage - 1 && page <= pagination.currentPage + 1)
                      ) {
                        return (
                          <button
                            key={page}
                            onClick={() => handlePageChange(page)}
                            className={`px-4 py-2 border rounded-lg transition-colors ${
                              pagination.currentPage === page
                                ? 'bg-blue-600 text-white border-blue-600'
                                : 'hover:bg-gray-50'
                            }`}
                          >
                            {page}
                          </button>
                        );
                      } else if (page === pagination.currentPage - 2 || page === pagination.currentPage + 2) {
                        return <span key={page} className="px-2 text-gray-400">...</span>;
                      }
                      return null;
                    })}
                    
                    <button
                      onClick={() => handlePageChange(pagination.currentPage + 1)}
                      disabled={!pagination.hasNextPage}
                      className="p-2 border rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      aria-label="Next page"
                    >
                      <FiChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-600 text-lg">No books found matching your criteria.</p>
                <Button
                  onClick={clearFilters}
                  variant="outline"
                  className="mt-4"
                >
                  Clear Filters
                </Button>
              </div>
            )}
          </main>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default BookListingPage;

