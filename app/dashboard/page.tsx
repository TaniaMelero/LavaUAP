"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  FaTshirt,
  FaSignOutAlt,
  FaPlus,
  FaClock,
  FaBoxOpen,
  FaCheckCircle,
  FaSearch,
  FaClipboardCheck,
  FaTrash,
  FaEye,
  FaTimes,
  FaEdit,
  FaSave,
  FaListUl,
} from "react-icons/fa";

// ✅ CATÁLOGO SIN MEDIOS DE COMUNICACIÓN
const CATALOGO = [
  "Remera",
  "Pantalón",
  "Jean",
  "Ropa Interior",
  "Buzo",
  "Campera",
  "Sábanas",
  "Toallón",
  "Camisa",
  "Vestido",
  "Short",
];

interface Prenda {
  tipo: string;
  cantidad: number;
  noSecar?: boolean;
}

interface Usuario {
  id: string;
  nombre: string;
  email: string;
  rol: string;
}

interface Canasto {
  _id: string;
  estado: string;
  prendas: Prenda[];
  createdAt: string;
  updatedAt: string;
  numeroFisico?: number;
  usuario?: { nombre: string; email: string };
}

interface CanastoPayload {
  id: string;
  numeroFisico?: number;
  estado?: string;
  prendas?: Prenda[];
}

