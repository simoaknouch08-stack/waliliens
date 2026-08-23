import { ASSETS } from "@/lib/constants";

export default function BrandMark({ size = 28 }: { size?: number }) {
  const width = Math.round(size * (560 / 390));

  return (
    <img
      aria-hidden="true"
      alt=""
      src={ASSETS.logoSymbol}
      width={width}
      height={size}
      draggable={false}
      className="inline-block shrink-0 object-contain drop-shadow-[0_0_9px_rgba(45,241,224,0.45)]"
      style={{ width, height: size }}
    />
  );
}
