-- ============================================================================
-- MetaLearn PostgreSQL Schema & Initial Seed Data for Supabase
-- Run this entire script in: Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ── 1. Enum Types (matches Sequelize column definitions) ────────────────────
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'enum_users_role') THEN
    CREATE TYPE "enum_users_role" AS ENUM ('user', 'instructor');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'enum_courses_level') THEN
    CREATE TYPE "enum_courses_level" AS ENUM ('Beginner', 'Intermediate', 'Advanced', 'All Levels');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'enum_courses_status') THEN
    CREATE TYPE "enum_courses_status" AS ENUM ('draft', 'published', 'archived');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'enum_lessons_type') THEN
    CREATE TYPE "enum_lessons_type" AS ENUM ('video', 'article', 'quiz');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'enum_enrollments_status') THEN
    CREATE TYPE "enum_enrollments_status" AS ENUM ('active', 'completed', 'cancelled');
  END IF;
END $$;

-- ── 2. Tables ───────────────────────────────────────────────────────────────

-- Users
CREATE TABLE IF NOT EXISTS "users" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "email" VARCHAR(255) NOT NULL UNIQUE,
  "password" VARCHAR(255) NOT NULL,
  "firstName" VARCHAR(100) NOT NULL,
  "lastName" VARCHAR(100) NOT NULL,
  "role" "enum_users_role" NOT NULL DEFAULT 'user',
  "avatar" TEXT,
  "bio" TEXT,
  "isActive" BOOLEAN DEFAULT true,
  "refreshToken" TEXT,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS "users_email" ON "users" ("email");
CREATE INDEX IF NOT EXISTS "users_role" ON "users" ("role");

-- Categories
CREATE TABLE IF NOT EXISTS "categories" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "name" VARCHAR(100) NOT NULL UNIQUE,
  "icon" VARCHAR(10) NOT NULL,
  "color" VARCHAR(100) NOT NULL,
  "courseCount" INTEGER DEFAULT 0,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Courses
CREATE TABLE IF NOT EXISTS "courses" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "title" VARCHAR(255) NOT NULL,
  "description" TEXT NOT NULL,
  "shortDescription" VARCHAR(500) NOT NULL,
  "instructorId" UUID NOT NULL REFERENCES "users" ("id") ON DELETE CASCADE,
  "categoryId" UUID NOT NULL REFERENCES "categories" ("id") ON DELETE RESTRICT,
  "price" DECIMAL(10, 2) NOT NULL DEFAULT 0,
  "discountPrice" DECIMAL(10, 2),
  "thumbnail" TEXT NOT NULL,
  "previewVideo" TEXT,
  "level" "enum_courses_level" NOT NULL,
  "duration" VARCHAR(50) NOT NULL,
  "totalLessons" INTEGER DEFAULT 0,
  "totalStudents" INTEGER DEFAULT 0,
  "rating" DECIMAL(3, 2) DEFAULT 0,
  "totalRatings" INTEGER DEFAULT 0,
  "status" "enum_courses_status" DEFAULT 'draft',
  "tags" VARCHAR(255)[] DEFAULT ARRAY[]::VARCHAR(255)[],
  "whatYouLearn" TEXT[] DEFAULT ARRAY[]::TEXT[],
  "requirements" TEXT[] DEFAULT ARRAY[]::TEXT[],
  "language" VARCHAR(50) DEFAULT 'English',
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS "courses_instructor_id" ON "courses" ("instructorId");
CREATE INDEX IF NOT EXISTS "courses_category_id" ON "courses" ("categoryId");
CREATE INDEX IF NOT EXISTS "courses_status" ON "courses" ("status");

-- Sections
CREATE TABLE IF NOT EXISTS "sections" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "courseId" UUID NOT NULL REFERENCES "courses" ("id") ON DELETE CASCADE,
  "title" VARCHAR(255) NOT NULL,
  "order" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMPTZ DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ DEFAULT NOW()
);

-- Lessons
CREATE TABLE IF NOT EXISTS "lessons" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "courseId" UUID NOT NULL REFERENCES "courses" ("id") ON DELETE CASCADE,
  "sectionId" UUID NOT NULL REFERENCES "sections" ("id") ON DELETE CASCADE,
  "title" VARCHAR(255) NOT NULL,
  "type" "enum_lessons_type" DEFAULT 'video',
  "content" TEXT,
  "videoUrl" TEXT,
  "duration" VARCHAR(20),
  "order" INTEGER DEFAULT 0,
  "isFree" BOOLEAN DEFAULT false,
  "createdAt" TIMESTAMPTZ DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ DEFAULT NOW()
);

