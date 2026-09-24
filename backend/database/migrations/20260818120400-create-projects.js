'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('projects', {
      id: {
        type: Sequelize.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: Sequelize.literal('gen_random_uuid()'),
      },
      title: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      initial_requirement: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      status: {
        type: Sequelize.ENUM(
          'draft',
          'discovering',
          'discovery_completed',
          'generating',
          'completed',
          'failed',
        ),
        allowNull: false,
        defaultValue: 'discovering',
      },
      provider_used: {
        type: Sequelize.STRING,
        allowNull: false,
        defaultValue: 'openai',
      },
      model_used: {
        type: Sequelize.STRING,
        allowNull: false,
        defaultValue: 'gpt-4o-mini',
      },
      requirement_state: {
        type: Sequelize.JSONB,
        allowNull: false,
        defaultValue: {},
      },
      discovery_progress: {
        type: Sequelize.JSONB,
        allowNull: false,
        defaultValue: {},
      },
      chat_history: {
        type: Sequelize.JSONB,
        allowNull: false,
        defaultValue: [],
      },
      artifacts: {
        type: Sequelize.JSONB,
        allowNull: false,
        defaultValue: {},
      },
      // AI TOKEN USAGE (disabled): per-project credit/token spend summary
      // credit_usage: {
      //   type: Sequelize.JSONB,
      //   allowNull: true,
      // },
      organization_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'organizations', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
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

    await queryInterface.addIndex('projects', ['organization_id'], {
      name: 'projects_organization_id_idx',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('projects');
    await queryInterface.sequelize.query(
      'DROP TYPE IF EXISTS "enum_projects_status";',
    );
  },
};
