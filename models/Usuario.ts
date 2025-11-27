import mongoose from "mongoose";

const UsuarioSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: [true, "El nombre completo es obligatorio"],
      minLength: [3, "El nombre debe tener al menos 3 caracteres"],
    },
    email: {
      type: String,
      unique: true,
      required: [true, "El email es obligatorio"],
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        "Por favor ingresa un email válido",
      ],
    },
    numeroAlumno: {
      type: String,
      default: "",
    },
    password: {
      type: String,
      required: [true, "La contraseña es obligatoria"],
      select: false,
    },
    rol: {
      type: String,
      enum: ["alumno", "trabajador", "admin"],
      default: "alumno",
    },
  },
  { timestamps: true }
);

const Usuario =
  mongoose.models.Usuario || mongoose.model("Usuario", UsuarioSchema);
export default Usuario;
