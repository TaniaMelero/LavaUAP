import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Canasto from "@/models/Canasto";

// Configuración del lavadero
const RANGO_INICIO = 101;
const RANGO_FIN = 150;

// Interfaz para evitar el error de 'any'
interface ICanastoOcupado {
  numeroFisico: number;
}

export async function GET() {
  try {
    await connectDB();

    // 1. Buscamos los canastos ocupados
    const canastosOcupados = await Canasto.find({
      estado: { $in: ["en proceso", "listo"] },
      numeroFisico: { $ne: null },
    }).select("numeroFisico");

    // 2. Extraemos los números (Aquí estaba el error, ahora usamos la interfaz)
    const numerosOcupados = canastosOcupados.map(
      (c: ICanastoOcupado) => c.numeroFisico
    );

    // 3. Generamos la lista total
    const todosLosNumeros = [];
    for (let i = RANGO_INICIO; i <= RANGO_FIN; i++) {
      todosLosNumeros.push(i);
    }

    // 4. Filtramos los disponibles
    const disponibles = todosLosNumeros.filter(
      (n) => !numerosOcupados.includes(n)
    );

    return NextResponse.json(
      {
        total: todosLosNumeros.length,
        ocupados: numerosOcupados.length,
        libres: disponibles.length,
        listaDisponibles: disponibles,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { message: "Error al calcular inventario" },
      { status: 500 }
    );
  }
}
