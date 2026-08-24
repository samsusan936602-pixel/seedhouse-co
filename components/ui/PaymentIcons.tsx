import type { ComponentType } from "react";
import {
  FaApplePay,
  FaCcAmex,
  FaCcDiscover,
  FaCcMastercard,
  FaCcVisa,
  FaPaypal,
} from "react-icons/fa6";

type BrandIcon = ComponentType<{ "aria-hidden"?: boolean; className?: string }>;

function PaymentMark({ label, Icon, className = "" }: { label: string; Icon: BrandIcon; className?: string }) {
  return (
    <span
      role="img"
      aria-label={label}
      title={label}
      className="flex h-8 w-12 shrink-0 items-center justify-center rounded-md border border-black/[0.10] bg-white px-1 shadow-[0_1px_2px_rgba(0,0,0,0.12)]"
    >
      <Icon aria-hidden className={`h-auto w-8 ${className}`} />
    </span>
  );
}

export function VisaIcon() {
  return <PaymentMark label="Visa" Icon={FaCcVisa} className="text-[#1434CB]" />;
}

export function MastercardIcon() {
  return <PaymentMark label="Mastercard" Icon={FaCcMastercard} className="text-[#EB001B]" />;
}

export function AmexIcon() {
  return <PaymentMark label="American Express" Icon={FaCcAmex} className="text-[#1F72CD]" />;
}

export function DiscoverIcon() {
  return <PaymentMark label="Discover" Icon={FaCcDiscover} className="text-[#F76A00]" />;
}

export function PaypalIcon() {
  return <PaymentMark label="PayPal" Icon={FaPaypal} className="text-[#003087]" />;
}

export function ApplePayIcon() {
  return <PaymentMark label="Apple Pay" Icon={FaApplePay} className="w-9 text-black" />;
}
