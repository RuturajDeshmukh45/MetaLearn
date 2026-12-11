import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/sequelize';

export type CourseLevel = 'Beginner' | 'Intermediate' | 'Advanced' | 'All Levels';
export type CourseStatus = 'draft' | 'published' | 'archived';

export interface CourseAttributes {
  id: string;
  title: string;
  description: string;
  shortDescription: string;
  instructorId: string;
  categoryId: string;
  price: number;
  discountPrice?: number;
  thumbnail: string;
  previewVideo?: string;
  level: CourseLevel;
  duration: string;
  totalLessons: number;
  totalStudents: number;
  rating: number;
  totalRatings: number;
  status: CourseStatus;
  tags: string[];
  whatYouLearn: string[];
  requirements: string[];
  language: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CourseCreationAttributes
  extends Optional<CourseAttributes, 'id' | 'discountPrice' | 'previewVideo' | 'totalStudents' | 'rating' | 'totalRatings' | 'totalLessons' | 'tags' | 'whatYouLearn' | 'requirements' | 'language'> {}

class Course extends Model<CourseAttributes, CourseCreationAttributes> implements CourseAttributes {
  public id!: string;
  public title!: string;
  public description!: string;
  public shortDescription!: string;
  public instructorId!: string;
  public categoryId!: string;
  public price!: number;
  public discountPrice?: number;
  public thumbnail!: string;
  public previewVideo?: string;
  public level!: CourseLevel;
  public duration!: string;
  public totalLessons!: number;
  public totalStudents!: number;
  public rating!: number;
  public totalRatings!: number;
  public status!: CourseStatus;
  public tags!: string[];
  public whatYouLearn!: string[];
  public requirements!: string[];
  public language!: string;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Course.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    title: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    shortDescription: {
      type: DataTypes.STRING(500),
      allowNull: false,
    },
    instructorId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'users', key: 'id' },
    },
    categoryId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'categories', key: 'id' },
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0,
    },
    discountPrice: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
    thumbnail: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    previewVideo: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    level: {
      type: DataTypes.ENUM('Beginner', 'Intermediate', 'Advanced', 'All Levels'),
      allowNull: false,
    },
    duration: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    totalLessons: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    totalStudents: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    rating: {
      type: DataTypes.DECIMAL(3, 2),
      defaultValue: 0,
    },
    totalRatings: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    status: {
      type: DataTypes.ENUM('draft', 'published', 'archived'),
      defaultValue: 'draft',
    },
    tags: {
      type: DataTypes.ARRAY(DataTypes.STRING),
      defaultValue: [],
    },
    whatYouLearn: {
      type: DataTypes.ARRAY(DataTypes.TEXT),
      defaultValue: [],
    },
    requirements: {
      type: DataTypes.ARRAY(DataTypes.TEXT),
      defaultValue: [],
    },
    language: {
      type: DataTypes.STRING(50),
      defaultValue: 'English',
    },
  },
  {
    sequelize,
    modelName: 'Course',
    tableName: 'courses',
    timestamps: true,
  }
);

export default Course;
