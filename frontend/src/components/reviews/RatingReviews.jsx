import { useState, useEffect } from "react";
import { Star, Send } from "lucide-react";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { getImageUrl } from "../../utils/imageUtils";

export function RatingReviews({ type, id }) {
  const { usuario } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [promedio, setPromedio] = useState(0);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadReviews();
  }, [type, id]);

  async function loadReviews() {
    try {
      setLoading(true);
      const res = await api.get(`/resenas/${type}/${id}`);
      setReviews(res.data.data.resenas || []);
      setPromedio(res.data.data.promedio || 0);
      setTotal(res.data.data.total || 0);
    } catch (err) {
      console.error("Error loading reviews:", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!rating) {
      alert("Selecciona una calificación");
      return;
    }

    setSubmitting(true);
    try {
      await api.post(`/resenas/${type}/${id}`, {
        calificacion: rating,
        comentario: comment.trim() || null,
      });
      setRating(0);
      setComment("");
      loadReviews();
    } catch (err) {
      alert("Error al enviar reseña");
    } finally {
      setSubmitting(false);
    }
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    return date.toLocaleDateString("es-PE", { day: "numeric", month: "short", year: "numeric" });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <span className="text-3xl font-bold text-gray-900">{promedio}</span>
          <div className="flex">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                size={18}
                className={star <= promedio ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}
              />
            ))}
          </div>
          <span className="text-gray-500 text-sm">({total} reseñas)</span>
        </div>
      </div>

      {/* Add Review Form */}
      {usuario && (
        <form onSubmit={handleSubmit} className="bg-gray-50 rounded-xl p-4 space-y-3">
          <h4 className="font-medium text-gray-900">Tu reseña</h4>
          
          {/* Star Rating */}
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                onMouseEnter={() => setHover(star)}
                onMouseLeave={() => setHover(0)}
                className="p-1 transition"
              >
                <Star
                  size={28}
                  className={
                    star <= (hover || rating)
                      ? "fill-orange-400 text-orange-400"
                      : "text-gray-300 hover:text-orange-300"
                  }
                />
              </button>
            ))}
          </div>

          {/* Comment */}
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Cuéntanos tu experiencia (opcional)"
            rows={3}
            className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 resize-none"
          />

          <button
            type="submit"
            disabled={submitting || !rating}
            className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-xl hover:bg-orange-600 disabled:opacity-50 transition font-medium"
          >
            <Send size={16} />
            {submitting ? "Enviando..." : "Publicar reseña"}
          </button>
        </form>
      )}

      {/* Reviews List */}
      <div className="space-y-4">
        {loading ? (
          <p className="text-gray-500 text-center py-4">Cargando reseñas...</p>
        ) : reviews.length === 0 ? (
          <p className="text-gray-500 text-center py-4">Aún no hay reseñas. ¡Sé el primero!</p>
        ) : (
          reviews.map((review) => (
            <div key={review.id} className="border-b border-gray-100 pb-4 last:border-0">
              <div className="flex items-start gap-3">
                {/* Avatar */}
                <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0 overflow-hidden">
                  {review.usuario_foto ? (
                    <img src={getImageUrl(review.usuario_foto)} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-orange-500 font-bold">
                      {review.usuario_nombre?.charAt(0).toUpperCase() || "U"}
                    </span>
                  )}
                </div>

                <div className="flex-1">
                  {/* Header */}
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-gray-900">{review.usuario_nombre || "Usuario"}</span>
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          size={14}
                          className={star <= review.calificacion ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}
                        />
                      ))}
                    </div>
                    <span className="text-gray-400 text-xs">{formatDate(review.creado_en)}</span>
                  </div>

                  {/* Comment */}
                  {review.comentario && (
                    <p className="text-gray-600 text-sm">{review.comentario}</p>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
