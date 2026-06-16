<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreArticleRequest;
use App\Http\Requests\UpdateArticleRequest;
use App\Http\Resources\ArticleResource;
use App\Models\Article;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

class ArticleController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(): AnonymousResourceCollection
    {
        // Fetch latest articles and return formatted resource collection
        return ArticleResource::collection(Article::latest()->get());
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreArticleRequest $request): ArticleResource
    {
        $article = Article::create($request->validated());

        if ($request->hasFile('cover_image')) {
            $article->addMediaFromRequest('cover_image')
                ->toMediaCollection('cover_image');
        }

        return new ArticleResource($article);
    }

    /**
     * Display the specified resource.
     */
    public function show(Article $article): ArticleResource
    {
        return new ArticleResource($article);
    }

    /**
     * Update the specified resource in storage.
     * 
     * NOTE: Due to PHP/Laravel limitations with multipart/form-data in PUT/PATCH requests,
     * this method should be hit via a POST request containing `_method=PUT` from the frontend.
     */
    public function update(UpdateArticleRequest $request, Article $article): ArticleResource
    {
        $article->update($request->validated());

        if ($request->hasFile('cover_image')) {
            $article->addMediaFromRequest('cover_image')
                ->toMediaCollection('cover_image');
        }

        return new ArticleResource($article);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Article $article): Response
    {
        // Spatie media files are deleted automatically when the model is deleted
        $article->delete();

        return response()->noContent();
    }
}