export default function DashboardPage() {
  const router = useRouter();
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [canastos, setCanastos] = useState<Canasto[]>([]);
  const [cargando, setCargando] = useState(true);

  const [inventario, setInventario] = useState({
    libres: 0,
    listaDisponibles: [] as number[],
  });

  const [pestanaActiva, setPestanaActiva] = useState<"recepcion" | "entrega">(
    "recepcion"
  );
  const [busqueda, setBusqueda] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [modoModal, setModoModal] = useState<"recepcion" | "entrega">(
    "recepcion"
  );

  const [modalAlumnoOpen, setModalAlumnoOpen] = useState(false);
  const [esModoEdicionAlumno, setEsModoEdicionAlumno] = useState(false);

  const [canastoSeleccionado, setCanastoSeleccionado] =
    useState<Canasto | null>(null);
  const [numeroInput, setNumeroInput] = useState("");
  const [listaEditada, setListaEditada] = useState<Prenda[]>([]);

  const [extraTipo, setExtraTipo] = useState(CATALOGO[0]);
  const [extraCant, setExtraCant] = useState(1);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const userStored = localStorage.getItem("usuarioLavaUAP");
      if (!userStored) router.push("/login");
      else setUsuario(JSON.parse(userStored));
    }
  }, [router]);

  const fetchDatos = async () => {
    if (!usuario) return;
    try {
      const urlCanastos =
        usuario.rol === "trabajador" || usuario.rol === "admin"
          ? `/api/canastos?modo=si`
          : `/api/canastos?usuario=${usuario.id}`;

      const resCanastos = await fetch(urlCanastos);
      const dataCanastos = await resCanastos.json();
      if (resCanastos.ok) setCanastos(dataCanastos.canastos);

      // FETCH DE INVENTARIO
      const resInv = await fetch("/api/inventario");
      const dataInv = await resInv.json();
      if (resInv.ok) {
        setInventario({
          libres: dataInv.libres,
          listaDisponibles: dataInv.listaDisponibles,
        });
      }
    } catch (error) {
      console.error(error);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    fetchDatos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [usuario]);

  const cerrarSesion = () => {
    localStorage.removeItem("usuarioLavaUAP");
    router.push("/login");
  };

  // --- LOGICA COMPARTIDA ---
  const agregarItemExtra = () => {
    const nuevaLista = [...listaEditada];
    const existeIndex = nuevaLista.findIndex(
      (p) => p.tipo === extraTipo && !p.noSecar
    );
    if (existeIndex >= 0) nuevaLista[existeIndex].cantidad += Number(extraCant);
    else
      nuevaLista.push({
        tipo: extraTipo,
        cantidad: Number(extraCant),
        noSecar: false,
      });
    setListaEditada(nuevaLista);
    setExtraCant(1);
  };

  const modificarCantidadItem = (index: number, cambio: number) => {
    const nuevaLista = [...listaEditada];
    nuevaLista[index].cantidad = Number(nuevaLista[index].cantidad) + cambio;
    if (nuevaLista[index].cantidad < 1) nuevaLista[index].cantidad = 1;
    setListaEditada(nuevaLista);
  };

  const borrarItem = (index: number) => {
    const nuevaLista = [...listaEditada];
    nuevaLista.splice(index, 1);
    setListaEditada(nuevaLista);
  };

  // --- ACCIONES TRABAJADOR ---
  const abrirModalRecepcion = (canasto: Canasto) => {
    setCanastoSeleccionado(canasto);
    setListaEditada(JSON.parse(JSON.stringify(canasto.prendas)));
    setNumeroInput(""); // IMPORTANTE: Vacío para escribir
    setModoModal("recepcion");
    setModalOpen(true);
  };

  const abrirModalEntrega = (canasto: Canasto) => {
    setCanastoSeleccionado(canasto);
    setListaEditada(JSON.parse(JSON.stringify(canasto.prendas)));
    setModoModal("entrega");
    setModalOpen(true);
  };

  const confirmarAccionTrabajador = async () => {
    if (!canastoSeleccionado) return;

    const payload: CanastoPayload = { id: canastoSeleccionado._id };

    if (modoModal === "recepcion") {
      if (!numeroInput)
        return alert("Debes ingresar el número físico del canasto");

      const nro = Number(numeroInput);
      if (!inventario.listaDisponibles.includes(nro)) {
        return alert(
          `❌ El canasto #${nro} está ocupado o no existe. Revisa el número.`
        );
      }

      payload.numeroFisico = nro;
      payload.estado = "en proceso";
      payload.prendas = listaEditada;
    } else {
      payload.estado = "entregado";
    }

    try {
      const res = await fetch("/api/canastos", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        alert(
          modoModal === "recepcion"
            ? "¡Canasto Recibido!"
            : "¡Canasto Entregado!"
        );
        setModalOpen(false);
        fetchDatos();
      }
    } catch (error) {
      console.error(error);
    }
  };

  const cambiarEstadoRapido = async (id: string, nuevoEstado: string) => {
    if (!confirm(`¿Marcar como "${nuevoEstado.toUpperCase()}"?`)) return;
    try {
      const res = await fetch("/api/canastos", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: id, estado: nuevoEstado }),
      });
      if (res.ok) fetchDatos();
    } catch (error) {
      console.error(error);
    }
  };

  // --- ACCIONES ALUMNO ---
  const abrirModalAlumno = (canasto: Canasto, modoEdicion: boolean) => {
    setCanastoSeleccionado(canasto);
    setListaEditada(JSON.parse(JSON.stringify(canasto.prendas)));
    setEsModoEdicionAlumno(modoEdicion);
    setModalAlumnoOpen(true);
  };

  const guardarCambiosAlumno = async () => {
    if (!canastoSeleccionado) return;
    try {
      const res = await fetch("/api/canastos", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: canastoSeleccionado._id,
          prendas: listaEditada,
        }),
      });
      if (res.ok) {
        alert("¡Cambios guardados!");
        setModalAlumnoOpen(false);
        fetchDatos();
      }
    } catch (error) {
      console.error(error);
    }
  };

  const eliminarCanasto = async (id: string) => {
    if (!confirm("¿Eliminar este pedido?")) return;
    try {
      const res = await fetch(`/api/canastos?id=${id}`, { method: "DELETE" });
      if (res.ok) fetchDatos();
    } catch (error) {
      console.error(error);
    }
  };

  const getEstadoColor = (estado: string) => {
    switch (estado) {
      case "registrado":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "en proceso":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "listo":
        return "bg-green-100 text-green-800 border-green-200";
      case "entregado":
        return "bg-gray-200 text-gray-600 border-gray-300";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  if (!usuario) return <div className="p-10 text-center">Cargando...</div>;

  // ===================== VISTA TRABAJADOR =====================
  if (usuario.rol === "trabajador" || usuario.rol === "admin") {
    const canastosFiltrados = canastos.filter((c) => {
      if (pestanaActiva === "recepcion") {
        if (c.estado === "listo" || c.estado === "entregado") return false;
      } else {
        if (c.estado === "registrado" || c.estado === "en proceso")
          return false;
      }
      if (busqueda) {
        const term = busqueda.toLowerCase();
        const nombre = c.usuario?.nombre.toLowerCase() || "";
        const num = c.numeroFisico?.toString() || "";
        return nombre.includes(term) || num.includes(term);
      }
      return true;
    });

    return (
      <div className="min-h-screen bg-gray-100 relative">
        <nav className="bg-white shadow px-6 py-4 flex justify-between items-center">
          <h1 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            👷 Panel de Control
          </h1>
          <div className="flex gap-6 items-center">
            <div className="bg-blue-50 px-4 py-1 rounded-full text-sm font-medium text-blue-700 border border-blue-200">
              🧺 {inventario.libres} canastos libres
            </div>
            <div className="flex items-center gap-4">
              <p className="text-sm font-semibold">{usuario.nombre}</p>
              <button onClick={cerrarSesion} className="text-red-500 text-sm">
                <FaSignOutAlt /> Salir
              </button>
            </div>
          </div>
        </nav>

        <main className="max-w-6xl mx-auto p-6">
          <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
            <div className="flex bg-white rounded-lg shadow p-1">
              <button
                onClick={() => setPestanaActiva("recepcion")}
                className={`px-6 py-2 rounded-md font-semibold transition ${
                  pestanaActiva === "recepcion"
                    ? "bg-blue-600 text-white"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                📥 Recepción
              </button>
              <button
                onClick={() => setPestanaActiva("entrega")}
                className={`px-6 py-2 rounded-md font-semibold transition ${
                  pestanaActiva === "entrega"
                    ? "bg-green-600 text-white"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                📤 Entrega
              </button>
            </div>

            <div className="flex gap-2 w-full md:w-auto">
              <Link href="/dashboard/manual">
                <button className="bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 font-bold shadow flex items-center gap-2 h-full">
                  <FaPlus /> Manual
                </button>
              </Link>

              <div className="relative flex-1 md:w-64">
                <FaSearch className="absolute left-3 top-3 text-gray-400" />
                <input
                  type="text"
                  placeholder="Buscar..."
                  className="w-full pl-10 pr-4 py-2 border rounded-lg outline-none"
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="p-4 text-gray-600">Alumno</th>
                  <th className="p-4 text-gray-600">Estado / N°</th>
                  <th className="p-4 text-gray-600 text-right">Acción</th>
                </tr>
              </thead>
              <tbody>
                {canastosFiltrados.map((c) => (
                  <tr
                    key={c._id}
                    className="border-b hover:bg-gray-50 transition"
                  >
                    <td className="p-4">
                      <p className="font-bold text-gray-800">
                        {c.usuario?.nombre}
                      </p>
                      <p className="text-xs text-gray-500">
                        {new Date(c.createdAt).toLocaleDateString()}
                      </p>
                    </td>
                    <td className="p-4">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-bold uppercase ${getEstadoColor(
                          c.estado
                        )}`}
                      >
                        {c.estado}
                      </span>
                      {c.numeroFisico && (
                        <span className="ml-2 text-xs font-bold text-gray-600">
                          #{c.numeroFisico}
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-right">
                      {c.estado === "registrado" && (
                        <button
                          onClick={() => abrirModalRecepcion(c)}
                          className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 shadow"
                        >
                          Verificar y Recibir
                        </button>
                      )}
                      {c.estado === "en proceso" && (
                        <button
                          onClick={() => cambiarEstadoRapido(c._id, "listo")}
                          className="bg-yellow-500 text-white px-3 py-1 rounded text-sm hover:bg-yellow-600 shadow"
                        >
                          <FaCheckCircle /> Terminar Lavado
                        </button>
                      )}
                      {c.estado === "listo" && (
                        <button
                          onClick={() => abrirModalEntrega(c)}
                          className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700 shadow flex items-center gap-2 ml-auto"
                        >
                          <FaListUl /> Verificar y Entregar
                        </button>
                      )}
                      {c.estado === "entregado" && (
                        <span className="text-gray-400 text-xs italic">
                          Finalizado
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </main>

        {/* MODAL TRABAJADOR */}
        {modalOpen && canastoSeleccionado && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
              <div
                className={`p-6 border-b ${
                  modoModal === "entrega" ? "bg-green-50" : ""
                }`}
              >
                <h3 className="text-lg font-bold text-gray-800">
                  {modoModal === "recepcion"
                    ? "📥 Control de Recepción"
                    : "📤 Control de Entrega"}
                </h3>
              </div>
              <div className="p-6">
                {modoModal === "recepcion" && (
                  <div className="mb-4 flex gap-2 items-end border-b pb-4">
                    <div className="flex-1">
                      <select
                        className="w-full border p-2 rounded text-sm"
                        value={extraTipo}
                        onChange={(e) => setExtraTipo(e.target.value)}
                      >
                        {CATALOGO.map((p) => (
                          <option key={p} value={p}>
                            {p}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="w-20">
                      <input
                        type="number"
                        min="1"
                        className="w-full border p-2 rounded text-sm text-center"
                        value={extraCant}
                        onChange={(e) => setExtraCant(Number(e.target.value))}
                      />
                    </div>
                    <button
                      onClick={agregarItemExtra}
                      className="bg-green-600 text-white p-2 rounded hover:bg-green-700"
                    >
                      <FaPlus />
                    </button>
                  </div>
                )}

                <div className="mb-6 bg-gray-50 p-4 rounded-lg max-h-60 overflow-y-auto">
                  {listaEditada.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex justify-between items-center py-2 border-b last:border-0"
                    >
                      <span className="font-medium text-gray-800 flex-1">
                        {item.tipo} {item.noSecar && "🚫"}
                      </span>
                      {modoModal === "recepcion" ? (
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => modificarCantidadItem(idx, -1)}
                            className="w-6 h-6 bg-gray-200 rounded"
                          >
                            -
                          </button>
                          <span className="w-4 text-center font-bold">
                            {item.cantidad}
                          </span>
                          <button
                            onClick={() => modificarCantidadItem(idx, 1)}
                            className="w-6 h-6 bg-gray-200 rounded"
                          >
                            +
                          </button>
                          <button
                            onClick={() => borrarItem(idx)}
                            className="ml-2 text-red-400 hover:text-red-600"
                          >
                            <FaTrash />
                          </button>
                        </div>
                      ) : (
                        <span className="font-bold text-gray-700 text-lg">
                          {item.cantidad}x
                        </span>
                      )}
                    </div>
                  ))}
                </div>

                {modoModal === "recepcion" && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Asignar N° Canasto Físico
                    </label>
                    <input
                      type="number"
                      autoFocus // Para que el cursor vaya directo aquí
                      className="w-full border p-3 rounded mb-4 text-xl font-bold text-center bg-blue-50 focus:bg-white"
                      placeholder={
                        inventario.listaDisponibles.length > 0
                          ? `Ej: ${inventario.listaDisponibles[0]}`
                          : "Ej: 105"
                      }
                      value={numeroInput}
                      onChange={(e) => setNumeroInput(e.target.value)}
                    />
                    <p className="text-xs text-gray-500 text-center">
                      Libres: {inventario.libres}
                    </p>
                  </div>
                )}

                {modoModal === "entrega" && (
                  <div className="text-center mb-4 p-3 bg-green-50 rounded border border-green-200">
                    <p className="text-sm text-green-800 uppercase font-bold">
                      Entregando Canasto
                    </p>
                    <p className="text-3xl font-black text-green-600">
                      #{canastoSeleccionado.numeroFisico}
                    </p>
                  </div>
                )}
              </div>
              <div className="p-6 border-t flex justify-end gap-3 bg-gray-50">
                <button
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-gray-600 hover:bg-gray-200 rounded"
                >
                  Cancelar
                </button>
                <button
                  onClick={confirmarAccionTrabajador}
                  className={`px-6 py-2 text-white rounded font-bold flex items-center gap-2 ${
                    modoModal === "recepcion"
                      ? "bg-blue-600 hover:bg-blue-700"
                      : "bg-green-600 hover:bg-green-700"
                  }`}
                >
                  <FaClipboardCheck />{" "}
                  {modoModal === "recepcion"
                    ? "Confirmar Recepción"
                    : "Confirmar Entrega"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ===================== VISTA ALUMNO (SIN CAMBIOS) =====================
  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm p-4 flex justify-between items-center sticky top-0 z-10">
        <h1 className="text-xl font-bold text-blue-600 flex items-center gap-2">
          <FaTshirt /> LavaUAP
        </h1>
        <div className="flex items-center gap-4">
          <div
            className={`px-3 py-1 rounded-full text-xs font-bold border ${
              inventario.libres > 0
                ? "bg-green-50 text-green-700 border-green-200"
                : "bg-red-50 text-red-700 border-red-200"
            }`}
          >
            {inventario.libres > 0
              ? `✅ ${inventario.libres} canastos libres`
              : "⛔ Lavadero Lleno"}
          </div>

          <div className="text-right hidden sm:block">
            <p className="text-sm font-bold text-gray-800">{usuario.nombre}</p>
          </div>
          <button
            onClick={cerrarSesion}
            className="text-red-500 hover:text-red-700 hover:bg-red-50 p-2 rounded-lg flex items-center gap-2 text-sm font-semibold transition-all"
          >
            <FaSignOutAlt /> <span className="hidden sm:inline">Salir</span>
          </button>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto p-6">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-bold text-gray-800">Mis Canastos</h2>

          {inventario.libres > 0 ? (
            <Link href="/dashboard/nuevo">
              <button className="bg-blue-600 text-white px-5 py-2.5 rounded-lg hover:bg-blue-700 flex items-center gap-2 shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-0.5">
                <FaPlus /> Nuevo Canasto
              </button>
            </Link>
          ) : (
            <button
              disabled
              className="bg-gray-300 text-gray-500 px-5 py-2.5 rounded-lg cursor-not-allowed flex items-center gap-2"
            >
              <FaPlus /> Lavadero Lleno
            </button>
          )}
        </div>

        {cargando ? (
          <p>Cargando...</p>
        ) : canastos.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center border border-gray-100">
            <div className="bg-blue-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
              <FaTshirt className="text-blue-400 text-4xl" />
            </div>
            <p className="text-gray-500">No tienes canastos activos.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {canastos.map((c) => (
              <div
                key={c._id}
                className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 hover:shadow-md transition relative"
              >
                <div className="flex justify-between items-start mb-4">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold uppercase border ${getEstadoColor(
                      c.estado
                    )}`}
                  >
                    {c.estado.replace("_", " ")}
                  </span>
                  <span className="text-xs text-gray-400 flex items-center gap-1">
                    <FaClock /> {new Date(c.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-gray-800 mb-2">
                  Canasto #{c.numeroFisico || "?"}
                </h3>
                <p className="text-gray-600 text-sm mb-2">
                  {c.prendas.reduce((acc: number, i) => {
                    if (i.tipo === "Ropa Interior") return acc; // Medias ya no existe
                    return acc + i.cantidad;
                  }, 0)}{" "}
                  prendas
                </p>

                <div className="text-xs text-gray-500 border-t pt-2 mt-2">
                  {c.estado === "registrado" &&
                    "🕒 Llévalo al lavadero para asignarlo."}
                  {c.estado === "en proceso" && "🧼 ¡Tu ropa se está lavando!"}
                  {c.estado === "listo" && "✅ ¡Ropa limpia! Pasa a retirarla."}
                  {c.estado === "entregado" && "🏠 Entregado. ¡Gracias!"}
                </div>

                {/* BOTONES DE ACCIÓN ALUMNO */}
                <div className="flex justify-between items-center mt-4 pt-4 border-t">
                  <button
                    onClick={() => abrirModalAlumno(c, false)}
                    className="text-blue-600 text-sm hover:underline flex items-center gap-1"
                  >
                    <FaEye /> Ver Lista
                  </button>

                  {c.estado === "registrado" && (
                    <div className="flex gap-3">
                      <button
                        onClick={() => abrirModalAlumno(c, true)}
                        className="text-orange-500 text-sm hover:underline flex items-center gap-1"
                      >
                        <FaEdit /> Editar
                      </button>
                      <button
                        onClick={() => eliminarCanasto(c._id)}
                        className="text-red-500 text-sm hover:underline flex items-center gap-1"
                      >
                        <FaTrash /> Borrar
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* MODAL ALUMNO */}
      {modalAlumnoOpen && canastoSeleccionado && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b flex justify-between items-center">
              <h3 className="text-lg font-bold text-gray-800">
                {esModoEdicionAlumno ? "Editar Canasto" : "Detalle del Canasto"}
              </h3>
              <button
                onClick={() => setModalAlumnoOpen(false)}
                className="text-gray-500 hover:text-gray-800"
              >
                <FaTimes />
              </button>
            </div>
            <div className="p-6">
              {esModoEdicionAlumno && (
                <div className="mb-4 flex gap-2 items-end border-b pb-4">
                  <div className="flex-1">
                    <select
                      className="w-full border p-2 rounded text-sm"
                      value={extraTipo}
                      onChange={(e) => setExtraTipo(e.target.value)}
                    >
                      {CATALOGO.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="w-20">
                    <input
                      type="number"
                      min="1"
                      className="w-full border p-2 rounded text-sm text-center"
                      value={extraCant}
                      onChange={(e) => setExtraCant(Number(e.target.value))}
                    />
                  </div>
                  <button
                    onClick={agregarItemExtra}
                    className="bg-green-600 text-white p-2 rounded hover:bg-green-700"
                  >
                    <FaPlus />
                  </button>
                </div>
              )}

              <div className="bg-gray-50 p-4 rounded-lg max-h-60 overflow-y-auto">
                {listaEditada.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex justify-between items-center py-2 border-b last:border-0"
                  >
                    <span className="font-medium text-gray-800 flex-1 text-sm">
                      {item.tipo} {item.noSecar && "🚫"}
                    </span>
                    {esModoEdicionAlumno ? (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => modificarCantidadItem(idx, -1)}
                          className="w-5 h-5 bg-gray-200 rounded hover:bg-gray-300 text-xs"
                        >
                          -
                        </button>
                        <span className="w-4 text-center font-bold text-sm">
                          {item.cantidad}
                        </span>
                        <button
                          onClick={() => modificarCantidadItem(idx, 1)}
                          className="w-5 h-5 bg-gray-200 rounded hover:bg-gray-300 text-xs"
                        >
                          +
                        </button>
                        <button
                          onClick={() => borrarItem(idx)}
                          className="ml-1 text-red-400 hover:text-red-600 text-xs"
                        >
                          <FaTrash />
                        </button>
                      </div>
                    ) : (
                      <span className="font-bold text-gray-700 text-sm">
                        {item.cantidad}x
                      </span>
                    )}
                  </div>
                ))}
              </div>

              {esModoEdicionAlumno && (
                <div className="mt-6 flex justify-end gap-2">
                  <button
                    onClick={() => setModalAlumnoOpen(false)}
                    className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={guardarCambiosAlumno}
                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 flex items-center gap-2"
                  >
                    <FaSave /> Guardar Cambios
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
