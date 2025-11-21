import Cart from '../models/Cart.js';
import Book from '../models/Book.js';

// Add item to cart
export const addToCart = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { book_id, quantity = 1 } = req.body;

    // Check if book exists
    const book = await Book.findByPk(book_id);
    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Book not found'
      });
    }

    // Check if item already exists in cart
    const existingCartItem = await Cart.findOne({
      where: { user_id: userId, book_id }
    });

    let cartItem;
    if (existingCartItem) {
      // Update quantity
      existingCartItem.quantity += quantity;
      await existingCartItem.save();
      cartItem = existingCartItem;
    } else {
      // Create new cart item
      cartItem = await Cart.create({
        user_id: userId,
        book_id,
        quantity
      });
    }

    // Fetch cart item with book details
    const cartItemWithBook = await Cart.findByPk(cartItem.id, {
      include: [{
        model: Book,
        as: 'book',
        attributes: ['id', 'title', 'author', 'price', 'image_url', 'category']
      }]
    });

    res.status(201).json({
      success: true,
      message: 'Item added to cart successfully',
      data: { cartItem: cartItemWithBook }
    });
  } catch (error) {
    next(error);
  }
};

// Get user's cart
export const getCart = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const cartItems = await Cart.findAll({
      where: { user_id: userId },
      include: [{
        model: Book,
        as: 'book',
        attributes: ['id', 'title', 'author', 'price', 'image_url', 'category', 'rating']
      }],
      order: [['id', 'DESC']]
    });

    // Calculate total
    let total = 0;
    const itemsWithSubtotal = cartItems.map(item => {
      const subtotal = parseFloat(item.book.price) * item.quantity;
      total += subtotal;
      return {
        id: item.id,
        book: item.book,
        quantity: item.quantity,
        subtotal: subtotal.toFixed(2)
      };
    });

    res.json({
      success: true,
      data: {
        items: itemsWithSubtotal,
        total: total.toFixed(2),
        itemCount: cartItems.length
      }
    });
  } catch (error) {
    next(error);
  }
};

// Update cart item quantity
export const updateCartItem = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { cartId } = req.params;
    const { quantity } = req.body;

    const cartItem = await Cart.findOne({
      where: { id: cartId, user_id: userId }
    });

    if (!cartItem) {
      return res.status(404).json({
        success: false,
        message: 'Cart item not found'
      });
    }

    cartItem.quantity = quantity;
    await cartItem.save();

    // Fetch updated cart item with book details
    const updatedCartItem = await Cart.findByPk(cartItem.id, {
      include: [{
        model: Book,
        as: 'book',
        attributes: ['id', 'title', 'author', 'price', 'image_url']
      }]
    });

    res.json({
      success: true,
      message: 'Cart item updated successfully',
      data: { cartItem: updatedCartItem }
    });
  } catch (error) {
    next(error);
  }
};

// Remove item from cart
export const removeFromCart = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { cartId } = req.params;

    const cartItem = await Cart.findOne({
      where: { id: cartId, user_id: userId }
    });

    if (!cartItem) {
      return res.status(404).json({
        success: false,
        message: 'Cart item not found'
      });
    }

    await cartItem.destroy();

    res.json({
      success: true,
      message: 'Item removed from cart successfully'
    });
  } catch (error) {
    next(error);
  }
};

