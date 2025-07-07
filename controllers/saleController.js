
const Product = require('../models/product');
const Sale = require('../models/sale');
const mongoose = require('mongoose');



const getSalesHistory = async (req, res) => {
  const { start, end } = req.query;

  try {
    let filter = {};

    if (start && end) {
      filter.timestamp = {
        $gte: new Date(start),
        $lte: new Date(end)
      };
    }

    const sales = await Sale.find(filter).populate('items.product', 'name')       // populate product name
      .populate('soldBy', 'username').sort({ timestamp: -1 });

    res.render('admin/salesHistory', { sales });
  } catch (err) {
    console.error('Error fetching sales history:', err);
    res.status(500).send('Server error');
  }
};




const getSalesAnalytics = async (req, res) => {
  const { filter = 'lastWeek' } = req.query;

  let startDate, endDate = new Date();

  if (filter === 'lastWeek') {
    startDate = new Date();
    startDate.setDate(endDate.getDate() - 7);
  } else if (filter === 'lastMonth') {
    startDate = new Date();
    startDate.setMonth(endDate.getMonth() - 1);
  } else if (filter === 'custom') {
    startDate = new Date(req.query.start);
    endDate = new Date(req.query.end);
  }

  const matchStage = {
    timestamp: { $gte: startDate, $lte: endDate }
  };

  // Most sold products aggregation
  const mostSoldProducts = await Sale.aggregate([
    { $match: matchStage },
    { $unwind: "$items" },
    {
      $group: {
        _id: "$items.product",
        totalQuantity: { $sum: "$items.quantity" }
      }
    },
    {
      $lookup: {
        from: "products",
        localField: "_id",
        foreignField: "_id",
        as: "product"
      }
    },
    { $unwind: "$product" },
    { $sort: { totalQuantity: -1 } },
    {
      $project: {
        name: "$product.name",
        totalQuantity: 1
      }
    }
  ]);

  // Total sales amount
  const totalSalesData = await Sale.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: null,
        totalAmount: { $sum: "$total" }
      }
    }
  ]);

  const totalSalesAmount = totalSalesData[0]?.totalAmount || 0;

  res.render('admin/analytics', {
    mostSoldProducts,
    totalSalesAmount,
    filter,
    start: req.query.start || '',
    end: req.query.end || ''
  });
};





module.exports = {

  getSalesHistory,
  getSalesAnalytics

};
