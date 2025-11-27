"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  FaPlus,
  FaTrash,
  FaSave,
  FaArrowLeft,
  FaExclamationTriangle,
} from "react-icons/fa";
import Link from "next/link";

// ✅ CATÁLOGO FINAL (Sin medias, sin errores)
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
  noSecar: boolean;
}

export default function NuevoCanastoPage() {
  const router = useRouter();
  const [usuarioId, setUsuarioId] = useState("");

  const [prendaSeleccionada, setPrendaSeleccionada] = useState(CATALOGO[0]);
  const [cantidad, setCantidad] = useState(1);
  const [noSecarIndividual, setNoSecarIndividual] = useState(false);

  const [listaPrendas, setListaPrendas] = useState<Prenda[]>([]);
  const [observaciones, setObservaciones] = useState("");
  const [error, setError] = useState("");

  // ✅ ESTADO PARA EL CONTADOR QUE FUNCIONA
  const [conteoTotal, setConteoTotal] = useState(0);

  // 1. Cargar Usuario e Inventario
  useEffect(() => {
    if (typeof window !== "undefined") {
      const userStored = localStorage.getItem("usuarioLavaUAP");
      if (userStored) {
        const userObj = JSON.parse(userStored);
        // eslint-disable-next-line react-hooks/exhaustive-deps
        setUsuarioId(userObj.id);
      } else {
        router.push("/login");
      }

      // Verificar si hay lugar
      const checkInventario = async () => {
        try {
          const res = await fetch("/api/inventario");
          const data = await res.json();
          if (data.libres === 0) {
            alert("⚠️ Lo sentimos, el lavadero está lleno.");
            router.push("/dashboard");
          }
        } catch (err) {
          console.error(err);
        }
      };
      checkInventario();
    }
  }, [router]);

  // ✅ 2. CALCULAR TOTAL (Se ejecuta cada vez que la lista cambia)
  useEffect(() => {
    const total = listaPrendas.reduce((acc, item) => {
      if (item.tipo === "Ropa Interior") return acc; // No suma
      return acc + Number(item.cantidad);
    }, 0);
    setConteoTotal(total);
  }, [listaPrendas]);

  const agregarPrenda = () => {
    const cantNum = Number(cantidad);
    const sumaSiAgrego = prendaSeleccionada === "Ropa Interior" ? 0 : cantNum;

    if (conteoTotal + sumaSiAgrego > 30) {
      setError("¡No puedes superar las 30 prendas grandes!");
      return;
    }
    setError("");

    const indice = listaPrendas.findIndex(
      (p) => p.tipo === prendaSeleccionada && p.noSecar === noSecarIndividual
    );

    if (indice !== -1) {
      const nuevaLista = [...listaPrendas];
      nuevaLista[indice].cantidad =
        Number(nuevaLista[indice].cantidad) + cantNum;
      setListaPrendas(nuevaLista);
    } else {
      setListaPrendas([
        ...listaPrendas,
        {
          tipo: prendaSeleccionada,
          cantidad: cantNum,
          noSecar: noSecarIndividual,
        },
      ]);
    }

    setCantidad(1);
    setNoSecarIndividual(false);
  };

  const eliminarPrenda = (index: number) => {
    const nuevaLista = [...listaPrendas];
    nuevaLista.splice(index, 1);
    setListaPrendas(nuevaLista);
    setError("");
  };

  const guardarCanasto = async () => {
    if (conteoTotal < 15) {
      setError(`Necesitas al menos 15 prendas grandes. Tienes ${conteoTotal}.`);
      return;
    }

    try {
      const res = await fetch("/api/canastos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          usuario: usuarioId,
          prendas: listaPrendas,
          observaciones,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.message);
        return;
      }

      alert("¡Canasto registrado! Llévalo al lavadero.");
      router.push("/dashboard");
    } catch (err) {
      console.error(err);
      setError("Error de conexión.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-md overflow-hidden">
        <div className="bg-blue-600 p-4 flex items-center text-white">
          <Link href="/dashboard" className="mr-4 hover:text-gray-200">
            <FaArrowLeft />
          </Link>
          <h1 className="text-xl font-bold">Nuevo Canasto</h1>
        </div>

        <div className="p-6">
          {error && (
            <div className="bg-red-100 text-red-700 p-3 rounded mb-6 text-center font-medium flex items-center justify-center gap-2">
              <FaExclamationTriangle /> {error}
            </div>
          )}

          <div className="bg-blue-50 p-5 rounded-lg mb-8 border border-blue-100">
            <h3 className="font-semibold text-gray-700 mb-3">Agregar Ropa</h3>
            <div className="flex flex-col md:flex-row gap-4 items-end">
              <div className="flex-1 w-full">
                <label className="text-xs text-gray-500 mb-1 block">
                  Prenda
                </label>
                <select
                  className="w-full p-2 border rounded-md h-10 bg-white"
                  value={prendaSeleccionada}
                  onChange={(e) => setPrendaSeleccionada(e.target.value)}
                >
                  {CATALOGO.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
              <div className="w-24">
                <label className="text-xs text-gray-500 mb-1 block">
                  Cantidad
                </label>
                <input
                  type="number"
                  min="1"
                  max="30"
                  className="w-full p-2 border rounded-md h-10"
                  value={cantidad}
                  onChange={(e) => setCantidad(Number(e.target.value))}
                />
              </div>
              <div className="flex items-center gap-2 h-10 pb-1">
                <input
                  type="checkbox"
                  id="nosecar"
                  className="w-4 h-4"
                  checked={noSecarIndividual}
                  onChange={(e) => setNoSecarIndividual(e.target.checked)}
                />
                <label
                  htmlFor="nosecar"
                  className="text-sm text-gray-600 cursor-pointer select-none"
                >
                  No secar
                </label>
              </div>
              <button
                onClick={agregarPrenda}
                className="bg-blue-600 text-white h-10 px-6 rounded-md hover:bg-blue-700 shadow"
              >
                <FaPlus />
              </button>
            </div>

            {/* BARRA DE PROGRESO */}
            <div className="mt-4">
              <div className="flex justify-between text-xs text-gray-500 mb-1">
                <span>Progreso (Mín 15 - Máx 30)</span>
                <span
                  className={
                    conteoTotal < 15
                      ? "text-orange-500 font-bold"
                      : "text-green-600 font-bold"
                  }
                >
                  {conteoTotal} / 30
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div
                  className={`h-2.5 rounded-full transition-all duration-500 ${
                    conteoTotal < 15 ? "bg-orange-400" : "bg-green-500"
                  }`}
                  style={{
                    width: `${Math.min((conteoTotal / 30) * 100, 100)}%`,
                  }}
                ></div>
              </div>
              {prendaSeleccionada === "Ropa Interior" && (
                <p className="text-xs text-blue-500 mt-1">
                  💡 Esta prenda va en bolsa y no suma al límite.
                </p>
              )}
            </div>
          </div>

          <div className="mb-8">
            <h3 className="font-semibold text-gray-700 mb-3 border-b pb-2">
              Mi Lista
            </h3>
            {listaPrendas.length === 0 ? (
              <p className="text-gray-400 text-sm italic text-center py-8">
                Vacío.
              </p>
            ) : (
              <div className="space-y-2">
                {listaPrendas.map((item, index) => (
                  <div
                    key={index}
                    className="flex justify-between items-center bg-gray-50 p-3 rounded border"
                  >
                    <div className="flex items-center gap-3">
                      <span className="bg-blue-100 text-blue-700 font-bold w-8 h-8 flex items-center justify-center rounded-full text-sm">
                        {item.cantidad}
                      </span>
                      <div className="flex flex-col">
                        <span className="text-gray-800 font-medium">
                          {item.tipo}
                        </span>
                        {item.noSecar && (
                          <span className="text-xs text-red-500 bg-red-50 px-2 rounded-full">
                            🚫 No secar
                          </span>
                        )}
                        {item.tipo === "Ropa Interior" && (
                          <span className="text-xs text-gray-400 italic">
                            En bolsa
                          </span>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => eliminarPrenda(index)}
                      className="text-gray-400 hover:text-red-500 p-2"
                    >
                      <FaTrash />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mb-8">
            <textarea
              className="w-full p-3 border rounded-md h-20 bg-gray-50"
              placeholder="Observaciones..."
              value={observaciones}
              onChange={(e) => setObservaciones(e.target.value)}
            />
          </div>

          <button
            onClick={guardarCanasto}
            className={`w-full py-4 rounded-lg font-bold shadow-md flex justify-center items-center gap-2 transition-all ${
              conteoTotal >= 15
                ? "bg-green-600 text-white hover:bg-green-700"
                : "bg-gray-300 text-gray-500 cursor-not-allowed"
            }`}
            disabled={conteoTotal < 15}
          >
            {conteoTotal < 15 ? (
              `Faltan ${15 - conteoTotal} prendas`
            ) : (
              <span>
                <FaSave /> Confirmar Pedido
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
