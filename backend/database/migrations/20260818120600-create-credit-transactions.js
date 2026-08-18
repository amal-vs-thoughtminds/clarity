'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('credit_transactions', {
      id: {
        type: Sequelize.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: Sequelize.literal('gen_random_uuid()'),
      },
      credit_account_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'credit_accounts', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      action_type: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      project_id: {
        type: Sequelize.UUID,
        allowNull: true,
      },
      project_title: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      amount_deducted: {
        type: Sequelize.DECIMAL(12, 4),
        allowNull: false,
        defaultValue: 0,
      },
      balance_after: {
        type: Sequelize.DECIMAL(12, 4),
        allowNull: false,
      },
      input_tokens: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      output_tokens: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      model_used: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      details: {
        type: Sequelize.TEXT,
        allowNull: false,
        defaultValue: '',
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
    });

    await queryInterface.addIndex('credit_transactions', ['credit_account_id'], {
      name: 'credit_transactions_account_id_idx',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('credit_transactions');
  },
};
