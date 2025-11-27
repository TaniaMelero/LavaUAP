import { redirect } from "next/navigation";

export default function Home() {
  // Apenas alguien entra aquí, lo mandamos a /login
  redirect("/login");
}
