import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI;

const connectDB = async () => {
  const connectionState = mongoose.connection.readyState;

  if (connectionState === 1) {
    console.log("Ya estabas conectado a MongoDB");
    return;
  }

  if (connectionState === 2) {
    console.log("Conectando...");
    return;
  }

  try {
    if (!MONGODB_URI) {
        throw new Error("No se ha definido la variable MONGODB_URI en .env.local");
    }

    await mongoose.connect(MONGODB_URI, {
      dbName: 'lavauap',
      bufferCommands: true,
    });
    console.log("¡Conectado a MongoDB con éxito!");
  } catch (error) {
    console.error("Error conectando a MongoDB:", error);
    throw new Error("Error de conexión a la base de datos");
  }
};

export default connectDB;