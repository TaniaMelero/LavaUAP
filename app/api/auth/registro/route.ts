import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Usuario from "@/models/Usuario";
import bcrypt from "bcryptjs";

// CLAVE SECRETA DEL LAVADERO (Puede ser lo que quieras)
const CODIGO_TRABAJADOR = "LAVA2025";

export async function POST(request: Request) {
  try {
    await connectDB();

    const { nombre, email, password, rol, numeroAlumno, codigoAcceso } =
      await request.json();

    if (!email || !password || !nombre) {
      return NextResponse.json(
        { message: "Faltan datos obligatorios" },
        { status: 400 }
      );
    }

    // --- SEGURIDAD EXTRA PARA TRABAJADORES ---
    if (rol === "trabajador") {
      if (codigoAcceso !== CODIGO_TRABAJADOR) {
        return NextResponse.json(
          { message: "Código de acceso de personal incorrecto." },
          { status: 403 }
        );
      }
    }
    // ----------------------------------------

    const usuarioExistente = await Usuario.findOne({ email });
    if (usuarioExistente) {
      return NextResponse.json(
        { message: "El email ya está registrado" },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const nuevoUsuario = new Usuario({
      nombre,
      email,
      password: hashedPassword,
      rol: rol || "alumno",
      numeroAlumno: numeroAlumno || "",
    });

    await nuevoUsuario.save();

    return NextResponse.json(
      { message: "Usuario registrado con éxito" },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error en registro:", error);
    return NextResponse.json(
      { message: "Error al registrar usuario" },
      { status: 500 }
    );
  }
}
