import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Film, Image as ImageIcon } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Reveal } from '../components/Reveal';
import type { BlogPost, BlogPostCategory } from '../types';
import {
  buildWhatsAppUrl,
  formatDatePtBR,
  getBlogCategoryLabel,
  getSafeHref,
} from '../utils/formatters';

function getPostCover(post: BlogPost): string {
  if (!Array.isArray(post.images) || post.images.length === 0) return '';
  const cover =
    post.images.find((img) => img.isCover) ||
    [...post.images].sort((a, b) => a.order - b.order)[0];
  return cover?.url ? getSafeHref(cover.url) : '';
}

function getExcerpt(content: string, maxLen = 180): string {
  const cleaned = (content || '')
    .replace(/^#{1,4}\s+/gm, '')
    .replace(/^>\s+/gm, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (cleaned.length <= maxLen) return cleaned;
  return `${cleaned.slice(0, maxLen).trim()}...`;
}

export function BlogPage() {
  const { blogPosts, loadingPublic, settings, regionalPresence } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<BlogPostCategory | 'todos'>('todos');

  useEffect(() => {
    document.title = `Blog & Notícias · ${settings.brandName}`;
  }, [settings.brandName]);

  const publishedPosts = useMemo(
    () => blogPosts.filter((p) => p.status === 'publicado'),
    [blogPosts]
  );

  const filteredPosts = useMemo(() => {
    if (selectedCategory === 'todos') return publishedPosts;
    return publishedPosts.filter((p) => p.category === selectedCategory);
  }, [publishedPosts, selectedCategory]);

  const leadPost = useMemo(() => {
    if (filteredPosts.length === 0) return null;
    return filteredPosts.find((p) => p.featured) || filteredPosts[0];
  }, [filteredPosts]);

  const secondaryPosts = useMemo(() => {
    if (!leadPost) return [];
    return filteredPosts.filter((p) => p.id !== leadPost.id);
  }, [filteredPosts, leadPost]);

  const categories: { id: BlogPostCategory | 'todos'; label: string }[] = [
    { id: 'todos', label: 'Todos' },
    { id: 'mercado', label: 'Mercado Imobiliário' },
    { id: 'arquitetura', label: 'Arquitetura & Design' },
    { id: 'lifestyle', label: 'Estilo de Viver' },
    { id: 'lancamentos', label: 'Lançamentos' },
    { id: 'guia', label: 'Guias' },
  ];

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Olá, Bia! Gostaria de receber informações sobre imóveis em ${regionalPresence.inlineSummary}.`
  );

  return (
    <div className="pt-24 md:pt-32 pb-24 bg-[#F8F7F4] min-h-screen">
      <div className="max-w-[1440px] mx-auto px-5 md:px-10">
        {/* Editorial Masthead */}
        <div className="pb-10 border-b border-[#E5E2DA] flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-3xl">
            <p className="text-xs uppercase tracking-[0.22em] text-[#9A7B4F] mb-3">
              Notícias &amp; Artigos
            </p>
            <h1 className="font-serif text-4xl md:text-6xl text-[#141517] font-normal text-balance">
              Jornal Imobiliário
            </h1>
            <p className="mt-4 text-sm md:text-base text-[#5E6066] leading-relaxed">
              Análises de mercado, tendências arquitetônicas, lançamentos e guias práticos sobre
              compra, locação e investimento em {regionalPresence.inlineSummary}.
            </p>
          </div>

          <div className="text-xs text-[#5E6066] tabular-nums shrink-0">
            {publishedPosts.length}{' '}
            {publishedPosts.length === 1 ? 'publicação' : 'publicações'}
          </div>
        </div>

        {/* Category Filter Bar */}
        <div className="mt-7 flex items-center gap-2 overflow-x-auto pb-2">
          {categories.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`min-h-[40px] px-5 rounded-full text-xs uppercase tracking-[0.14em] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#141517] text-white'
                    : 'bg-white border border-[#E5E2DA] text-[#5E6066] hover:border-[#141517] hover:text-[#141517]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Articles Content */}
        <div className="mt-10">
          {loadingPublic ? (
            <div className="space-y-8">
              <div className="h-[420px] rounded-3xl bg-white border border-[#E5E2DA] animate-pulse" />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
                {[0, 1, 2].map((s) => (
                  <div
                    key={s}
                    className="h-[380px] rounded-3xl bg-white border border-[#E5E2DA] animate-pulse"
                  />
                ))}
              </div>
            </div>
          ) : !leadPost ? (
            <div className="bg-white rounded-3xl border border-[#E5E2DA] p-10 md:p-14 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
              <div className="max-w-xl">
                <p className="text-xs uppercase tracking-[0.2em] text-[#9A7B4F] mb-2">
                  Publicações em atualização
                </p>
                <h2 className="font-serif text-3xl text-[#141517]">
                  {selectedCategory === 'todos'
                    ? 'Novos artigos e novidades em breve'
                    : 'Nenhum artigo publicado nesta categoria'}
                </h2>
                <p className="text-sm text-[#5E6066] mt-3 leading-relaxed">
                  Enquanto preparamos as próximas matérias com fotos e vídeos dos nossos endereços
                  em {regionalPresence.inlineSummary}, explore os imóveis disponíveis ou converse
                  diretamente com {settings.brokerName}.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                {selectedCategory !== 'todos' && (
                  <button
                    type="button"
                    onClick={() => setSelectedCategory('todos')}
                    className="min-h-[46px] px-6 rounded-full border border-[#141517] text-[#141517] text-xs uppercase tracking-[0.16em] cursor-pointer"
                  >
                    Ver todas as categorias
                  </button>
                )}
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[46px] px-6 py-3 rounded-full bg-[#141517] text-white text-xs uppercase tracking-[0.16em] inline-flex items-center gap-2 hover:bg-[#9A7B4F] transition-colors"
                >
                  <span>Falar com a Bia</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          ) : (
            <div className="space-y-12">
              {/* Tier 1: Lead Featured Article */}
              <Reveal>
                <Link
                  to={`/blog/${leadPost.slug || leadPost.id}`}
                  className="group grid grid-cols-1 lg:grid-cols-12 rounded-3xl bg-white border border-[#E5E2DA] overflow-hidden hover:border-[#9A7B4F]/60 transition-colors"
                >
                  <div className="lg:col-span-7 relative aspect-[16/10] lg:aspect-auto lg:min-h-[430px] bg-[#141517] overflow-hidden">
                    {getPostCover(leadPost) ? (
                      <img
                        src={getPostCover(leadPost)}
                        alt={leadPost.title}
                        loading="eager"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : leadPost.videos.length > 0 ? (
                      <video
                        src={getSafeHref(leadPost.videos[0].url)}
                        muted
                        playsInline
                        preload="metadata"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center p-10 text-center bg-gradient-to-br from-[#141517] to-[#26292E]">
                        <span className="font-serif text-3xl text-white/80">
                          {settings.brandName}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="lg:col-span-5 p-7 md:p-11 flex flex-col justify-between gap-6">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#5E6066]">
                        <span className="text-[#9A7B4F] uppercase tracking-[0.16em] font-medium">
                          {getBlogCategoryLabel(leadPost.category)}
                        </span>
                        {leadPost.publishedAt && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">
                              {formatDatePtBR(leadPost.publishedAt)}
                            </span>
                          </>
                        )}
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{leadPost.readTimeMinutes || 3} min</span>
                      </div>

                      <h2 className="font-serif text-3xl md:text-4xl text-[#141517] font-normal mt-4 leading-[1.12] group-hover:text-[#9A7B4F] transition-colors text-balance">
                        {leadPost.title}
                      </h2>

                      <p className="mt-4 text-sm md:text-base text-[#5E6066] leading-relaxed line-clamp-3">
                        {leadPost.subtitle || getExcerpt(leadPost.content, 200)}
                      </p>
                    </div>

                    <div className="pt-5 border-t border-[#E5E2DA] flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-4 text-xs text-[#5E6066]">
                        {leadPost.images.length > 0 && (
                          <span className="inline-flex items-center gap-1.5 tabular-nums">
                            <ImageIcon className="w-3.5 h-3.5 text-[#9A7B4F]" />
                            <span>
                              {leadPost.images.length}{' '}
                              {leadPost.images.length === 1 ? 'foto' : 'fotos'}
                            </span>
                          </span>
                        )}
                        {leadPost.videos.length > 0 && (
                          <span className="inline-flex items-center gap-1.5 tabular-nums">
                            <Film className="w-3.5 h-3.5 text-[#9A7B4F]" />
                            <span>
                              {leadPost.videos.length}{' '}
                              {leadPost.videos.length === 1 ? 'vídeo' : 'vídeos'}
                            </span>
                          </span>
                        )}
                      </div>

                      <span className="min-h-[42px] px-5 rounded-full bg-[#141517] group-hover:bg-[#9A7B4F] text-white text-xs uppercase tracking-[0.16em] inline-flex items-center gap-2 transition-colors">
                        <span>Ler artigo</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              </Reveal>

              {/* Tier 2: Editorial Article Grid */}
              {secondaryPosts.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                  {secondaryPosts.map((post, idx) => {
                    const cover = getPostCover(post);
                    return (
                      <Reveal key={post.id} delay={idx * 0.04}>
                        <Link
                          to={`/blog/${post.slug || post.id}`}
                          className="group h-full flex flex-col bg-white rounded-3xl border border-[#E5E2DA] overflow-hidden hover:border-[#9A7B4F]/60 transition-colors"
                        >
                          <div className="relative aspect-[16/10] bg-[#1D1F22] overflow-hidden">
                            {cover ? (
                              <img
                                src={cover}
                                alt={post.title}
                                loading="lazy"
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                              />
                            ) : post.videos.length > 0 ? (
                              <video
                                src={getSafeHref(post.videos[0].url)}
                                muted
                                playsInline
                                preload="metadata"
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center p-6 text-center">
                                <span className="font-serif text-xl text-white/75">
                                  {settings.brandName}
                                </span>
                              </div>
                            )}
                          </div>

                          <div className="p-6 md:p-7 flex-1 flex flex-col justify-between gap-5">
                            <div>
                              <div className="flex flex-wrap items-center gap-2 text-xs text-[#5E6066]">
                                <span className="text-[#9A7B4F] uppercase tracking-[0.14em] font-medium">
                                  {getBlogCategoryLabel(post.category)}
                                </span>
                                {post.publishedAt && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="tabular-nums">
                                      {formatDatePtBR(post.publishedAt)}
                                    </span>
                                  </>
                                )}
                                <span aria-hidden="true">·</span>
                                <span className="tabular-nums">
                                  {post.readTimeMinutes || 3} min
                                </span>
                              </div>

                              <h3 className="font-serif text-2xl text-[#141517] mt-3 leading-snug group-hover:text-[#9A7B4F] transition-colors">
                                {post.title}
                              </h3>
                              <p className="text-sm text-[#5E6066] mt-2.5 line-clamp-3 leading-relaxed">
                                {post.subtitle || getExcerpt(post.content, 150)}
                              </p>
                            </div>

                            <div className="pt-4 border-t border-[#E5E2DA] flex items-center justify-between text-xs">
                              <span className="text-[#5E6066] inline-flex items-center gap-3 tabular-nums">
                                {post.images.length > 0 && (
                                  <span className="inline-flex items-center gap-1">
                                    <ImageIcon className="w-3.5 h-3.5 text-[#9A7B4F]" />
                                    {post.images.length}
                                  </span>
                                )}
                                {post.videos.length > 0 && (
                                  <span className="inline-flex items-center gap-1">
                                    <Film className="w-3.5 h-3.5 text-[#9A7B4F]" />
                                    {post.videos.length}
                                  </span>
                                )}
                              </span>
                              <span className="uppercase tracking-[0.14em] text-[#141517] group-hover:text-[#9A7B4F] inline-flex items-center gap-1 font-medium">
                                <span>Ler artigo</span>
                                <ArrowUpRight className="w-3.5 h-3.5" />
                              </span>
                            </div>
                          </div>
                        </Link>
                      </Reveal>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
