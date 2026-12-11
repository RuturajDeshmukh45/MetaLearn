import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/sequelize';

export interface SectionAttributes {
  id: string;
  courseId: string;
  title: string;
  order: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface SectionCreationAttributes extends Optional<SectionAttributes, 'id'> {}

class Section extends Model<SectionAttributes, SectionCreationAttributes> implements SectionAttributes {
  public id!: string;
  public courseId!: string;
  public title!: string;
  public order!: number;
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

Section.init(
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
    title: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    order: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
  },
  {
    sequelize,
    modelName: 'Section',
    tableName: 'sections',
    timestamps: true,
  }
);

export default Section;
