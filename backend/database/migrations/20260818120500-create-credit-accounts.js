'use strict';

// ============================================================================
// AI TOKEN USAGE / CREDIT ACCOUNTING - DISABLED
// ----------------------------------------------------------------------------
// The credit/token-ledger feature is switched off, so this migration no longer
// creates its table. It is kept as a registered no-op (rather than deleted) so
// already-migrated databases keep a consistent migration history, and so the
// original definition below can be restored if the feature comes back.
// ============================================================================

module.exports = {
  up: async () => {
    /* AI TOKEN USAGE (disabled) - no-op */
  },
  down: async () => {
    /* AI TOKEN USAGE (disabled) - no-op */
  },
};

// --- Original migration, preserved for restore -----------------------------
// 'use strict';
//
// /** @type {import('sequelize-cli').Migration} */
// module.exports = {
//   async up(queryInterface, Sequelize) {
//     await queryInterface.createTable('credit_accounts', {
//       id: {
//         type: Sequelize.UUID,
//         primaryKey: true,
//         allowNull: false,
//         defaultValue: Sequelize.literal('gen_random_uuid()'),
//       },
//       user_id: {
//         type: Sequelize.UUID,
//         allowNull: false,
//         unique: true,
//         references: { model: 'users', key: 'id' },
//         onUpdate: 'CASCADE',
//         onDelete: 'CASCADE',
//       },
//       total_granted: {
//         type: Sequelize.DECIMAL(12, 4),
//         allowNull: false,
//         defaultValue: 0,
//       },
//       available_balance: {
//         type: Sequelize.DECIMAL(12, 4),
//         allowNull: false,
//         defaultValue: 0,
//       },
//       total_spent: {
//         type: Sequelize.DECIMAL(12, 4),
//         allowNull: false,
//         defaultValue: 0,
//       },
//       created_at: {
//         type: Sequelize.DATE,
//         allowNull: false,
//         defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
//       },
//       updated_at: {
//         type: Sequelize.DATE,
//         allowNull: false,
//         defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
//       },
//     });
//   },
//
//   async down(queryInterface) {
//     await queryInterface.dropTable('credit_accounts');
//   },
// };