-- Enrollments
CREATE TABLE IF NOT EXISTS "enrollments" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "userId" UUID NOT NULL REFERENCES "users" ("id") ON DELETE CASCADE,
  "courseId" UUID NOT NULL REFERENCES "courses" ("id") ON DELETE CASCADE,
  "status" "enum_enrollments_status" DEFAULT 'active',
  "progress" INTEGER DEFAULT 0,
  "completedLessons" UUID[] DEFAULT ARRAY[]::UUID[],
  "enrolledAt" TIMESTAMPTZ DEFAULT NOW(),
  "completedAt" TIMESTAMPTZ,
  "lastAccessedAt" TIMESTAMPTZ,
  "createdAt" TIMESTAMPTZ DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS "enrollments_user_id_course_id" ON "enrollments" ("userId", "courseId");

-- Reviews
CREATE TABLE IF NOT EXISTS "reviews" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "userId" UUID NOT NULL REFERENCES "users" ("id") ON DELETE CASCADE,
  "courseId" UUID NOT NULL REFERENCES "courses" ("id") ON DELETE CASCADE,
  "rating" INTEGER NOT NULL,
  "comment" TEXT,
  "createdAt" TIMESTAMPTZ DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS "reviews_user_id_course_id" ON "reviews" ("userId", "courseId");

-- Sequelize migration tracking table
CREATE TABLE IF NOT EXISTS "sequelize_meta" (
  "name" VARCHAR(255) PRIMARY KEY
);

INSERT INTO "sequelize_meta" ("name") VALUES
  ('20240001-create-users.js'),
  ('20240002-create-categories.js'),
  ('20240003-create-courses.js'),
  ('20240004-create-supporting-tables.js')
ON CONFLICT ("name") DO NOTHING;

-- ── 3. Initial Seed Data (Demo password for all seeded accounts: password123) ──

INSERT INTO "categories" ("id", "name", "icon", "color", "courseCount") VALUES
  ('11111111-1111-4111-8111-111111111101', 'Web Development', '💻', 'from-blue-500 to-cyan-500', 1),
  ('11111111-1111-4111-8111-111111111102', 'Data Science', '📊', 'from-purple-500 to-pink-500', 1),
  ('11111111-1111-4111-8111-111111111103', 'Business', '💼', 'from-orange-500 to-red-500', 0),
  ('11111111-1111-4111-8111-111111111104', 'Design', '🎨', 'from-green-500 to-emerald-500', 1),
  ('11111111-1111-4111-8111-111111111105', 'Marketing', '📈', 'from-yellow-500 to-orange-500', 1),
  ('11111111-1111-4111-8111-111111111106', 'Photography', '📷', 'from-indigo-500 to-purple-500', 0)
ON CONFLICT ("name") DO NOTHING;

INSERT INTO "users" ("id", "email", "password", "firstName", "lastName", "role", "bio", "avatar", "isActive") VALUES
  (
    '22222222-2222-4222-8222-222222222201',
    'angela@metalearn.com',
    crypt('password123', gen_salt('bf', 12)),
    'Angela',
    'Yu',
    'instructor',
    'Lead instructor at the London App Brewery. I have helped over 100,000 students learn to code.',
    'https://i.pravatar.cc/150?img=1',
    true
  ),
  (
    '22222222-2222-4222-8222-222222222202',
    'kirill@metalearn.com',
    crypt('password123', gen_salt('bf', 12)),
    'Kirill',
    'Eremenko',
    'instructor',
    'Data Scientist and Machine Learning expert with 10+ years of experience.',
    'https://i.pravatar.cc/150?img=3',
    true
  ),
  (
    '22222222-2222-4222-8222-222222222203',
    'daniel@metalearn.com',
    crypt('password123', gen_salt('bf', 12)),
    'Daniel',
    'Scott',
    'instructor',
    'Adobe Certified Instructor and award-winning designer.',
    'https://i.pravatar.cc/150?img=5',
    true
  ),
  (
    '22222222-2222-4222-8222-222222222204',
    'student@metalearn.com',
    crypt('password123', gen_salt('bf', 12)),
    'John',
    'Doe',
    'user',
    NULL,
    'https://i.pravatar.cc/150?img=7',
    true
  ),
  (
    '22222222-2222-4222-8222-222222222205',
    'jane@metalearn.com',
    crypt('password123', gen_salt('bf', 12)),
    'Jane',
    'Smith',
    'user',
    NULL,
    'https://i.pravatar.cc/150?img=9',
    true
  )
