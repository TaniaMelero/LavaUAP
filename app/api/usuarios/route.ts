import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Usuario from "@/models/Usuario";

export async function GET() {
  try {
    await connectDB();

    // Buscamos solo los que tienen rol 'alumno'
    // Seleccionamos solo id, nombre y email para no enviar contraseñas ni datos pesados
    const alumnos = await Usuario.find({ rol: "alumno" })
      .select("_id nombre email")
      .sort({ nombre: 1 }); // Ordenados alfabéticamente

    return NextResponse.json({ alumnos }, { status: 200 });
  } catch (error) {
    console.error("Error obteniendo alumnos:", error);
    return NextResponse.json({ message: "Error interno" }, { status: 500 });
  }
}
