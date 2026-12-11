import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/sequelize';

export type EnrollmentStatus = 'active' | 'completed' | 'cancelled';

export interface EnrollmentAttributes {
  id: string;
  userId: string;
  courseId: string;
  status: EnrollmentStatus;
  progress: number;
  completedLessons: string[];
  enrolledAt: Date;
  completedAt?: Date;
  lastAccessedAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface EnrollmentCreationAttributes
  extends Optional<EnrollmentAttributes, 'id' | 'status' | 'progress' | 'completedLessons' | 'completedAt' | 'lastAccessedAt'> {}

class Enrollment extends Model<EnrollmentAttributes, EnrollmentCreationAttributes> implements EnrollmentAttributes {
  public id!: string;
  public userId!: string;
  public courseId!: string;
  public status!: EnrollmentStatus;
  public progress!: number;
  public completedLessons!: string[];
  public enrolledAt!: Date;
  public completedAt?: Date;
  public lastAccessedAt?: Date;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Enrollment.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'users', key: 'id' },
    },
    courseId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'courses', key: 'id' },
    },
    status: {
      type: DataTypes.ENUM('active', 'completed', 'cancelled'),
      defaultValue: 'active',
    },
    progress: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      validate: { min: 0, max: 100 },
    },
    completedLessons: {
      type: DataTypes.ARRAY(DataTypes.UUID),
      defaultValue: [],
    },
    enrolledAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    completedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    lastAccessedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'Enrollment',
    tableName: 'enrollments',
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ['userId', 'courseId'],
      },
    ],
  }
);

export default Enrollment;
