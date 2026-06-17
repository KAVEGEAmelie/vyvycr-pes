import Link from "next/link";
import Image from "next/image";
import { Cookie } from "lucide-react";
import { formatPrice } from "@/lib/utils";

interface ProductCardProps {
  id: string;
  nom: string;
  prix: number | string;
  imageUrl?: string | null;
  fallbackBg?: string;
}

export function ProductCard({ id, nom, prix, imageUrl, fallbackBg = "#E8C887" }: ProductCardProps) {
  return (
    <Link
      href={`/product/${id}`}
      className="bg-white rounded-xl p-2 shadow-card hover:shadow-soft transition-shadow"
    >
      <div
        className="relative h-24 rounded-lg overflow-hidden mb-2 flex items-center justify-center"
        style={{ backgroundColor: fallbackBg }}
      >
        {imageUrl ? (
          <Image src={imageUrl} alt={nom} fill className="object-cover" sizes="(max-width: 768px) 50vw, 25vw" />
        ) : (
          <Cookie className="w-8 h-8 text-caramel" strokeWidth={1.5} />
        )}
      </div>
      <h3 className="text-sm font-medium text-chocolate leading-tight line-clamp-2">{nom}</h3>
      <p className="text-sm text-caramel font-medium mt-1">{formatPrice(prix)}</p>
    </Link>
  );
}
