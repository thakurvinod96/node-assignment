
module.exports = function (req, res, next) {
  const tzHeader = req.headers['x-timezone-offset']; 

  let offset = 0;
  if (tzHeader !== undefined) {
    const parsed = parseFloat(tzHeader);
    if (!Number.isNaN(parsed)) {
      offset = parsed;
    }
  }

  req.timezoneOffset = offset;
  next();
};
