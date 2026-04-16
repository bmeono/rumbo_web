import { getImageUrl } from "../../utils/imageUtils";

export function ItineraryCardImage({ images, alt = "", className = "" }) {
  const imageUrls = images
    ? images.split("|").filter(Boolean).slice(0, 3)
    : [];

  if (imageUrls.length === 0) {
    return (
      <div className={`bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center ${className}`}>
        <span className="text-4xl">🗺️</span>
      </div>
    );
  }

  if (imageUrls.length === 1) {
    return (
      <img
        src={getImageUrl(imageUrls[0])}
        alt={alt}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  if (imageUrls.length === 2) {
    return (
      <div className={`grid grid-cols-2 gap-0.5 ${className}`}>
        <img
          src={getImageUrl(imageUrls[0])}
          alt={alt}
          className="w-full h-full object-cover rounded-l-xl"
        />
        <img
          src={getImageUrl(imageUrls[1])}
          alt={alt}
          className="w-full h-full object-cover rounded-r-xl"
        />
      </div>
    );
  }

  return (
    <div className={`grid grid-cols-3 gap-0.5 ${className}`}>
      {imageUrls.map((img, idx) => (
        <img
          key={idx}
          src={getImageUrl(img)}
          alt={alt}
          className={`w-full h-full object-cover ${
            idx === 0 ? "rounded-l-xl" : idx === 2 ? "rounded-r-xl" : ""
          }`}
        />
      ))}
    </div>
  );
}
