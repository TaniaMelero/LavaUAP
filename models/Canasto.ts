import mongoose from "mongoose";

interface IPrenda {
  tipo: string;
  cantidad: number;
  noSecar: boolean;
}

const PrendaSchema = new mongoose.Schema({
  tipo: { type: String, required: true },
  cantidad: { type: Number, required: true, min: 1 },
  noSecar: { type: Boolean, default: false } // Ahora es por prenda
});

const CanastoSchema = new mongoose.Schema(
  {
    usuario: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Usuario",
      required: true,
    },
    numeroFisico: { type: Number, default: null },
    estado: {
      type: String,
      enum: ["registrado", "en proceso", "listo", "entregado"],
      default: "registrado",
    },
    prendas: {
      type: [PrendaSchema],
      validate: [
        function (val: IPrenda[]) {
            // Lógica: Sumamos todo MENOS la Ropa Interior
            const totalPrendas = val.reduce((acc, item) => {
                return item.tipo === "Ropa Interior" ? acc : acc + item.cantidad;
            }, 0);
            
            // Regla: Mínimo 15, Máximo 30
            // Nota: Validamos el máximo aquí, el mínimo lo validamos mejor en la API/Frontend
            // para dar un mensaje de error más claro. Aquí solo ponemos el tope duro.
            return totalPrendas <= 30;
        },
        "El canasto no puede superar las 30 prendas (sin contar ropa interior).",
      ],
    },
    observaciones: { type: String, maxLength: 200 },
  },
  { timestamps: true }
);

const Canasto = mongoose.models.Canasto || mongoose.model("Canasto", CanastoSchema);
export default Canasto;