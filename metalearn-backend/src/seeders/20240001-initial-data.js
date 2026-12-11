'use strict';
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

module.exports = {
  async up(queryInterface, Sequelize) {
    // ── Categories ──────────────────────────────────────────────────
    const categoryIds = {
      webDev: uuidv4(),
      dataScience: uuidv4(),
      business: uuidv4(),
      design: uuidv4(),
      marketing: uuidv4(),
      photography: uuidv4(),
    };

    await queryInterface.bulkInsert('categories', [
      { id: categoryIds.webDev, name: 'Web Development', icon: '💻', color: 'from-blue-500 to-cyan-500', courseCount: 0, createdAt: new Date(), updatedAt: new Date() },
      { id: categoryIds.dataScience, name: 'Data Science', icon: '📊', color: 'from-purple-500 to-pink-500', courseCount: 0, createdAt: new Date(), updatedAt: new Date() },
      { id: categoryIds.business, name: 'Business', icon: '💼', color: 'from-orange-500 to-red-500', courseCount: 0, createdAt: new Date(), updatedAt: new Date() },
      { id: categoryIds.design, name: 'Design', icon: '🎨', color: 'from-green-500 to-emerald-500', courseCount: 0, createdAt: new Date(), updatedAt: new Date() },
      { id: categoryIds.marketing, name: 'Marketing', icon: '📈', color: 'from-yellow-500 to-orange-500', courseCount: 0, createdAt: new Date(), updatedAt: new Date() },
      { id: categoryIds.photography, name: 'Photography', icon: '📷', color: 'from-indigo-500 to-purple-500', courseCount: 0, createdAt: new Date(), updatedAt: new Date() },
    ]);

    // ── Users ───────────────────────────────────────────────────────
    const hashedPassword = await bcrypt.hash('password123', 12);

    const userIds = {
      instructor1: uuidv4(),
      instructor2: uuidv4(),
      instructor3: uuidv4(),
      student1: uuidv4(),
      student2: uuidv4(),
    };

    await queryInterface.bulkInsert('users', [
      {
        id: userIds.instructor1,
        email: 'angela@metalearn.com',
        password: hashedPassword,
        firstName: 'Angela',
        lastName: 'Yu',
        role: 'instructor',
        bio: 'Lead instructor at the London App Brewery. I have helped over 100,000 students learn to code.',
        avatar: 'https://i.pravatar.cc/150?img=1',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: userIds.instructor2,
        email: 'kirill@metalearn.com',
        password: hashedPassword,
        firstName: 'Kirill',
        lastName: 'Eremenko',
        role: 'instructor',
        bio: 'Data Scientist and Machine Learning expert with 10+ years of experience.',
        avatar: 'https://i.pravatar.cc/150?img=3',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: userIds.instructor3,
        email: 'daniel@metalearn.com',
        password: hashedPassword,
        firstName: 'Daniel',
        lastName: 'Scott',
        role: 'instructor',
        bio: 'Adobe Certified Instructor and award-winning designer.',
        avatar: 'https://i.pravatar.cc/150?img=5',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: userIds.student1,
        email: 'student@metalearn.com',
        password: hashedPassword,
        firstName: 'John',
        lastName: 'Doe',
        role: 'user',
        avatar: 'https://i.pravatar.cc/150?img=7',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: userIds.student2,
        email: 'jane@metalearn.com',
        password: hashedPassword,
        firstName: 'Jane',
        lastName: 'Smith',
        role: 'user',
        avatar: 'https://i.pravatar.cc/150?img=9',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);

    // ── Courses ─────────────────────────────────────────────────────
    const courseIds = {
      webBootcamp: uuidv4(),
      mlAZ: uuidv4(),
      uiux: uuidv4(),
      digitalMarketing: uuidv4(),
    };

    await queryInterface.bulkInsert('courses', [
      {
        id: courseIds.webBootcamp,
        title: 'Complete Web Development Bootcamp',
        description: 'Become a full-stack web developer with just one course. HTML, CSS, Javascript, Node, React, PostgreSQL, Web3 and DApps.',
        shortDescription: 'The only course you need to learn web development - HTML, CSS, JS, Node, React & more!',
        instructorId: userIds.instructor1,
        categoryId: categoryIds.webDev,
        price: 89.99,
        thumbnail: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800&q=80',
        level: 'Beginner',
        duration: '52 hours',
        totalLessons: 374,
        totalStudents: 125000,
        rating: 4.8,
        totalRatings: 45231,
        status: 'published',
        tags: ['{"html","css","javascript","react","nodejs"}'],
        whatYouLearn: '{"Build 16 web development projects","Learn latest technologies","Build fully-fledged websites","Master frontend & backend"}',
        requirements: '{"No programming experience needed","A computer with internet access"}',
        language: 'English',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: courseIds.mlAZ,
        title: 'Machine Learning A-Z™: AI, Python & R',
        description: 'Learn to create Machine Learning Algorithms in Python and R from two Data Science experts.',
        shortDescription: 'Hands-On Python & R In Data Science - Learn ML algorithms from scratch.',
        instructorId: userIds.instructor2,
        categoryId: categoryIds.dataScience,
        price: 99.99,
        thumbnail: 'https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=800&q=80',
        level: 'Intermediate',
        duration: '44 hours',
        totalLessons: 294,
        totalStudents: 98000,
        rating: 4.7,
        totalRatings: 32100,
        status: 'published',
        tags: '{"machine learning","python","r","data science","ai"}',
        whatYouLearn: '{"Master ML algorithms","Handle specific tasks","Build intuition","Code in Python & R"}',
        requirements: '{"High school mathematics","Basic Python knowledge helpful"}',
        language: 'English',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: courseIds.uiux,
        title: 'UI/UX Design Specialization',
        description: 'Become a UI/UX Designer. Learn Figma, Adobe XD, wireframing, prototyping and design thinking.',
        shortDescription: 'Master UI/UX Design with Figma. Real projects, practical skills.',
        instructorId: userIds.instructor3,
        categoryId: categoryIds.design,
        price: 79.99,
        thumbnail: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&q=80',
        level: 'All Levels',
        duration: '38 hours',
        totalLessons: 210,
        totalStudents: 87000,
        rating: 4.9,
        totalRatings: 28500,
        status: 'published',
        tags: '{"figma","ui design","ux design","prototyping","wireframing"}',
        whatYouLearn: '{"Design beautiful interfaces","Create prototypes","User research","Design systems"}',
        requirements: '{"No design experience needed","Figma free account"}',
        language: 'English',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: courseIds.digitalMarketing,
        title: 'Digital Marketing Masterclass',
        description: 'Learn digital marketing strategy, social media marketing, SEO, YouTube, email, Facebook marketing & analytics.',
        shortDescription: '23 courses in 1. Learn SEO, social media, email marketing and more.',
        instructorId: userIds.instructor1,
        categoryId: categoryIds.marketing,
        price: 69.99,
        thumbnail: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&q=80',
        level: 'Beginner',
        duration: '30 hours',
        totalLessons: 188,
        totalStudents: 156000,
        rating: 4.6,
        totalRatings: 41200,
        status: 'published',
        tags: '{"seo","social media","email marketing","google ads","analytics"}',
        whatYouLearn: '{"SEO & content marketing","Google Ads","Facebook & Instagram","Email marketing"}',
        requirements: '{"No marketing experience required","Basic computer skills"}',
        language: 'English',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);

    // Update category course counts
    await queryInterface.sequelize.query(`UPDATE categories SET "courseCount" = 2 WHERE id = '${categoryIds.webDev}'`);
    await queryInterface.sequelize.query(`UPDATE categories SET "courseCount" = 1 WHERE id = '${categoryIds.dataScience}'`);
    await queryInterface.sequelize.query(`UPDATE categories SET "courseCount" = 1 WHERE id = '${categoryIds.design}'`);
    await queryInterface.sequelize.query(`UPDATE categories SET "courseCount" = 1 WHERE id = '${categoryIds.marketing}'`);

    // ── Sample Enrollment ────────────────────────────────────────────
    await queryInterface.bulkInsert('enrollments', [
      {
        id: uuidv4(),
        userId: userIds.student1,
        courseId: courseIds.webBootcamp,
        status: 'active',
        progress: 35,
        completedLessons: '{}',
        enrolledAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        lastAccessedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: uuidv4(),
        userId: userIds.student1,
        courseId: courseIds.uiux,
        status: 'active',
        progress: 60,
        completedLessons: '{}',
        enrolledAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
        lastAccessedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('enrollments', null, {});
    await queryInterface.bulkDelete('courses', null, {});
    await queryInterface.bulkDelete('users', null, {});
    await queryInterface.bulkDelete('categories', null, {});
  },
};
