import { SESv2Client, SendEmailCommand } from "@aws-sdk/client-sesv2";
import { entorno } from "@/lib/entorno";

let cliente: SESv2Client | undefined;

function clienteSes() {
  cliente ??= new SESv2Client({ region: entorno().AWS_REGION });
  return cliente;
}

export async function enviarCodigoPorCorreo(destino: string, codigo: string) {
  const { ENVIO_CORREO, CORREO_REMITENTE, NODE_ENV } = entorno();

  // Solo en desarrollo local, para probar sin SES. entorno() impide este modo en producción.
  if (ENVIO_CORREO === "consola" && NODE_ENV !== "production") {
    console.info(`[desarrollo] Código de acceso para ${destino}: ${codigo}`);
    return;
  }

  const texto = [
    "Hola,",
    "",
    `Tu código para ingresar al Foro Académico Univalle es: ${codigo}`,
    "",
    "El código vence en 10 minutos y solo se puede usar una vez.",
    "Si no lo pediste, puedes ignorar este correo.",
  ].join("\n");

  await clienteSes().send(
    new SendEmailCommand({
      FromEmailAddress: CORREO_REMITENTE,
      Destination: { ToAddresses: [destino] },
      Content: {
        Simple: {
          Subject: { Data: "Tu código de acceso al Foro Académico Univalle", Charset: "UTF-8" },
          Body: { Text: { Data: texto, Charset: "UTF-8" } },
        },
      },
    }),
  );
}
