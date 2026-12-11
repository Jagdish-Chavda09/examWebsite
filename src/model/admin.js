import mongoose, { Schema, model } from "mongoose";
import bcrypt from "bcrypt";
import { accessTypes, RoleType } from "../utils/enum/index.js";

const AdminSchema = new Schema({
    name: {
        type: String,
        required: [true, "Name is required"],
    },
    email: {
        type: String,
        unique: true,
        required: [true, "Email is required"],
    },
    password: {
        type: String,
        select: false,
        required: [true, "Password is required"],
        minlength: [8, "Password must be at least 8 characters long"],
    },
    role: {
        type: String,
        enum: Object.values(RoleType),
        default: "",
        required: true,
    },
    status: {
        type: Boolean,
        required: [true, "Status is required"],
        default: false,
    },
    jwtToken: {
        type: String,
    },
    accessType: {
        type: String,
        required: true,
        enum: Object.values(accessTypes),
    },
});

AdminSchema.pre("save", async function () {
    if (!this.isModified("password")) return;
    this.password = await bcrypt.hash(this.password, 12);
});

const Admin = mongoose.models.Admin || model("Admin", AdminSchema);

export default Admin;
