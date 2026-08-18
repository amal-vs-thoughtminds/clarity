'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('organizations', {
      id: {
        type: Sequelize.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: Sequelize.literal('gen_random_uuid()'),
      },
      name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      website_url: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      domain: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      industry: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      size: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      tech_stack: {
        type: Sequelize.JSONB,
        allowNull: false,
        defaultValue: [],
      },
      primary_cloud: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      strategic_goals: {
        type: Sequelize.JSONB,
        allowNull: false,
        defaultValue: [],
      },
      compliance_standards: {
        type: Sequelize.JSONB,
        allowNull: false,
        defaultValue: [],
      },
      data_maturity: {
        type: Sequelize.ENUM('Emerging', 'Scaling', 'Enterprise Advanced'),
        allowNull: true,
      },
      summary: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      created_by_user_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'RESTRICT',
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
  },

  async down(queryInterface) {
    await queryInterface.dropTable('organizations');
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_organizations_data_maturity";',
    );
  },
};
