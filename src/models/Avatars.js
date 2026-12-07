import {DataTypes} from "sequelize";
import sequelize from "../db.js";
import usersCrud from "./users.js";
import { toDefaultValue } from "sequelize/lib/utils";

const Avatar = sequelize.define(
    "Avatar",
    {
        id: {
            type:DataTypes.INTEGER,
            primaryKey: true,
            autoIncrements: true, 
        },
            userId: {
                type:DataTypes.INTEGER,
                allowNull: false,
                unique: true,
                references: {
                    model: usersCrud,
                    key: "id",
                },
                onDelete: "CASCADE",
            },
            mimeType: {
                type: DataTypes.STRING(50),
                allowNull: false,
            },
            data: {
                type:DataTypes.TEXT("medium"),
                allowNull: false,
            },
            size: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            updatedAt: {
                type:DataTypes.DATE,
                allowNull: false,
                toDefaultValue: DataTypes.NOW,
            },
        },
        {
            tableName: "avatars",
            timestamps: false,
        }
);

usersCrud.hasOne(Avatar, {foreignKey: "userId", onDelete: "CASCADE"});
Avatar.belongsTo(usersCrud, {foreignKey:"userId"});

export default Avatar;

