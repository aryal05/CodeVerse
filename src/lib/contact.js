export const WHATSAPP_MESSAGE =
  "Hello CodeVerse Build! I'm interested in your digital services and would like to discuss a project. Please guide me through the next steps. Thank you.";

export const whatsAppUrl = message =>
  `https://wa.me/9779828556757?text=${encodeURIComponent(message)}`;

export const WHATSAPP_URL = whatsAppUrl(WHATSAPP_MESSAGE);

export const WHATSAPP_CONFIRMATION =
  "Thank you for reaching out. Our team will guide you shortly.";

export function announceWhatsAppOpen() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("codeverse:whatsapp-opened"));
  }
}

export const OFFICE_ADDRESS = "Bogati Marg, Kathmandu 44600";
export const OFFICE_POINT = [27.690566, 85.332987];
export const OFFICE_DIRECTIONS = "https://google.com/maps?rlz=1C1CHBF_enNP1116NP1116&gs_lcrp=EgZjaHJvbWUyBggAEEUYOTIICAEQABgNGB4yBwgCEAAY7wUyCggDEAAYogQYiQUyCggEEAAYgAQYogQyBwgFEAAY7wUyBggGEEUYPNIBCDQ3MzJqMGo3qAIAsAIA&um=1&ie=UTF-8&fb=1&gl=np&sa=X&geocode=KTGGfH4iPeqgMb2WU4RHSXTD&daddr=Bogati+Marg,+Kathmandu,+Bagmati+Province+44600";
