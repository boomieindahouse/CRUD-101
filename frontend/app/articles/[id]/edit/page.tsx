'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import ArticleForm from '@/components/ArticleForm';
import api from '@/lib/axios';

interface ArticleData {
  id: number;
  title: string;
  content: string;
  cover_image_url: string | null;
}

export default function EditArticlePage() {
  const { user, loading: authLoading, hasRole } = useAuth();
  const router = useRouter();
  const params = useParams();
  const id = params?.id;

  const [article, setArticle] = useState<ArticleData | null>(null);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  useEffect(() => {
    const fetchArticle = async () => {
      if (!id) return;
      try {
        setLoading(true);
        const response = await api.get(`/articles/${id}`);
        setArticle(response.data.data);
      } catch (err: any) {
        console.error('Error fetching article', err);
        setFetchError('Article not found or could not be loaded.');
      } finally {
        setLoading(false);
      }
    };

    if (user && hasRole('Admin')) {
      fetchArticle();
    }
  }, [id, user]);

  const handleEditSubmit = async (formData: FormData) => {
    // IMPORTANT: Append _method=PUT to bypass multipart/form-data limitations in PHP
    formData.append('_method', 'PUT');
    
    // Request sent as POST with _method=PUT
    await api.post(`/articles/${id}`, formData);
    router.push('/articles');
  };

  if (authLoading || (loading && !fetchError)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950">
        <svg className="animate-spin h-8 w-8 text-indigo-500" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
      </div>
    );
  }

  // Route protection - Only Admin can access
  if (!user || !hasRole('Admin')) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4">
        <div className="max-w-md w-full text-center rounded-2xl border border-red-500/20 bg-red-950/10 p-8 shadow-2xl">
          <svg className="mx-auto h-12 w-12 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <h3 className="mt-4 text-lg font-bold text-white">Access Denied</h3>
          <p className="mt-2 text-sm text-slate-400">You must be logged in as an Administrator to edit articles.</p>
          <div className="mt-6">
            <Link
              href="/articles"
              className="rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-800 px-4 py-2.5 text-xs font-semibold text-slate-300 hover:text-white transition"
            >
              Back to Articles
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (fetchError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4">
        <div className="max-w-md w-full text-center rounded-2xl border border-slate-850 bg-slate-900/50 p-8 shadow-2xl">
          <h3 className="text-lg font-bold text-white">Error</h3>
          <p className="mt-2 text-sm text-slate-400">{fetchError}</p>
          <div className="mt-6">
            <Link
              href="/articles"
              className="rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-800 px-4 py-2.5 text-xs font-semibold text-slate-300 hover:text-white transition"
            >
              Back to Articles
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-12 px-6">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold tracking-tight text-white">Edit Article</h1>
          <p className="mt-1 text-sm text-slate-400 font-medium">
            Make changes to the article details below.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-8 shadow-xl backdrop-blur-md">
          {article && (
            <ArticleForm
              initialTitle={article.title}
              initialContent={article.content}
              initialImageUrl={article.cover_image_url}
              onSubmit={handleEditSubmit}
              submitText="Update Article"
              cancelHref="/articles"
            />
          )}
        </div>
      </div>
    </div>
  );
}
