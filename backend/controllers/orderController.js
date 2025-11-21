import sequelize from '../config/database.js';
import Order from '../models/Order.js';
import OrderItem from '../models/OrderItem.js';
import Cart from '../models/Cart.js';
import Book from '../models/Book.js';

// Create order from cart
export const createOrder = async (req, res, next) => {
  const transaction = await sequelize.transaction();

  try {
    const userId = req.user.id;

    // Get all cart items for the user
    const cartItems = await Cart.findAll({
      where: { user_id: userId },
      include: [{
        model: Book,
        as: 'book',
        attributes: ['id', 'title', 'price']
      }],
      transaction
    });

    if (cartItems.length === 0) {
      await transaction.rollback();
      return res.status(400).json({
        success: false,
        message: 'Cart is empty'
      });
    }

    // Calculate total amount
    let totalAmount = 0;
    const orderItemsData = [];

    for (const cartItem of cartItems) {
      const bookPrice = parseFloat(cartItem.book.price);
      const quantity = cartItem.quantity;
      const subtotal = bookPrice * quantity;
      totalAmount += subtotal;

      orderItemsData.push({
        book_id: cartItem.book_id,
        quantity: cartItem.quantity,
        price_each: bookPrice
      });
    }

    // Create order
    const order = await Order.create({
      user_id: userId,
      total_amount: totalAmount.toFixed(2)
    }, { transaction });

    // Create order items
    const orderItems = await Promise.all(
      orderItemsData.map(itemData =>
        OrderItem.create({
          order_id: order.id,
          ...itemData
        }, { transaction })
      )
    );

    // Clear cart
    await Cart.destroy({
      where: { user_id: userId },
      transaction
    });

    // Commit transaction
    await transaction.commit();

    // Fetch order with items and book details
    const orderWithDetails = await Order.findByPk(order.id, {
      include: [{
        model: OrderItem,
        as: 'orderItems',
        include: [{
          model: Book,
          as: 'book',
          attributes: ['id', 'title', 'author', 'image_url']
        }]
      }]
    });

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: {
        order: orderWithDetails,
        totalAmount: totalAmount.toFixed(2)
      }
    });
  } catch (error) {
    await transaction.rollback();
    next(error);
  }
};

// Get user's orders
export const getMyOrders = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const orders = await Order.findAll({
      where: { user_id: userId },
      include: [{
        model: OrderItem,
        as: 'orderItems',
        include: [{
          model: Book,
          as: 'book',
          attributes: ['id', 'title', 'author', 'image_url', 'price']
        }]
      }],
      order: [['created_at', 'DESC']]
    });

    res.json({
      success: true,
      data: {
        orders,
        count: orders.length
      }
    });
  } catch (error) {
    next(error);
  }
};

