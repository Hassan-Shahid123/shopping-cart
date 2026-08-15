const queries = require("../db/queries");

async function getCategories(req, res) {
  const categories = await queries.getCategories();

  res.json(categories);
}

module.exports = {
  getCategories,
};
