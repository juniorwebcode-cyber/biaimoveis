import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight, Film, Image as ImageIcon } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { fetchPublicBlogPostBySlugOrId } from '../services/firestoreService';
import type { BlogPost } from '../types';
import { MediaGallery } from '../components/MediaGallery';
import {
  buildWhatsAppUrl,
  formatDatePtBR,
  getBlogCategoryLabel,
  getSafeHref,
} from '../utils/formatters';

function renderEditorialBlocks(content: string) {
  const blocks = (content || '')
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean);

  let dropCapApplied = false;

  return blocks.map((block, idx) => {
    if (block.startsWith('## ') || block.startsWith('### ')) {
      const headingText = block.replace(/^#{2,3}\s+/, '').trim();
      return (
        <h2
          key={`h-${idx}`}
          className="font-serif text-2xl md:text-3xl text-[#141517] font-normal pt-4"
        >
          {headingText}
        </h2>
      );
    }

    if (block.startsWith('> ')) {
      const quoteText = block.replace(/^>\s+/gm, '').trim();
      return (
        <blockquote
          key={`q-${idx}`}
          className="my-6 py-6 border-y border-[#E5E2DA] font-serif italic text-xl md:text-2xl text-[#141517] leading-relaxed"
        >
          {quoteText}
        </blockquote>
      );
    }

    const useDropCap = !dropCapApplied && block.length >= 60;
    if (useDropCap) dropCapApplied = true;

    return (
      <p
        key={`p-${idx}`}
        className={`text-base md:text-[17px] text-[#141517]/85 leading-[1.8] whitespace-pre-line ${
          useDropCap
            ? 'first-letter:text-5xl first-letter:font-serif first-letter:font-medium first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:leading-[0.85] first-letter:text-[#9A7B4F]'
            : ''
        }`}
      >
        {block}
      </p>
    );
  });
}

