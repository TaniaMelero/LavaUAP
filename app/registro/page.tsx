"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function RegistroPage() {
  const router = useRouter();
  
  const [formData, setFormData] = useState({
    nombre: "",
    email: "",
    numeroAlumno: "",
    password: "",
    rol: "alumno",
    codigoAcceso: "", // Campo para el código secreto
  });
  
  const [error, setError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      const res = await fetch("/api/auth/registro", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message);
        return;
      }

      alert("¡Registro exitoso! Ahora puedes iniciar sesión.");
      router.push("/login");
      
    } catch (err) {
      console.error(err);
      setError("Ocurrió un error inesperado.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-md p-8">
        <h2 className="text-2xl font-bold text-center text-blue-600 mb-6">
          Registro en LavaUAP
        </h2>

        {error && (
          <div className="bg-red-100 text-red-700 p-3 rounded mb-4 text-sm font-medium">
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Nombre Completo</label>
            <input
              type="text"
              name="nombre"
              required
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md text-black"
              onChange={handleChange}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <input
              type="email"
              name="email"
              required
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md text-black"
              onChange={handleChange}
            />
          </div>

          {/* CAMPO ROL */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Rol</label>
            <select
              name="rol"
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md bg-white text-black"
              onChange={handleChange}
              value={formData.rol}
            >
              <option value="alumno">Alumno</option>
              <option value="trabajador">Trabajador</option>
            </select>
          </div>

          {/* SI ELIGE ALUMNO: PIDE MATRÍCULA */}
          {formData.rol === "alumno" && (
            <div className="bg-blue-50 p-3 rounded border border-blue-100">
                <label className="block text-sm font-medium text-gray-700">N° de Alumno / Legajo</label>
                <input
                type="text"
                name="numeroAlumno"
                required
                className="mt-1 block w-full p-2 border border-gray-300 rounded-md text-black"
                onChange={handleChange}
                />
            </div>
          )}

          {/* SI ELIGE TRABAJADOR: PIDE CÓDIGO SECRETO */}
          {formData.rol === "trabajador" && (
            <div className="bg-orange-50 p-3 rounded border border-orange-100">
                <label className="block text-sm font-bold text-orange-800">🔒 Código de Personal</label>
                <input
                type="password"
                name="codigoAcceso"
                placeholder="Ingresa la clave del lavadero"
                required
                className="mt-1 block w-full p-2 border border-orange-300 rounded-md text-black"
                onChange={handleChange}
                />
                <p className="text-xs text-orange-600 mt-1">Solo autorizado por administración.</p>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700">Contraseña</label>
            <input
              type="password"
              name="password"
              required
              className="mt-1 block w-full p-2 border border-gray-300 rounded-md text-black"
              onChange={handleChange}
            />
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 transition"
          >
            Registrarse
          </button>
        </form>
      </div>
    </div>
  );
}