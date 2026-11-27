const FELFER_API = "https://felfer-sarl-production.up.railway.app";

exports.handler = async (event) => {
  const headers = { "Content-Type": "application/json" };
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, headers, body: JSON.stringify({ error: "Méthode non autorisée." }) };
  }

  let values;
  try {
    values = JSON.parse(event.body || "{}");
  } catch {
    return { statusCode: 400, headers, body: JSON.stringify({ error: "Format JSON invalide." }) };
  }

  const required = ["company", "contactName", "phone", "email", "service", "message"];
  if (!required.every((key) => String(values[key] ?? "").trim()) || values.consent !== true) {
    return { statusCode: 400, headers, body: JSON.stringify({ error: "Veuillez compléter tous les champs et accepter l'utilisation de vos données." }) };
  }

  try {
    const response = await fetch(`${FELFER_API}/api/submissions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        company: String(values.company).trim(),
        contactName: String(values.contactName).trim(),
        phone: String(values.phone).trim(),
        email: String(values.email).trim(),
        service: String(values.service).trim(),
        message: String(values.message).trim(),
        consent: true,
      }),
    });
    const result = await response.json();
    if (!response.ok) {
      return { statusCode: response.status, headers, body: JSON.stringify({ error: result.error || "La demande Felfer n'a pas pu être envoyée." }) };
    }
    return { statusCode: 200, headers, body: JSON.stringify({ message: result.message || "Votre demande a été enregistrée." }) };
  } catch (error) {
    return { statusCode: 502, headers, body: JSON.stringify({ error: "FELFER SARL est momentanément inaccessible." }) };
  }
};
