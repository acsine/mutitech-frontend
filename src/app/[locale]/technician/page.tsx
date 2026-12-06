import { redirect } from "next/navigation";

/** Ancienne route anglaise — redirection vers les URLs FR F3. */
export default function TechnicianHomePage() {
  redirect("/technicien/statut");
}
