function nextTransactionCode(db) {
  const year = new Date().getFullYear();
  const { count } = db
    .prepare("SELECT COUNT(*) AS count FROM transactions WHERE transaction_code LIKE ?")
    .get(`TXN-${year}-%`);
  return `TXN-${year}-${String(count + 1).padStart(6, '0')}`;
}

module.exports = { nextTransactionCode };
