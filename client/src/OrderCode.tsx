import { normalizeOrderCode } from "./order-code";
import "./order-code.css";

export default function OrderCode({ value }: { value: string }) {
  return <bdi className="order-code" data-order-code data-no-translate dir="ltr" lang="en">{normalizeOrderCode(value)}</bdi>;
}