ON CONFLICT ("email") DO NOTHING;

INSERT INTO "courses" (
  "id", "title", "description", "shortDescription", "instructorId", "categoryId",
  "price", "thumbnail", "level", "duration", "totalLessons", "totalStudents",
  "rating", "totalRatings", "status", "tags", "whatYouLearn", "requirements", "language"
) VALUES
  (
    '33333333-3333-4333-8333-333333333301',
    'Complete Web Development Bootcamp',
    'Become a full-stack web developer with just one course. HTML, CSS, Javascript, Node, React, PostgreSQL, Web3 and DApps.',
    'The only course you need to learn web development - HTML, CSS, JS, Node, React & more!',
    '22222222-2222-4222-8222-222222222201',
    '11111111-1111-4111-8111-111111111101',
    89.99,
    'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800&q=80',
    'Beginner',
    '52 hours',
    374,
    125000,
    4.80,
    45231,
    'published',
    ARRAY['html','css','javascript','react','nodejs'],
    ARRAY['Build 16 web development projects','Learn latest technologies','Build fully-fledged websites','Master frontend & backend'],
    ARRAY['No programming experience needed','A computer with internet access'],
    'English'
  ),
  (
    '33333333-3333-4333-8333-333333333302',
    'Machine Learning A-Z™: AI, Python & R',
    'Learn to create Machine Learning Algorithms in Python and R from two Data Science experts.',
    'Hands-On Python & R In Data Science - Learn ML algorithms from scratch.',
    '22222222-2222-4222-8222-222222222202',
    '11111111-1111-4111-8111-111111111102',
    99.99,
    'https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=800&q=80',
    'Intermediate',
    '44 hours',
    294,
    98000,
    4.70,
    32100,
    'published',
    ARRAY['machine learning','python','r','data science','ai'],
    ARRAY['Master ML algorithms','Handle specific tasks','Build intuition','Code in Python & R'],
    ARRAY['High school mathematics','Basic Python knowledge helpful'],
    'English'
  ),
  (
    '33333333-3333-4333-8333-333333333303',
    'UI/UX Design Specialization',
    'Become a UI/UX Designer. Learn Figma, Adobe XD, wireframing, prototyping and design thinking.',
    'Master UI/UX Design with Figma. Real projects, practical skills.',
    '22222222-2222-4222-8222-222222222203',
    '11111111-1111-4111-8111-111111111104',
    79.99,
    'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&q=80',
    'All Levels',
    '38 hours',
    210,
    87000,
    4.90,
    28500,
    'published',
    ARRAY['figma','ui design','ux design','prototyping','wireframing'],
    ARRAY['Design beautiful interfaces','Create prototypes','User research','Design systems'],
    ARRAY['No design experience needed','Figma free account'],
    'English'
  ),
  (
    '33333333-3333-4333-8333-333333333304',
    'Digital Marketing Masterclass',
    'Learn digital marketing strategy, social media marketing, SEO, YouTube, email, Facebook marketing & analytics.',
    '23 courses in 1. Learn SEO, social media, email marketing and more.',
    '22222222-2222-4222-8222-222222222201',
    '11111111-1111-4111-8111-111111111105',
    69.99,
    'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&q=80',
    'Beginner',
    '30 hours',
    188,
    156000,
    4.60,
    41200,
    'published',
    ARRAY['seo','social media','email marketing','google ads','analytics'],
    ARRAY['SEO & content marketing','Google Ads','Facebook & Instagram','Email marketing'],
    ARRAY['No marketing experience required','Basic computer skills'],
    'English'
  )
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "enrollments" ("id", "userId", "courseId", "status", "progress", "completedLessons", "enrolledAt", "lastAccessedAt") VALUES
  (
    '44444444-4444-4444-8444-444444444401',
    '22222222-2222-4222-8222-222222222204',
    '33333333-3333-4333-8333-333333333301',
    'active',
    35,
    ARRAY[]::UUID[],
    NOW() - INTERVAL '30 days',
    NOW()
  ),
  (
    '44444444-4444-4444-8444-444444444402',
    '22222222-2222-4222-8222-222222222204',
    '33333333-3333-4333-8333-333333333303',
    'active',
    60,
    ARRAY[]::UUID[],
    NOW() - INTERVAL '15 days',
    NOW()
  )
ON CONFLICT ("userId", "courseId") DO NOTHING;
