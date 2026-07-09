import { toEmbedUrl } from '@/lib/markdown'

export function LessonPlayer({ videoUrl, title }: { videoUrl: string; title: string }) {
  const embed = toEmbedUrl(videoUrl)

  return (
    <div className="ef-video-wrap">
      <iframe
        src={embed}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        className="ef-video-iframe"
      />
    </div>
  )
}