export function BlogPostDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { blogPosts, settings, regionalPresence } = useApp();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [readProgress, setReadProgress] = useState(0);

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!slug) {
        setLoading(false);
        return;
      }
      const fromContext = blogPosts.find((p) => p.slug === slug || p.id === slug);
      if (fromContext) {
        setPost(fromContext);
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const fetched = await fetchPublicBlogPostBySlugOrId(slug);
        if (active) setPost(fetched);
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [slug, blogPosts]);

  useEffect(() => {
    if (post) {
      document.title = `${post.title} · Blog ${settings.brandName}`;
    }
  }, [post, settings.brandName]);

  useEffect(() => {
    const onScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setReadProgress(0);
        return;
      }
      setReadProgress(Math.min(100, Math.max(0, Math.round((window.scrollY / docHeight) * 100))));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const relatedPosts = useMemo(() => {
    if (!post) return [];
    return blogPosts
      .filter((p) => p.status === 'publicado' && p.id !== post.id)
      .slice(0, 3);
  }, [blogPosts, post]);

  if (loading) {
    return (
      <div className="pt-28 pb-24 max-w-[1440px] mx-auto px-5 md:px-10">
        <div className="h-[520px] rounded-3xl bg-white border border-[#E5E2DA] animate-pulse" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="pt-32 pb-28 max-w-[1440px] mx-auto px-5 md:px-10 text-center">
        <p className="text-xs uppercase tracking-[0.2em] text-[#9A7B4F] mb-3">
          Artigo não encontrado
        </p>
        <h1 className="font-serif text-4xl text-[#141517]">
          Esta publicação não está disponível
        </h1>
        <Link
          to="/blog"
          className="mt-7 min-h-[46px] px-7 rounded-full bg-[#141517] text-white text-xs uppercase tracking-[0.16em] inline-flex items-center hover:bg-[#9A7B4F] transition-colors"
        >
          Voltar para o Blog
        </Link>
      </div>
    );
  }

  const orderedImages = [...(post.images || [])].sort((a, b) => {
    if (a.isCover !== b.isCover) return a.isCover ? -1 : 1;
    return a.order - b.order;
  });
  const orderedVideos = [...(post.videos || [])].sort((a, b) => a.order - b.order);
  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Olá, Bia! Li o artigo "${post.title}" no blog e gostaria de conversar sobre imóveis.`
  );

  return (
    <div className="pt-24 md:pt-28 pb-24 bg-[#F8F7F4] min-h-screen">
      {/* Subtle top reading depth progress bar */}
      <div className="fixed top-0 left-0 right-0 h-[2px] z-50 pointer-events-none">
        <div
          className="h-full bg-[#9A7B4F] transition-[width] duration-150"
          style={{ width: `${readProgress}%` }}
        />
      </div>

      <article className="max-w-[1440px] mx-auto px-5 md:px-10">
        <div className="mb-8">
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#5E6066] hover:text-[#141517]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar para o Blog</span>
          </Link>
        </div>

        {/* Article Header */}
        <header className="max-w-4xl pb-10 border-b border-[#E5E2DA]">
          <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#5E6066]">
            <span className="text-[#9A7B4F] uppercase tracking-[0.18em] font-medium">
              {getBlogCategoryLabel(post.category)}
            </span>
            {post.publishedAt && (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{formatDatePtBR(post.publishedAt)}</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{post.readTimeMinutes || 3} min de leitura</span>
            <span aria-hidden="true">·</span>
            <span>Por {post.authorName || settings.brokerName}</span>
          </div>

          <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl text-[#141517] font-normal leading-[1.06] mt-4 text-balance">
            {post.title}
          </h1>

          {post.subtitle && (
            <p className="mt-5 font-serif italic text-xl md:text-2xl text-[#5E6066] leading-relaxed">
              {post.subtitle}
            </p>
          )}
        </header>

        {/* Lead Visual / Gallery */}
        {orderedImages.length > 0 && (
          <div className="mt-10">
            <MediaGallery images={orderedImages} title={post.title} />
          </div>
        )}

        {/* Asymmetric Reading Canvas (70% Narrative + Videos / 30% Author & Related Rail) */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-8 space-y-8">
            <div className="bg-white rounded-3xl border border-[#E5E2DA] p-7 md:p-12">
              <div className="max-w-prose space-y-6">{renderEditorialBlocks(post.content)}</div>
            </div>

            {/* Attached Device Videos */}
            {orderedVideos.length > 0 && (
              <section className="bg-white rounded-3xl border border-[#E5E2DA] p-7 md:p-10 space-y-6">
                <div className="flex items-center justify-between gap-4 border-b border-[#E5E2DA] pb-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-[#9A7B4F]">
                      Registro em vídeo
                    </p>
                    <h2 className="font-serif text-2xl md:text-3xl text-[#141517] mt-1">
                      {orderedVideos.length === 1 ? 'Vídeo da matéria' : 'Vídeos da matéria'}
                    </h2>
                  </div>
                  <Film className="w-5 h-5 text-[#9A7B4F]" />
                </div>

                <div className="space-y-6">
                  {orderedVideos.map((vid, idx) => (
                    <figure key={`${vid.url}-${idx}`} className="space-y-2.5">
                      <video
                        src={getSafeHref(vid.url)}
                        controls
                        playsInline
                        preload="metadata"
                        className="w-full aspect-video rounded-2xl bg-black border border-[#E5E2DA]"
                      />
                      {vid.alt && (
                        <figcaption className="text-xs font-serif italic text-[#5E6066]">
                          Fig. {String(idx + 1).padStart(2, '0')} — {vid.alt}
                        </figcaption>
                      )}
                    </figure>
                  ))}
                </div>
              </section>
            )}

            {/* Photo Figures Grid if multiple photos attached */}
            {orderedImages.length > 1 && (
              <section className="bg-white rounded-3xl border border-[#E5E2DA] p-7 md:p-10 space-y-6">
                <div className="flex items-center justify-between gap-4 border-b border-[#E5E2DA] pb-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-[#9A7B4F]">
                      Arquivo fotográfico
                    </p>
                    <h2 className="font-serif text-2xl md:text-3xl text-[#141517] mt-1">
                      Fotografias do artigo
                    </h2>
                  </div>
                  <ImageIcon className="w-5 h-5 text-[#9A7B4F]" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {orderedImages.map((img, idx) => (
                    <figure key={`${img.url}-${idx}`} className="space-y-2">
                      <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-[#141517] border border-[#E5E2DA]">
                        <img
                          src={getSafeHref(img.url)}
                          alt={img.alt || `${post.title} — imagem ${idx + 1}`}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <figcaption className="text-xs font-serif italic text-[#5E6066]">
                        Fig. {String(idx + 1).padStart(2, '0')} — {img.alt || post.title}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Right Margin Sidebar */}
          <aside className="lg:col-span-4 lg:sticky lg:top-28 space-y-6">
            <div className="bg-white rounded-3xl border border-[#E5E2DA] p-7 space-y-5">
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#9A7B4F]">
                  {settings.brandName}
                </p>
                <h2 className="font-serif text-2xl text-[#141517] mt-1">
                  {post.authorName || settings.brokerName}
                </h2>
                <p className="text-xs text-[#5E6066] mt-1">
                  Atuação em {regionalPresence.inlineSummary}
                </p>
              </div>

              <p className="text-sm text-[#5E6066] leading-relaxed">
                Quer aprofundar o tema deste artigo ou receber oportunidades selecionadas com este
                perfil? Converse diretamente pelo WhatsApp.
              </p>

              <div className="flex flex-col gap-2.5">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[46px] px-6 rounded-full bg-[#141517] text-white text-xs uppercase tracking-[0.16em] inline-flex items-center justify-center gap-2 hover:bg-[#9A7B4F] transition-colors"
                >
                  <span>Falar no WhatsApp</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
                <Link
                  to="/imoveis"
                  className="min-h-[44px] px-6 rounded-full border border-[#E5E2DA] text-[#141517] text-xs uppercase tracking-[0.16em] inline-flex items-center justify-center gap-2 hover:border-[#141517] transition-colors"
                >
                  <span>Explorar catálogo</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {relatedPosts.length > 0 && (
              <div className="bg-white rounded-3xl border border-[#E5E2DA] p-7 space-y-5">
                <p className="text-xs uppercase tracking-[0.18em] text-[#9A7B4F]">
                  Continue lendo
                </p>
                <div className="divide-y divide-[#E5E2DA]">
                  {relatedPosts.map((rel) => (
                    <Link
                      key={rel.id}
                      to={`/blog/${rel.slug || rel.id}`}
                      className="block py-4 first:pt-0 last:pb-0 group"
                    >
                      <p className="text-[11px] text-[#5E6066]">
                        {getBlogCategoryLabel(rel.category)}
                        {rel.publishedAt ? ` · ${formatDatePtBR(rel.publishedAt)}` : ''}
                      </p>
                      <h3 className="font-serif text-xl text-[#141517] mt-1 group-hover:text-[#9A7B4F] transition-colors">
                        {rel.title}
                      </h3>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </article>
    </div>
  );
}
