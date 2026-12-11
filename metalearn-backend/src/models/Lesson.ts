import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/sequelize';

export type LessonType = 'video' | 'article' | 'quiz';

export interface LessonAttributes {
  id: string;
  courseId: string;
  sectionId: string;
  title: string;
  type: LessonType;
  content?: string;
  videoUrl?: string;
  duration?: string;
  order: number;
  isFree: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface LessonCreationAttributes extends Optional<LessonAttributes, 'id' | 'content' | 'videoUrl' | 'duration' | 'isFree'> {}

class Lesson extends Model<LessonAttributes, LessonCreationAttributes> implements LessonAttributes {
  public id!: string;
  public courseId!: string;
  public sectionId!: string;
  public title!: string;
  public type!: LessonType;
  public content?: string;
  public videoUrl?: string;
  public duration?: string;
  public order!: number;
  public isFree!: boolean;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Lesson.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    courseId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'courses', key: 'id' },
    },
    sectionId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'sections', key: 'id' },
    },
    title: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    type: {
      type: DataTypes.ENUM('video', 'article', 'quiz'),
      allowNull: false,
      defaultValue: 'video',
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    videoUrl: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    duration: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    order: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    isFree: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
  },
  {
    sequelize,
    modelName: 'Lesson',
    tableName: 'lessons',
    timestamps: true,
  }
);

export default Lesson;
