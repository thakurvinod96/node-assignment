// utils/pagination.js
function paginateArray(items, page = 1, limit = 10) {
  const total = items.length;
  const totalPages = Math.ceil(total / limit) || 1;

  const currentPage = Math.max(1, Math.min(page, totalPages));
  const startIndex = (currentPage - 1) * limit;
  const endIndex = startIndex + limit;

  return {
    total,
    page: currentPage,
    limit,
    totalPages,
    data: items.slice(startIndex, endIndex)
  };
}

module.exports = { paginateArray };
