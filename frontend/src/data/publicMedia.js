// Fotografias institucionais não são públicas sem comprovação de autorização.
// A prévia local exibe as imagens antigas; a publicação exige a configuração abaixo e autorização.
export const institutionalPhotosApproved = import.meta.env.DEV || import.meta.env.VITE_ONG_PHOTOS_AUTHORIZED === 'true';
