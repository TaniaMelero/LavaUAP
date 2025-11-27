import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Canasto from "@/models/Canasto";
import Usuario from "@/models/Usuario";
import { enviarCorreo } from "@/lib/email"; // <--- Importamos el servicio de email

// Interfaz para las prendas
interface PrendaItem {
  cantidad: number;
  tipo: string;
  noSecar?: boolean;
}

// Interfaz para los datos que se pueden actualizar en el PUT
interface IDatosActualizar {
  numeroFisico?: number;
  estado?: string;
  prendas?: PrendaItem[];
}

// 1. OBTENER CANASTOS (GET)
export async function GET(request: Request) {
  try {
    await connectDB();
    const _ = Usuario;

    const { searchParams } = new URL(request.url);
    const usuarioId = searchParams.get("usuario");
    const modoTrabajador = searchParams.get("modo");

    let query = {};
    if (modoTrabajador === "si") {
      query = {};
    } else if (usuarioId) {
      query = { usuario: usuarioId };
    } else {
      return NextResponse.json(
        { message: "Faltan parámetros" },
        { status: 400 }
      );
    }

    const canastos = await Canasto.find(query)
      .populate("usuario", "nombre email numeroAlumno") // Traemos también el número de alumno
      .sort({ createdAt: -1 });

    return NextResponse.json({ canastos }, { status: 200 });
  } catch (error) {
    console.error("Error GET:", error);
    return NextResponse.json(
      { message: "Error al obtener canastos" },
      { status: 500 }
    );
  }
}

// 2. CREAR CANASTO (POST)
export async function POST(request: Request) {
  try {
    await connectDB();
    const body = await request.json();

    if (!body.usuario || !body.prendas || body.prendas.length === 0) {
      return NextResponse.json({ message: "Faltan datos." }, { status: 400 });
    }

    const canastosActivos = await Canasto.countDocuments({
      usuario: body.usuario,
      estado: { $ne: "entregado" },
    });

    if (canastosActivos >= 2) {
      return NextResponse.json(
        {
          message:
            "Ya tienes 2 canastos activos. Debes esperar a retirar uno para crear otro.",
        },
        { status: 400 }
      );
    }

    const listaPrendas: PrendaItem[] = body.prendas;

    const totalPrendas = listaPrendas.reduce(
      (acc: number, item: PrendaItem) => {
        return item.tipo === "Ropa Interior" ? acc : acc + item.cantidad;
      },
      0
    );

    if (totalPrendas < 15) {
      return NextResponse.json(
        { message: `Mínimo 15 prendas. Llevas ${totalPrendas}.` },
        { status: 400 }
      );
    }
    if (totalPrendas > 30) {
      return NextResponse.json(
        { message: "Excediste el límite de 30 prendas." },
        { status: 400 }
      );
    }

    const nuevoCanasto = new Canasto({
      usuario: body.usuario,
      prendas: body.prendas,
      observaciones: body.observaciones || "",
      estado: "registrado",
    });

    await nuevoCanasto.save();

    return NextResponse.json(
      { message: "Canasto creado con éxito", canasto: nuevoCanasto },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error POST:", error);
    return NextResponse.json({ message: "Error interno" }, { status: 500 });
  }
}

// 3. ACTUALIZAR CANASTO (PUT) - CON MAIL
export async function PUT(request: Request) {
  try {
    await connectDB();
    const body = await request.json();

    if (!body.id) {
      return NextResponse.json(
        { message: "Falta ID del canasto" },
        { status: 400 }
      );
    }

    const updateData: IDatosActualizar = {};

    if (body.numeroFisico) updateData.numeroFisico = body.numeroFisico;
    if (body.estado) updateData.estado = body.estado;
    if (body.prendas) updateData.prendas = body.prendas;

    // Actualizamos y traemos datos del usuario (para el email)
    const canastoActualizado = await Canasto.findByIdAndUpdate(
      body.id,
      updateData,
      { new: true }
    ).populate("usuario"); // Necesitamos poblar el usuario para leer su email

    // --- LOGICA DE NOTIFICACIÓN ---
    if (
      body.estado === "listo" &&
      canastoActualizado &&
      canastoActualizado.usuario
    ) {
      const u = canastoActualizado.usuario;
      if (u.email) {
        await enviarCorreo(
          u.email,
          u.nombre,
          "¡Tu ropa está lista! 🧺 - LavaUAP",
          `Hola ${u.nombre},<br><br>
                   Tu canasto <b>#${canastoActualizado.numeroFisico}</b> ya ha sido lavado y está listo para retirar.<br>
                   Por favor pasa por el lavadero con tu identificación.<br><br>
                   <i>Sistema Automático LavaUAP</i>`
        );
      }
    }
    // ------------------------------

    return NextResponse.json(
      { message: "Actualizado", canasto: canastoActualizado },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error PUT:", error);
    return NextResponse.json({ message: "Error interno" }, { status: 500 });
  }
}

// 4. ELIMINAR CANASTO (DELETE)
export async function DELETE(request: Request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) return NextResponse.json({ message: "Falta ID" }, { status: 400 });

    await Canasto.findByIdAndDelete(id);

    return NextResponse.json({ message: "Canasto eliminado" }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ message: "Error interno" }, { status: 500 });
  }
}
