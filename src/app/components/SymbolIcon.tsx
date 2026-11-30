import Image from "next/image";
import { resolveSymbol } from "@/lib/utils/symbol";
import { getAsset } from "@/lib/data/assets";

type SymbolIconProps = {
  symbol: string;
  size?: number; // Optional size (default: 16px)
};

function AssetGlyph({ base, size }: { base: string; size: number }) {
  const asset = getAsset(base);
  if (!asset) {
    return (
      <div
        title={base}
        style={{
          width: size,
          height: size,
          borderRadius: "9999px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "var(--muted)",
          color: "var(--muted-fg)",
          fontSize: size * 0.55,
          fontWeight: 600,
          lineHeight: 1,
          flexShrink: 0,
        }}
      >
        {base.charAt(0) || "?"}
      </div>
    );
  }
  return (
    <Image
      src={asset.icon}
      alt={asset.name}
      width={size}
      height={size}
      style={{ borderRadius: "9999px", display: "block" }}
    />
  );
}

export default function SymbolIcon({ symbol, size = 16 }: SymbolIconProps) {
  const { base, quote } = resolveSymbol(symbol);

  if (!quote) {
    return <AssetGlyph base={base} size={size} />;
  }
  const quoteSize = Math.round(size * 0.6);
  return (
    <div
      style={{ position: "relative", width: size, height: size, flexShrink: 0 }}
    >
      <AssetGlyph base={base} size={size} />
      <div
        style={{
          position: "absolute",
          bottom: -2,
          right: -2,
          border: "1.5px solid var(--surface)",
          borderRadius: "9999px",
        }}
      >
        <AssetGlyph base={quote} size={quoteSize} />
      </div>
    </div>
  );
}
