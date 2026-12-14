// Merch tables: one time repair for databases that already have an older layout.
//
// Why this exists:
//   An earlier version of Merch created tables called merch_orders and merch_order_items
//   with different column names (id, address_line ...). "CREATE TABLE IF NOT EXISTS" skips a
//   table that already exists, so the new code then failed with "Unknown column" and the
//   checkout showed "Server error".
//
// What it does:
//   If merch_orders exists but has no order_id column, the old tables are RENAMED
//   (merch_orders_old_<time>) so no data is lost, and the schema file creates fresh tables.

// Does a column exist in the current database?
async function columnExists(connection, table, column) {
  const [rows] = await connection.query(
    `SELECT COUNT(*) AS found
     FROM information_schema.columns
     WHERE table_schema = DATABASE() AND table_name = ? AND column_name = ?`,
    [table, column]
  );
  return rows[0].found > 0;
}

// Does a table exist in the current database?
async function tableExists(connection, table) {
  const [rows] = await connection.query(
    `SELECT COUNT(*) AS found
     FROM information_schema.tables
     WHERE table_schema = DATABASE() AND table_name = ?`,
    [table]
  );
  return rows[0].found > 0;
}

export async function repairOldMerchTables(connection) {
  const hasOrders = await tableExists(connection, 'merch_orders');
  if (!hasOrders) return; // nothing to repair, the schema file will create them

  const hasNewLayout = await columnExists(connection, 'merch_orders', 'order_id');
  if (hasNewLayout) return; // already the correct layout

  const suffix = `old_${Date.now()}`;

  // Foreign key names must be unique in a database, so free the name for the new table.
  if (await tableExists(connection, 'merch_order_items')) {
    try {
      await connection.query(
        'ALTER TABLE merch_order_items DROP FOREIGN KEY fk_merch_items_order'
      );
    } catch {
      // the old table had no such key, nothing to drop
    }
    await connection.query(
      `RENAME TABLE merch_order_items TO merch_order_items_${suffix}`
    );
  }

  await connection.query(`RENAME TABLE merch_orders TO merch_orders_${suffix}`);
  console.log(`Merch: old order tables were renamed with the suffix _${suffix}.`);
}
