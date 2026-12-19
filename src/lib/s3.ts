import { S3Client } from "@aws-sdk/client-s3";

import { entorno } from "@/lib/entorno";

// Las credenciales se obtienen de la cadena por defecto del SDK (rol de IAM en AWS,
// perfil o variables estándar en desarrollo). Nunca se escriben en el código.
const globalConS3 = globalThis as unknown as { clienteS3?: S3Client };

// Se crea al primer uso para que `next build` no exija las variables de entorno.
export function clienteS3(): S3Client {
  globalConS3.clienteS3 ??= new S3Client({ region: entorno().S3_REGION });
  return globalConS3.clienteS3;
}

export function bucketArchivos(): string {
  return entorno().S3_BUCKET;
}

export function duracionUrlSegundos(): number {
  return entorno().S3_URL_DURACION_SEGUNDOS;
}
