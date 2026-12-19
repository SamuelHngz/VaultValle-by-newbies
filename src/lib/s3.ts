import { S3Client } from "@aws-sdk/client-s3";

import { entorno } from "@/lib/entorno";

// Las credenciales se obtienen de la cadena por defecto del SDK (rol de IAM en AWS,
// perfil o variables estándar en desarrollo). Nunca se escriben en el código.
const globalConS3 = globalThis as unknown as { clienteS3?: S3Client };

export const clienteS3 = globalConS3.clienteS3 ?? new S3Client({ region: entorno.S3_REGION });

if (entorno.NODE_ENV !== "production") globalConS3.clienteS3 = clienteS3;

export const bucketArchivos = entorno.S3_BUCKET;
export const duracionUrlSegundos = entorno.S3_URL_DURACION_SEGUNDOS;
