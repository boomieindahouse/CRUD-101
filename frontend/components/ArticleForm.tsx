'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import Link from 'next/link';

interface ArticleFormProps {
  initialTitle?: string;
  initialContent?: string;
  initialImageUrl?: string | null;
  onSubmit: (formData: FormData) => Promise<void>;
  submitText?: string;
  cancelHref: string;
}

export default function ArticleForm({
  initialTitle = '',
  initialContent = '',
  initialImageUrl = null,
  onSubmit,
  submitText = 'Save Article',
  cancelHref,
}: ArticleFormProps) {
  const [title, setTitle] = useState(initialTitle);
  const [content, setContent] = useState(initialContent);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(initialImageUrl);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setTitle(initialTitle);
    setContent(initialContent);
    setImagePreview(initialImageUrl);
  }, [initialTitle, initialContent, initialImageUrl]);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      setErrors((prev) => ({ ...prev, cover_image: [] }));
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif', '.webp'],
    },
    maxFiles: 1,
  });

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setLoading(true);

    const formData = new FormData();
    formData.append('title', title);
    formData.append('content', content);
    if (imageFile) {
      formData.append('cover_image', imageFile);
    }

    try {
      await onSubmit(formData);
    } catch (err: any) {
      if (err.response?.data?.errors) {
        setErrors(err.response.data.errors);
      } else if (err.response?.data?.message) {
        setErrors({ general: [err.response.data.message] });
      } else {
        setErrors({ general: ['Failed to submit form. Please try again.'] });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {errors.general && (
        <div className="rounded-lg bg-red-950/40 p-4 border border-red-500/30 text-sm text-red-400">
          {errors.general[0]}
        </div>
      )}

      <div>
        <label htmlFor="title" className="block text-sm font-semibold text-slate-300">
          Article Title
        </label>
        <input
          type="text"
          id="title"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (errors.title) setErrors((prev) => ({ ...prev, title: [] }));
          }}
          className={`mt-2 block w-full rounded-lg bg-slate-950/60 border ${
            errors.title?.length ? 'border-red-500' : 'border-slate-800'
          } px-4 py-2.5 text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-hidden focus:ring-1 focus:ring-indigo-500 sm:text-sm`}
          placeholder="Enter article title"
        />
        {errors.title?.length > 0 && (
          <p className="mt-1.5 text-xs text-red-400">{errors.title[0]}</p>
        )}
      </div>

      <div>
        <label htmlFor="content" className="block text-sm font-semibold text-slate-300">
          Article Content
        </label>
        <textarea
          id="content"
          rows={6}
          value={content}
          onChange={(e) => {
            setContent(e.target.value);
            if (errors.content) setErrors((prev) => ({ ...prev, content: [] }));
          }}
          className={`mt-2 block w-full rounded-lg bg-slate-950/60 border ${
            errors.content?.length ? 'border-red-500' : 'border-slate-800'
          } px-4 py-2.5 text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-hidden focus:ring-1 focus:ring-indigo-500 sm:text-sm`}
          placeholder="Write article content here..."
        />
        {errors.content?.length > 0 && (
          <p className="mt-1.5 text-xs text-red-400">{errors.content[0]}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-semibold text-slate-300 mb-2">
          Cover Image
        </label>

        {imagePreview ? (
          <div className="relative rounded-xl border border-slate-800 bg-slate-950/40 p-4">
            <div className="relative h-64 w-full overflow-hidden rounded-lg">
              <img
                src={imagePreview}
                alt="Cover preview"
                className="h-full w-full object-cover"
              />
            </div>
            <button
              type="button"
              onClick={removeImage}
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-red-950/60 hover:bg-red-900 border border-red-500/30 px-3 py-1.5 text-xs font-semibold text-red-400 transition"
            >
              <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              Remove Cover Image
            </button>
          </div>
        ) : (
          <div
            {...getRootProps()}
            className={`flex flex-col items-center justify-center border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition ${
              isDragActive
                ? 'border-indigo-500 bg-indigo-500/5'
                : 'border-slate-800 hover:border-indigo-500/50 bg-slate-950/20 hover:bg-slate-950/40'
            } ${errors.cover_image?.length ? 'border-red-500' : ''}`}
          >
            <input {...getInputProps()} />
            <svg
              className="mx-auto h-12 w-12 text-slate-500"
              stroke="currentColor"
              fill="none"
              viewBox="0 0 48 48"
              aria-hidden="true"
            >
              <path
                d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <div className="mt-4 flex text-sm text-slate-400">
              <span className="font-semibold text-indigo-400 hover:text-indigo-300">
                Upload a file
              </span>
              <p className="pl-1">or drag and drop</p>
            </div>
            <p className="text-xs text-slate-500 mt-1">PNG, JPG, WEBP, GIF up to 2MB</p>
          </div>
        )}

        {errors.cover_image?.length > 0 && (
          <p className="mt-1.5 text-xs text-red-400">{errors.cover_image[0]}</p>
        )}
      </div>

      <div className="flex items-center gap-4 pt-4 border-t border-slate-800">
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:from-violet-500 hover:to-indigo-500 disabled:opacity-50 transition"
        >
          {loading ? 'Saving...' : submitText}
        </button>
        <Link
          href={cancelHref}
          className="rounded-lg border border-slate-800 px-5 py-2.5 text-sm font-semibold text-slate-400 hover:text-white hover:bg-slate-900 transition"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
