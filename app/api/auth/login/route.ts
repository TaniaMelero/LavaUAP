import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Usuario from "@/models/Usuario";
import bcrypt from "bcryptjs";

export async function POST(request: Request) {
  try {
    await connectDB();

    const { email, password } = await request.json();

    // 1. Validar que lleguen los datos
    if (!email || !password) {
      return NextResponse.json(
        { message: "Faltan datos" },
        { status: 400 }
      );
    }

    // 2. Buscar al usuario por email y PEDIR la contraseña (que estaba oculta con select: false)
    const usuario = await Usuario.findOne({ email }).select("+password");

    if (!usuario) {
      return NextResponse.json(
        { message: "Usuario no encontrado" },
        { status: 404 }
      );
    }

    // 3. Comparar la contraseña escrita con la encriptada en la BD
    const passwordCorrecta = await bcrypt.compare(password, usuario.password);

    if (!passwordCorrecta) {
      return NextResponse.json(
        { message: "Contraseña incorrecta" },
        { status: 401 }
      );
    }

    // 4. Si todo sale bien, devolvemos los datos del usuario (sin la contraseña)
    return NextResponse.json(
      { 
        message: "Login exitoso",
        usuario: {
            id: usuario._id,
            nombre: usuario.nombre,
            email: usuario.email,
            rol: usuario.rol
        }
      },
      { status: 200 }
    );

  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { message: "Error en el servidor" },
      { status: 500 }
    );
  }
}