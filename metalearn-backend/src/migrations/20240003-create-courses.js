'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('courses', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.literal('gen_random_uuid()'),
        primaryKey: true,
        allowNull: false,
      },
      title: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      shortDescription: {
        type: Sequelize.STRING(500),
        allowNull: false,
      },
      instructorId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onDelete: 'CASCADE',
      },
      categoryId: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'categories', key: 'id' },
        onDelete: 'RESTRICT',
      },
      price: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0,
      },
      discountPrice: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
      },
      thumbnail: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      previewVideo: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      level: {
        type: Sequelize.ENUM('Beginner', 'Intermediate', 'Advanced', 'All Levels'),
        allowNull: false,
      },
      duration: {
        type: Sequelize.STRING(50),
        allowNull: false,
      },
      totalLessons: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
      },
      totalStudents: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
      },
      rating: {
        type: Sequelize.DECIMAL(3, 2),
        defaultValue: 0,
      },
      totalRatings: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
      },
      status: {
        type: Sequelize.ENUM('draft', 'published', 'archived'),
        defaultValue: 'draft',
      },
      tags: {
        type: Sequelize.ARRAY(Sequelize.STRING),
        defaultValue: [],
      },
      whatYouLearn: {
        type: Sequelize.ARRAY(Sequelize.TEXT),
        defaultValue: [],
      },
      requirements: {
        type: Sequelize.ARRAY(Sequelize.TEXT),
        defaultValue: [],
      },
      language: {
        type: Sequelize.STRING(50),
        defaultValue: 'English',
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('NOW()'),
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('NOW()'),
      },
    });

    await queryInterface.addIndex('courses', ['instructorId']);
    await queryInterface.addIndex('courses', ['categoryId']);
    await queryInterface.addIndex('courses', ['status']);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('courses');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_courses_level";');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_courses_status";');
  },
};
