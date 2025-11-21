import { Op } from 'sequelize';
import Book from '../models/Book.js';

// Get all books with pagination, search, and filters
export const getAllBooks = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const offset = (page - 1) * limit;
    const searchQuery = req.query.query || '';
    const category = req.query.category || '';
    const minPrice = parseFloat(req.query.minPrice) || 0;
    const maxPrice = parseFloat(req.query.maxPrice) || Infinity;

    // Build where clause
    const where = {};
    
    if (searchQuery) {
      where[Op.or] = [
        { title: { [Op.like]: `%${searchQuery}%` } },
        { author: { [Op.like]: `%${searchQuery}%` } }
      ];
    }

    if (category) {
      where.category = category;
    }

    if (minPrice > 0 || maxPrice < Infinity) {
      where.price = {
        [Op.gte]: minPrice,
        ...(maxPrice < Infinity && { [Op.lte]: maxPrice })
      };
    }

    // Get books with pagination
    const { count, rows: books } = await Book.findAndCountAll({
      where,
      limit,
      offset,
      order: [['created_at', 'DESC']]
    });

    const totalPages = Math.ceil(count / limit);

    res.json({
      success: true,
      data: {
        books,
        pagination: {
          currentPage: page,
          totalPages,
          totalItems: count,
          itemsPerPage: limit,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get single book by ID
export const getBookById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const book = await Book.findByPk(id);

    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Book not found'
      });
    }

    res.json({
      success: true,
      data: { book }
    });
  } catch (error) {
    next(error);
  }
};

// Get books by category
export const getBooksByCategory = async (req, res, next) => {
  try {
    const { name } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const offset = (page - 1) * limit;

    const { count, rows: books } = await Book.findAndCountAll({
      where: { category: name },
      limit,
      offset,
      order: [['created_at', 'DESC']]
    });

    const totalPages = Math.ceil(count / limit);

    res.json({
      success: true,
      data: {
        books,
        category: name,
        pagination: {
          currentPage: page,
          totalPages,
          totalItems: count,
          itemsPerPage: limit
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// Search books
export const searchBooks = async (req, res, next) => {
  try {
    const query = req.query.query || '';
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const offset = (page - 1) * limit;

    if (!query) {
      return res.status(400).json({
        success: false,
        message: 'Search query is required'
      });
    }

    const { count, rows: books } = await Book.findAndCountAll({
      where: {
        [Op.or]: [
          { title: { [Op.like]: `%${query}%` } },
          { author: { [Op.like]: `%${query}%` } },
          { description: { [Op.like]: `%${query}%` } }
        ]
      },
      limit,
      offset,
      order: [['created_at', 'DESC']]
    });

    const totalPages = Math.ceil(count / limit);

    res.json({
      success: true,
      data: {
        books,
        query,
        pagination: {
          currentPage: page,
          totalPages,
          totalItems: count,
          itemsPerPage: limit
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// Create new book (Admin only)
export const createBook = async (req, res, next) => {
  try {
    const bookData = {
      title: req.body.title,
      author: req.body.author,
      price: req.body.price || 0,
      description: req.body.description || null,
      category: req.body.category || 'General',
      image_url: req.body.image_url || null,
      rating: req.body.rating || 0,
      publishYear: req.body.publishYear || null
    };

    const book = await Book.create(bookData);

    res.status(201).json({
      success: true,
      message: 'Book created successfully',
      data: { book }
    });
  } catch (error) {
    next(error);
  }
};

// Bulk create books (Admin only)
export const bulkCreateBooks = async (req, res, next) => {
  try {
    const { books } = req.body;

    // Validate that books is an array
    if (!Array.isArray(books)) {
      return res.status(400).json({
        success: false,
        message: 'Books must be an array'
      });
    }

    if (books.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Books array cannot be empty'
      });
    }

    if (books.length > 100) {
      return res.status(400).json({
        success: false,
        message: 'Cannot create more than 100 books at once'
      });
    }

    // Validate and prepare book data
    const booksData = [];
    const errors = [];

    for (let i = 0; i < books.length; i++) {
      const book = books[i];
      
      // Validate required fields
      if (!book.title || !book.author) {
        errors.push(`Book ${i + 1}: Title and author are required`);
        continue;
      }

      booksData.push({
        title: book.title.trim(),
        author: book.author.trim(),
        price: book.price ? parseFloat(book.price) : 0,
        description: book.description ? book.description.trim() : null,
        category: book.category ? book.category.trim() : 'General',
        image_url: book.image_url ? book.image_url.trim() : null,
        rating: book.rating ? parseFloat(book.rating) : 0,
        publishYear: book.publishYear ? parseInt(book.publishYear) : null
      });
    }

    // If there are validation errors, return them
    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors
      });
    }

    // Bulk create books
    const createdBooks = await Book.bulkCreate(booksData, {
      validate: true,
      returning: true
    });

    res.status(201).json({
      success: true,
      message: `${createdBooks.length} book(s) created successfully`,
      data: {
        count: createdBooks.length,
        books: createdBooks
      }
    });
  } catch (error) {
    next(error);
  }
};

// Update book (Admin only)
export const updateBook = async (req, res, next) => {
  try {
    const { id } = req.params;

    const book = await Book.findByPk(id);
    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Book not found'
      });
    }

    const updateData = {};
    if (req.body.title) updateData.title = req.body.title;
    if (req.body.author) updateData.author = req.body.author;
    if (req.body.price !== undefined) updateData.price = req.body.price;
    if (req.body.description !== undefined) updateData.description = req.body.description;
    if (req.body.category) updateData.category = req.body.category;
    if (req.body.image_url !== undefined) updateData.image_url = req.body.image_url;
    if (req.body.rating !== undefined) updateData.rating = req.body.rating;
    if (req.body.publishYear !== undefined) updateData.publishYear = req.body.publishYear;

    await book.update(updateData);

    res.json({
      success: true,
      message: 'Book updated successfully',
      data: { book }
    });
  } catch (error) {
    next(error);
  }
};

// Delete book (Admin only)
export const deleteBook = async (req, res, next) => {
  try {
    const { id } = req.params;

    const book = await Book.findByPk(id);
    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Book not found'
      });
    }

    await book.destroy();

    res.json({
      success: true,
      message: 'Book deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

