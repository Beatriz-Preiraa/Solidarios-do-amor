
import { useLocation } from "react-router-dom";

export default function WhatsAppButton() {
  const { pathname } = useLocation();

  // Não exibe o botão dentro do CRM administrativo.
  if (pathname.startsWith("/admin")) {
    return null;
  }

  const numero = "5511970667667";
  const mensagem =
    "Olá! Conheci a ONG pelo site e gostaria de mais informações.";

  const link = `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`;

  return (
    <a
      href={link}
      className="whatsapp-flutuante"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Conversar com a ONG pelo WhatsApp"
      title="Fale conosco pelo WhatsApp"
    >
      <svg
        viewBox="0 0 32 32"
        width="30"
        height="30"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M16 2.7A13.2 13.2 0 0 0 4.6 22.5L3 29l6.7-1.6A13.2 13.2 0 1 0 16 2.7Zm0 24a10.8 10.8 0 0 1-5.5-1.5l-.4-.2-4 .9 1-3.9-.3-.4A10.8 10.8 0 1 1 16 26.7Zm5.9-8.1c-.3-.2-1.8-.9-2.1-1-.3-.1-.5-.2-.7.2-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.2-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.5-.6c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.6-.1-.2-.7-1.7-.9-2.3-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.1 1-1.1 2.5s1.1 2.9 1.3 3.1c.2.2 2.2 3.4 5.3 4.7.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4-.1-.1-.3-.2-.6-.4Z" />
      </svg>
    </a>
  );
}
